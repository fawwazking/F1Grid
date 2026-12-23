package main

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"
	"testing"
)

func TestGeminiRetriesTransientErrors(t *testing.T) {
	for _, tc := range []struct {
		name   string
		status int
		want   int
	}{
		{name: "transport", want: 2},
		{name: "service unavailable", status: 503, want: 2},
		{name: "quota", status: 429, want: 1},
		{name: "bad request", status: 400, want: 1},
	} {
		t.Run(tc.name, func(t *testing.T) {
			attempts := 0
			g := &geminiClient{baseURL: "https://example.test", client: &http.Client{Transport: mockTransport(func(r *http.Request) (*http.Response, error) {
				attempts++
				if attempts == 1 && tc.status == 0 {
					return nil, errors.New("temporary network failure")
				}
				status := http.StatusOK
				if attempts == 1 {
					status = tc.status
				}
				return &http.Response{StatusCode: status, Body: io.NopCloser(strings.NewReader(`{"ok":true}`))}, nil
			})}}
			var result map[string]bool
			err := g.post(context.Background(), "/test", nil, &result)
			if attempts != tc.want || (tc.want == 2 && (err != nil || !result["ok"])) || (tc.want == 1 && err == nil) {
				t.Fatalf("attempts=%d result=%v error=%v", attempts, result, err)
			}
		})
	}
}

type mockTransport func(*http.Request) (*http.Response, error)

func (m mockTransport) RoundTrip(r *http.Request) (*http.Response, error) { return m(r) }

func TestGeminiEmbedding(t *testing.T) {
	vector := make([]float64, 768)
	vector[0] = 1
	client := &geminiClient{key: "test-only", baseURL: "https://example.test/v1beta", client: &http.Client{Transport: mockTransport(func(r *http.Request) (*http.Response, error) {
		if r.Header.Get("x-goog-api-key") != "test-only" || r.URL.Path != "/v1beta/models/gemini-embedding-2:embedContent" {
			t.Fatal("incorrect embedding request")
		}
		var req struct {
			OutputDimensionality int `json:"outputDimensionality"`
			Content              struct{ Parts []struct{ Text string } }
		}
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			t.Fatal(err)
		}
		if req.OutputDimensionality != 768 || !strings.HasPrefix(req.Content.Parts[0].Text, "task: question answering | query: ") {
			t.Fatal("incorrect embedding format")
		}
		body, _ := json.Marshal(map[string]any{"embedding": map[string]any{"values": vector}})
		return &http.Response{StatusCode: 200, Body: io.NopCloser(strings.NewReader(string(body)))}, nil
	})}}
	result, err := client.embed(context.Background(), "Sejarah Ferrari")
	if err != nil || len(result) != 768 {
		t.Fatalf("embed: %v", err)
	}
	if err := validateEmbedding(make([]float64, 768)); err == nil {
		t.Fatal("zero vector should be rejected")
	}
}

func TestGeminiAnswer(t *testing.T) {
	client := &geminiClient{key: "test-only", baseURL: "https://example.test/v1beta", client: &http.Client{Transport: mockTransport(func(r *http.Request) (*http.Response, error) {
		if r.URL.Path != "/v1beta/models/gemini-3.1-flash-lite:generateContent" {
			t.Fatal("incorrect generation model")
		}
		body, err := io.ReadAll(r.Body)
		if err != nil {
			t.Fatal(err)
		}
		if !strings.Contains(string(body), "responseSchema") || !strings.Contains(string(body), "fia-wcc") || !strings.Contains(string(body), "complete") {
			t.Fatal("missing schema or data")
		}
		return &http.Response{StatusCode: 200, Body: io.NopCloser(strings.NewReader(`{"candidates":[{"finishReason":"STOP","content":{"parts":[{"text":"{\"answered\":true,\"answer\":\"16\",\"source_ids\":[\"fia-wcc\"],\"complete\":true}"}]}}]}`))}, nil
	})}}
	answer, err := client.answer(context.Background(), pageContext{"team", "ferrari"}, "Berapa WCC?", []evidence{{"WCC", "16", []string{"fia-wcc"}}}, false)
	if err != nil || !answer.Answered || !answer.Complete || answer.Answer != "16" {
		t.Fatalf("answer=%+v err=%v", answer, err)
	}
}
