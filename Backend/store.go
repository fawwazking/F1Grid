package main

import (
	"context"
	"fmt"
	"strconv"
	"strings"

	"github.com/jackc/pgx/v5/pgxpool"
)

type pageContext struct {
	Type string `json:"type"`
	ID   string `json:"id"`
}

var teamNames = map[string]string{
	"ferrari": "Ferrari", "mclaren": "McLaren", "mercedes": "Mercedes", "red-bull-racing": "Red Bull Racing",
	"aston-martin": "Aston Martin", "audi": "Audi", "alpine": "Alpine", "cadillac": "Cadillac",
}

var circuitNames = map[string]string{
	"albert-park": "Albert Park Circuit", "baku": "Baku City Circuit", "barcelona-catalunya": "Circuit de Barcelona-Catalunya",
	"circuit-of-the-americas": "Circuit of the Americas", "gilles-villeneuve": "Circuit Gilles Villeneuve",
	"hermanos-rodri": "Autódromo Hermanos Rodríguez", "hungaroring": "Hungaroring", "interlagos": "Interlagos",
	"las-vegas": "Las Vegas Strip Circuit", "marina-bay": "Marina Bay Street Circuit", "monaco": "Circuit de Monaco",
	"monza": "Autodromo Nazionale Monza", "red-bull-ring": "Red Bull Ring", "sepang": "Sepang International Circuit",
	"shanghai": "Shanghai International Circuit", "silverstone": "Silverstone Circuit", "spa": "Spa-Francorchamps",
	"suzuka": "Suzuka Circuit", "yas-marina": "Yas Marina Circuit", "zandvoort": "Circuit Zandvoort",
}

func (p pageContext) name() string {
	switch p.Type {
	case "team":
		return teamNames[p.ID]
	case "circuit":
		return circuitNames[p.ID]
	default:
		return ""
	}
}

func (p pageContext) supported() bool { return p.name() != "" }

func (p pageContext) hasRAG() bool {
	return p.supported()
}

type evidence struct {
	Topic     string   `json:"topic"`
	Text      string   `json:"text"`
	SourceIDs []string `json:"source_ids"`
}

type source struct {
	ID         string `json:"id"`
	Title      string `json:"title"`
	URL        string `json:"url"`
	Publisher  string `json:"publisher"`
	VerifiedOn string `json:"verified_on"`
}

type knowledgeStore interface {
	ready(context.Context) error
	facts(context.Context, pageContext) ([]evidence, error)
	search(context.Context, pageContext, []float64) ([]evidence, error)
	sources(context.Context, []string) ([]source, error)
}

type postgresStore struct{ pool *pgxpool.Pool }

func (s *postgresStore) ready(ctx context.Context) error {
	rows, err := s.pool.Query(ctx, `select case when team_id is not null then 'team' else 'circuit' end,
		coalesce(team_id,circuit_id), count(*), count(embedding)
		from public.knowledge_chunks group by team_id,circuit_id`)
	if err != nil {
		return err
	}
	defer rows.Close()
	ready := make(map[pageContext]bool)
	for rows.Next() {
		var page pageContext
		var total, embedded int
		if err := rows.Scan(&page.Type, &page.ID, &total, &embedded); err != nil {
			return err
		}
		ready[page] = total > 0 && total == embedded
	}
	if err := rows.Err(); err != nil {
		return err
	}
	for id := range teamNames {
		if !ready[pageContext{Type: "team", ID: id}] {
			return fmt.Errorf("team %s is missing embeddings", id)
		}
	}
	for id := range circuitNames {
		if !ready[pageContext{Type: "circuit", ID: id}] {
			return fmt.Errorf("circuit %s is missing embeddings", id)
		}
	}
	return nil
}

