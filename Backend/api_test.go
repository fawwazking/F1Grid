package main

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

type testStore struct{ searched pageContext }

func (*testStore) ready(context.Context) error { return nil }
func (*testStore) facts(context.Context, pageContext) ([]evidence, error) {
	return []evidence{{Topic: "SQL", Text: "16 gelar konstruktor", SourceIDs: []string{"fia-wcc"}}}, nil
}
func (s *testStore) search(_ context.Context, page pageContext, _ []float64) ([]evidence, error) {
	s.searched = page
	return []evidence{{Topic: "History", Text: "Ferrari 1961", SourceIDs: []string{"ferrari-history"}}}, nil
}
func (*testStore) sources(_ context.Context, ids []string) ([]source, error) {
	result := make([]source, len(ids))
	for i, id := range ids {
		result[i] = source{ID: id, URL: "https://example.com/" + id}
	}
	return result, nil
}

type testAI struct {
	result   modelAnswer
	fallback modelAnswer
	err      error
}

func (testAI) embed(context.Context, string) ([]float64, error) { return make([]float64, 768), nil }
func (g testAI) answer(_ context.Context, page pageContext, _ string, facts []evidence, fallback bool) (modelAnswer, error) {
	if fallback {
		if (page.hasRAG() && len(facts) != 2) || (!page.hasRAG() && len(facts) != 0) {
			return modelAnswer{}, &geminiError{status: 500}
		}
		return g.fallback, g.err
	}
	if len(facts) != 2 {
		return modelAnswer{}, &geminiError{status: 500}
	}
	return g.result, g.err
}

func TestChat(t *testing.T) {
	valid := `{"question":"Berapa gelar WCC?","context":{"type":"team","id":"ferrari"}}`
	for _, tc := range []struct {
		name, body string
		ai         testAI
		status     int
		answered   bool
		mode       string
	}{
		{"grounded", valid, testAI{result: modelAnswer{Answered: true, Answer: "16 gelar WCC.", SourceIDs: []string{"fia-wcc", "fia-wcc"}, Complete: true}}, 200, true, "rag"},
		{"unsupported page", `{"question":"Sejarah?","context":{"type":"team","id":"unknown"}}`, testAI{}, 422, false, ""},
		{"new team RAG", `{"question":"Sejarah?","context":{"type":"team","id":"mclaren"}}`, testAI{result: modelAnswer{Answered: true, Complete: true, Answer: "McLaren didirikan Bruce McLaren.", SourceIDs: []string{"ferrari-history"}}}, 200, true, "rag"},
		{"MVP fallback", valid, testAI{fallback: modelAnswer{Answered: true, Answer: "Jawaban umum"}}, 200, true, "fallback"},
		{"partial history fallback", `{"question":"list driver ferrari siapa aja sepanjang sejarah","context":{"type":"team","id":"ferrari"}}`, testAI{result: modelAnswer{Answered: true, Answer: "Bukti hanya memuat Leclerc dan Hamilton pada 2026.", SourceIDs: []string{"fia-wcc"}, Complete: false}, fallback: modelAnswer{Answered: true, Answer: "Ferrari memiliki pembalap dari berbagai era, termasuk Alberto Ascari dan Michael Schumacher."}}, 200, true, "fallback"},
		{"invalid JSON", valid + `{}`, testAI{}, 400, false, ""},
		{"unknown", valid, testAI{}, 200, false, ""},
		{"invented citation", valid, testAI{result: modelAnswer{Answered: true, Answer: "Jawaban", SourceIDs: []string{"fake"}, Complete: true}}, 502, false, ""},
		{"fallback invented citation", valid, testAI{fallback: modelAnswer{Answered: true, Answer: "Jawaban", SourceIDs: []string{"fake"}}}, 502, false, ""},
		{"quota", valid, testAI{err: &geminiError{status: 429}}, 429, false, ""},
		{"Spa scope", `{"question":"Siapa menang?","context":{"type":"circuit","id":"spa"}}`, testAI{}, 200, false, ""},
		{"new circuit RAG", `{"question":"Di mana?","context":{"type":"circuit","id":"monza"}}`, testAI{result: modelAnswer{Answered: true, Complete: true, Answer: "Italia", SourceIDs: []string{"fia-wcc"}}}, 200, true, "rag"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			store := &testStore{}
			handler := (&api{store: store, ai: tc.ai}).routes("")
			res := httptest.NewRecorder()
			handler.ServeHTTP(res, httptest.NewRequest(http.MethodPost, "/api/chat", strings.NewReader(tc.body)))
			if res.Code != tc.status {
				t.Fatalf("status=%d body=%s", res.Code, res.Body.String())
			}
			if tc.status == 200 {
				var result chatResponse
				if err := json.Unmarshal(res.Body.Bytes(), &result); err != nil {
					t.Fatal(err)
				}
				wantSources := 0
				if tc.mode == "rag" {
					wantSources = 1
				}
				if result.Answered != tc.answered || result.Mode != tc.mode || len(result.Sources) != wantSources {
					t.Fatalf("response=%+v", result)
				}
				if result.Context.hasRAG() && store.searched != result.Context {
					t.Fatalf("search was not scoped to %v", result.Context)
				}
				if !result.Context.hasRAG() && store.searched != (pageContext{}) {
					t.Fatal("non-MVP page should not run RAG SQL")
				}
			}
		})
	}
}

