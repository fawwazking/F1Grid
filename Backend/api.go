package main

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"strings"
	"time"
	"unicode/utf8"
)

type api struct {
	store knowledgeStore
	ai    ragAI
}

type chatRequest struct {
	Question string      `json:"question"`
	Context  pageContext `json:"context"`
	Language string      `json:"language,omitempty"`
}

type chatResponse struct {
	Answer   string      `json:"answer"`
	Answered bool        `json:"answered"`
	Context  pageContext `json:"context"`
	Sources  []source    `json:"sources"`
	Mode     string      `json:"mode,omitempty"`
}

func (a *api) routes(frontendOrigin string) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", a.health)
	mux.HandleFunc("POST /api/chat", a.chat)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")
		if origin != "" {
			w.Header().Add("Vary", "Origin")
			if origin != "http://localhost:3000" && origin != "http://127.0.0.1:3000" && origin != frontendOrigin {
				writeError(w, http.StatusForbidden, "Origin tidak diizinkan.")
				return
			}
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
			if r.Method == http.MethodOptions && (r.URL.Path == "/api/chat" || r.URL.Path == "/healthz") {
				w.WriteHeader(http.StatusNoContent)
				return
			}
		}
		mux.ServeHTTP(w, r)
	})
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}

func (a *api) health(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()
	if err := a.store.ready(ctx); err != nil {
		writeError(w, http.StatusServiceUnavailable, "Database atau embedding RAG belum siap.")
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func (a *api) chat(w http.ResponseWriter, r *http.Request) {
	var input chatRequest
	r.Body = http.MaxBytesReader(w, r.Body, 8192)
	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(&input); err != nil {
		writeError(w, http.StatusBadRequest, "Body JSON tidak valid.")
		return
	}
	if err := decoder.Decode(new(any)); !errors.Is(err, io.EOF) {
		writeError(w, http.StatusBadRequest, "Body hanya boleh berisi satu objek JSON.")
		return
	}
	input.Question = strings.TrimSpace(input.Question)
	if input.Question == "" || utf8.RuneCountInString(input.Question) > 1000 {
		writeError(w, http.StatusBadRequest, "Pertanyaan harus berisi 1–1000 karakter.")
		return
	}
	if !input.Context.supported() {
		writeError(w, http.StatusUnprocessableEntity, "Halaman ini belum didukung oleh Ask Grid.")
		return
	}
	question := input.Question
	switch input.Language {
	case "":
	case "id":
		question += "\nJawab dalam bahasa Indonesia."
	case "en":
		question += "\nPlease answer in English."
	default:
		writeError(w, http.StatusBadRequest, "Pilihan bahasa tidak valid.")
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 125*time.Second)
	defer cancel()
	response := chatResponse{Context: input.Context, Sources: []source{}}
	var evidence []evidence
	if input.Context.hasRAG() {
		facts, err := a.store.facts(ctx, input.Context)
		if err != nil {
			log.Printf("RAG facts failed: %T", err)
			writeError(w, http.StatusServiceUnavailable, "Data F1 sementara tidak dapat diakses.")
			return
		}
		vector, err := a.ai.embed(ctx, input.Question+" (halaman: "+input.Context.ID+")")
		if err != nil {
			writeAIError(w, err)
			return
		}
		matches, err := a.store.search(ctx, input.Context, vector)
		if err != nil {
			log.Printf("RAG similarity search failed: %T", err)
			writeError(w, http.StatusServiceUnavailable, "Pencarian data sementara tidak dapat diakses.")
			return
		}
		evidence = append(facts, matches...)
		answer, err := a.ai.answer(ctx, input.Context, question, evidence, false)
		if err != nil {
			writeAIError(w, err)
			return
		}
		if answer.Answered && answer.Complete {
			ids, err := validatedSources(answer, evidence)
			if err != nil {
				writeAIError(w, err)
				return
			}
			response.Sources, err = a.store.sources(ctx, ids)
			if err != nil {
				log.Printf("RAG source lookup failed: %T", err)
				writeError(w, http.StatusServiceUnavailable, "Sumber jawaban sementara tidak dapat diakses.")
				return
			}
			response.Answer, response.Answered, response.Mode = strings.TrimSpace(answer.Answer), true, "rag"
			writeJSON(w, http.StatusOK, response)
			return
		}
	}

	// Preserve known facts while Gemini fills the gaps in an incomplete answer.
	answer, err := a.ai.answer(ctx, input.Context, question, evidence, true)
	if err != nil {
		writeAIError(w, err)
		return
	}
	if answer.Answered {
		if strings.TrimSpace(answer.Answer) == "" || len(answer.SourceIDs) != 0 {
			writeAIError(w, errors.New("invalid fallback response"))
			return
		}
		response.Answer, response.Answered, response.Mode = strings.TrimSpace(answer.Answer), true, "fallback"
	} else {
		response.Answer = "Aku belum punya informasi yang cukup untuk menjawab pertanyaan itu."
		if input.Language == "en" {
			response.Answer = "I don't have enough information to answer that question."
		}
	}
	writeJSON(w, http.StatusOK, response)
}

func validatedSources(answer modelAnswer, evidence []evidence) ([]string, error) {
	if strings.TrimSpace(answer.Answer) == "" || len(answer.SourceIDs) == 0 {
		return nil, errors.New("answer has no reference")
	}
	allowed := make(map[string]bool)
	for _, item := range evidence {
		for _, id := range item.SourceIDs {
			allowed[id] = true
		}
	}
	ids := make([]string, 0, len(answer.SourceIDs))
	seen := make(map[string]bool)
	for _, id := range answer.SourceIDs {
		if !allowed[id] {
			return nil, errors.New("answer cites a source outside the retrieved evidence")
		}
		if !seen[id] {
			ids = append(ids, id)
			seen[id] = true
		}
	}
	return ids, nil
}

func writeAIError(w http.ResponseWriter, err error) {
	var upstream *geminiError
	if errors.As(err, &upstream) {
		log.Printf("Gemini request failed with HTTP %d", upstream.status)
		if upstream.status == http.StatusTooManyRequests {
			writeError(w, http.StatusTooManyRequests, "Kuota Gemini sementara habis. Coba lagi nanti.")
			return
		}
		if retryableGeminiError(err) {
			writeError(w, http.StatusServiceUnavailable, "Gemini sedang sibuk atau koneksinya terganggu. Coba lagi sebentar.")
			return
		}
	} else {
		log.Printf("Gemini or response validation failed: %v", err)
		if errors.Is(err, context.DeadlineExceeded) {
			writeError(w, http.StatusGatewayTimeout, "Jawaban membutuhkan waktu lebih lama. Coba lagi.")
			return
		}
		if retryableGeminiError(err) {
			writeError(w, http.StatusServiceUnavailable, "Koneksi ke Gemini sedang terganggu. Coba lagi sebentar.")
			return
		}
	}
	writeError(w, http.StatusBadGateway, "Gemini belum dapat memberikan jawaban. Coba lagi nanti.")
}
