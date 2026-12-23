package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"net/url"
	"os"
	"os/signal"
	"strings"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

func main() {
	if err := run(); err != nil {
		log.Fatal(err)
	}
}

func run() error {
	apiKey := strings.TrimSpace(os.Getenv("GEMINI_API_KEY"))
	if apiKey == "" {
		return errors.New("GEMINI_API_KEY is required; run .\\start.ps1")
	}
	dsn, err := url.Parse(os.Getenv("DATABASE_URL"))
	if err != nil || dsn.Host == "" || (dsn.Scheme != "postgresql" && dsn.Scheme != "postgres") {
		return errors.New("DATABASE_URL must be the Supabase PostgreSQL connection URI")
	}
	params := dsn.Query()
	switch params.Get("sslmode") {
	case "":
		params.Set("sslmode", "require")
	case "require", "verify-ca", "verify-full":
	default:
		return errors.New("DATABASE_URL must require SSL")
	}
	dsn.RawQuery = params.Encode()
	config, err := pgxpool.ParseConfig(dsn.String())
	if err != nil {
		return errors.New("invalid DATABASE_URL; check host, password encoding and URI format")
	}
	config.MaxConns = 4
	config.ConnConfig.ConnectTimeout = 10 * time.Second
	ctx, cancel := signal.NotifyContext(context.Background(), os.Interrupt)
	defer cancel()
	pool, err := pgxpool.NewWithConfig(ctx, config)
	if err != nil {
		return errors.New("could not initialize PostgreSQL connection pool")
	}
	defer pool.Close()
	store := &postgresStore{pool: pool}
	checkCtx, stopCheck := context.WithTimeout(ctx, 15*time.Second)
	err = store.ready(checkCtx)
	stopCheck()
	if err != nil {
		return errors.New("Supabase connection or RAG embedding check failed; check DATABASE_URL and Data/Expansion/03_verify.sql: " + safeError(err, dsn))
	}

	addr := os.Getenv("HTTP_ADDR")
	if addr == "" {
		addr = "127.0.0.1:8080"
	}
	app := &api{store: store, ai: &geminiClient{key: apiKey, baseURL: "https://generativelanguage.googleapis.com/v1beta", client: &http.Client{Timeout: 60 * time.Second}}}
	server := &http.Server{
		Addr: addr, Handler: app.routes(os.Getenv("FRONTEND_ORIGIN")),
		ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 10 * time.Second,
		WriteTimeout: 135 * time.Second, IdleTimeout: 60 * time.Second,
	}
	go func() {
		<-ctx.Done()
		shutdownCtx, stop := context.WithTimeout(context.Background(), 10*time.Second)
		defer stop()
		_ = server.Shutdown(shutdownCtx)
	}()
	log.Printf("F1 Grid listening on http://%s", addr)
	if err := server.ListenAndServe(); !errors.Is(err, http.ErrServerClosed) {
		return err
	}
	return nil
}

func safeError(err error, dsn *url.URL) string {
	message := strings.ReplaceAll(err.Error(), dsn.String(), "[DATABASE_URL]")
	password, _ := dsn.User.Password()
	if password != "" {
		message = strings.ReplaceAll(message, password, "[REDACTED]")
		message = strings.ReplaceAll(message, url.QueryEscape(password), "[REDACTED]")
	}
	return message
}