func TestRAGCoverage(t *testing.T) {
	for kind, names := range map[string]map[string]string{"team": teamNames, "circuit": circuitNames} {
		for id := range names {
			page := pageContext{Type: kind, ID: id}
			t.Run(kind+"/"+id, func(t *testing.T) {
				store := &testStore{}
				ai := testAI{result: modelAnswer{Answered: true, Complete: true, Answer: "OK", SourceIDs: []string{"fia-wcc"}}}
				handler := (&api{store: store, ai: ai}).routes("")
				body, err := json.Marshal(chatRequest{Question: "Sejarah?", Context: page})
				if err != nil {
					t.Fatal(err)
				}
				response := httptest.NewRecorder()
				handler.ServeHTTP(response, httptest.NewRequest(http.MethodPost, "/api/chat", strings.NewReader(string(body))))
				if response.Code != http.StatusOK || store.searched != page || !strings.Contains(response.Body.String(), `"mode":"rag"`) {
					t.Fatalf("%s: status=%d response=%s, searched=%+v", id, response.Code, response.Body.String(), store.searched)
				}
			})
		}
	}
}

type languageAI struct {
	testAI
	question string
}

func (g *languageAI) answer(ctx context.Context, page pageContext, question string, facts []evidence, fallback bool) (modelAnswer, error) {
	g.question = question
	return g.testAI.answer(ctx, page, question, facts, fallback)
}

func TestChatLanguage(t *testing.T) {
	for _, tc := range []struct {
		locale, suffix string
		status         int
	}{
		{"en", "Please answer in English.", 200},
		{"id", "Jawab dalam bahasa Indonesia.", 200},
		{"", "Sejarah?", 200},
		{"de", "", 400},
	} {
		ai := &languageAI{testAI: testAI{result: modelAnswer{Answered: true, Complete: true, Answer: "OK", SourceIDs: []string{"fia-wcc"}}}}
		body, _ := json.Marshal(chatRequest{Question: "Sejarah?", Context: pageContext{Type: "team", ID: "ferrari"}, Language: tc.locale})
		res := httptest.NewRecorder()
		(&api{store: &testStore{}, ai: ai}).routes("").ServeHTTP(res, httptest.NewRequest(http.MethodPost, "/api/chat", strings.NewReader(string(body))))
		if res.Code != tc.status || (tc.status == 200 && !strings.HasSuffix(ai.question, tc.suffix)) {
			t.Fatalf("language %q: status=%d question=%q", tc.locale, res.Code, ai.question)
		}
	}
}

func TestCORS(t *testing.T) {
	handler := (&api{store: &testStore{}, ai: testAI{}}).routes("")
	for _, origin := range []string{"http://localhost:3000", "https://unknown.example"} {
		req := httptest.NewRequest(http.MethodOptions, "/api/chat", nil)
		req.Header.Set("Origin", origin)
		res := httptest.NewRecorder()
		handler.ServeHTTP(res, req)
		want := http.StatusNoContent
		if origin != "http://localhost:3000" {
			want = http.StatusForbidden
		}
		if res.Code != want {
			t.Fatalf("origin %s: status %d", origin, res.Code)
		}
	}
}