const teamFactsSQL = `
with wins as (
    select c.name as circuit, r.season, r.race_date, r.grand_prix_name, d.name as winner, r.source_id, r.date_source_id
    from public.race_results r join public.drivers d on d.id=r.winner_driver_id
    join public.circuits c on c.id=r.circuit_id
    join public.teams t on t.id=$1 and (r.winner_constructor=t.name or (t.id='mercedes' and r.winner_constructor='Mercedes-Benz'))
), roster as (
    select td.driver_id, td.number, td.season, d.name, d.country, d.career_gp_wins,
           d.world_championships, d.stats_as_of, td.source_id, d.source_id as career_source_id
    from public.team_drivers td join public.drivers d on d.id=td.driver_id
    where td.team_id=$1 and td.season=2026
), history as (
    select d.name, h.seasons, h.starts, h.wins, h.championship_seasons, h.source_id
    from public.constructor_driver_history h join public.drivers d on d.id=h.driver_id
    where h.team_id=$1
)
select 'Profil tim', to_jsonb(t)::text,
       array_remove(array[t.source_id,t.history_source_id,t.debut_source_id],null)
from public.teams t where id=$1
union all
select 'Gelar WCC konstruktor', jsonb_build_object('total',count(*),'years',coalesce(jsonb_agg(season order by season),'[]'::jsonb))::text,
       array(select source_id from public.constructor_titles where team_id=$1 union select source_id from public.teams where id=$1)
from public.constructor_titles where team_id=$1
union all
select 'Pembalap tim musim 2026', coalesce(jsonb_agg(to_jsonb(roster) order by number),'[]'::jsonb)::text,
       array(select source_id from roster union select career_source_id from roster)
from roster
union all
select 'Daftar lengkap pembalap yang memulai GP dengan konstruktor ini, termasuk peserta privat; championship_seasons adalah musim juara dunia pembalap yang juga membalap dengan konstruktor ini pada musim tersebut',
       jsonb_build_object('total',count(*),'drivers',coalesce(jsonb_agg(to_jsonb(history) order by seasons[1],name),'[]'::jsonb))::text,
       array(select distinct source_id from history)
from history
union all
select 'Kemenangan konstruktor di 20 sirkuit yang tercakup dalam F1 Grid',
       jsonb_build_object('total',count(*),'races',coalesce(jsonb_agg(to_jsonb(wins) order by race_date),'[]'::jsonb))::text,
       array(select source_id from wins union select date_source_id from wins union select results_source_id from public.circuits where results_source_id is not null)
from wins`

const circuitFactsSQL = `
with races as (
    select r.season,r.race_date,r.grand_prix_name,d.name as winner,r.winner_constructor,r.source_id,r.date_source_id
    from public.race_results r join public.drivers d on d.id=r.winner_driver_id
    where r.circuit_id=$1
), driver_wins as (
    select winner,count(*) as wins from races group by winner
), constructor_wins as (
    select winner_constructor,count(*) as wins from races group by winner_constructor
)
select 'Profil sirkuit',to_jsonb(c)::text,array_remove(array[c.source_id,c.results_source_id],null)
from public.circuits c where id=$1
union all
select 'Pemenang seluruh balapan utama F1 di sirkuit ini',
       jsonb_build_object('total_races',count(*),'races',jsonb_agg(to_jsonb(races) order by race_date))::text,
       array(select source_id from races union select date_source_id from races)
from races
union all
select 'Jumlah kemenangan per pembalap di sirkuit ini',jsonb_agg(to_jsonb(driver_wins) order by wins desc,winner)::text,
       array(select source_id from races union select date_source_id from races)
from driver_wins
union all
select 'Jumlah kemenangan per konstruktor di sirkuit ini (nama historis)',
       jsonb_agg(to_jsonb(constructor_wins) order by wins desc,winner_constructor)::text,
       array(select source_id from races union select date_source_id from races)
from constructor_wins`

func (s *postgresStore) facts(ctx context.Context, page pageContext) ([]evidence, error) {
	query := teamFactsSQL
	if page.Type == "circuit" {
		query = circuitFactsSQL
	}
	rows, err := s.pool.Query(ctx, query, page.ID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var facts []evidence
	for rows.Next() {
		var item evidence
		if err := rows.Scan(&item.Topic, &item.Text, &item.SourceIDs); err != nil {
			return nil, err
		}
		facts = append(facts, item)
	}
	return facts, rows.Err()
}

func (s *postgresStore) search(ctx context.Context, page pageContext, vector []float64) ([]evidence, error) {
	if err := validateEmbedding(vector); err != nil {
		return nil, err
	}
	numbers := make([]string, len(vector))
	for i, value := range vector {
		numbers[i] = strconv.FormatFloat(value, 'g', -1, 64)
	}
	queryVector := "[" + strings.Join(numbers, ",") + "]"
	rows, err := s.pool.Query(ctx, `select k.topic,k.text,array[k.source_id]
		from public.knowledge_chunks k
		where k.embedding is not null and
		(( $1='team' and k.team_id=$2 ) or ( $1='circuit' and k.circuit_id=$2 ))
		order by k.embedding operator(extensions.<=>) ($3::text)::extensions.vector(768), k.id
		limit 5`, page.Type, page.ID, queryVector)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var matches []evidence
	for rows.Next() {
		var item evidence
		if err := rows.Scan(&item.Topic, &item.Text, &item.SourceIDs); err != nil {
			return nil, err
		}
		matches = append(matches, item)
	}
	return matches, rows.Err()
}

func (s *postgresStore) sources(ctx context.Context, ids []string) ([]source, error) {
	rows, err := s.pool.Query(ctx, `select id,title,url,publisher,verified_on::text
		from public.sources where id=any($1::text[]) order by array_position($1::text[],id)`, ids)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	result := make([]source, 0, len(ids))
	for rows.Next() {
		var item source
		if err := rows.Scan(&item.ID, &item.Title, &item.URL, &item.Publisher, &item.VerifiedOn); err != nil {
			return nil, err
		}
		result = append(result, item)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	if len(result) != len(ids) {
		return nil, fmt.Errorf("expected %d source records, found %d", len(ids), len(result))
	}
	return result, nil
}
