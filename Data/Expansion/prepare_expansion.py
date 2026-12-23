"""Prepare F1 Grid expansion from pinned F1DB CSVs and existing team profiles."""
import csv
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path


ROOT = Path(sys.argv[1])
RAW = Path(sys.argv[2])
PROFILES = Path(sys.argv[3])
OUT = Path(sys.argv[4])
SOURCE = 'f1db-2026-23'
DATE = '2026-12-06'
VERIFIED = '2026-12-22'
TEAM_IDS = ('ferrari', 'mclaren', 'mercedes', 'red-bull-racing', 'aston-martin', 'audi', 'alpine', 'cadillac')
CIRCUITS = {'albert-park': 'melbourne', 'baku': 'baku', 'barcelona-catalunya': 'catalunya',
            'circuit-of-the-americas': 'austin', 'gilles-villeneuve': 'montreal', 'hermanos-rodri': 'mexico-city',
            'hungaroring': 'hungaroring', 'interlagos': 'interlagos', 'las-vegas': 'las-vegas',
            'marina-bay': 'marina-bay', 'monaco': 'monaco', 'monza': 'monza', 'red-bull-ring': 'spielberg',
            'sepang': 'sepang', 'shanghai': 'shanghai', 'silverstone': 'silverstone', 'suzuka': 'suzuka',
            'yas-marina': 'yas-marina', 'zandvoort': 'zandvoort'}


def read(path):
    with path.open(encoding='utf-8-sig', newline='') as file:
        return list(csv.DictReader(file))


def source(name):
    return read(RAW / f'f1db-{name}.csv')


def indexed(name):
    return {row['id']: row for row in source(name)}


def json_file(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def driver_id(value):
    return 'kimi-raikk-nen' if value == 'kimi-raikkonen' else value


def constructor_id(team):
    return 'red-bull' if team == 'red-bull-racing' else team


def quote(value):
    if value is None or value == '':
        return 'NULL'
    return "'" + str(value).replace("'", "''") + "'"


def main():
    mvp = ROOT / 'Data/MVP'
    profiles = json_file(PROFILES)
    studio = {row['id']: row for row in json_file(ROOT / 'Frontend/data/studio-teams.json')}
    circuit_profiles = {row['id']: row for row in json_file(ROOT / 'Frontend/data/circuits.json')}
    drivers, constructors, tracks, gp, countries = map(indexed, ['drivers', 'constructors', 'circuits', 'grands-prix', 'countries'])
    chassis = indexed('chassis')
    race_rows = source('races')
    results = source('races-race-results')
    last_race = max((row for row in race_rows if row['year'] == '2026'), key=lambda row: int(row['round']))
    standings = {row['constructorId']: row for row in source('seasons-constructor-standings') if row['year'] == '2026'}
    season_stats = {row['constructorId']: row for row in source('seasons-constructors') if row['year'] == '2026'}
    current_chassis = {row['constructorId']: chassis[row['chassisId']]['name'] for row in source('seasons-entrants-chassis') if row['year'] == '2026'}
    wcc = defaultdict(list)
    for row in source('seasons-constructor-standings'):
        if row['championshipWon'] == 'true':
            wcc[row['constructorId']].append(int(row['year']))
    wdc = {(row['year'], row['driverId']) for row in source('seasons-driver-standings') if row['championshipWon'] == 'true'}
    winners = defaultdict(list)
    constructor_results = defaultdict(list)
    for row in results:
        if row['positionNumber'] == '1':
            winners[row['raceId']].append(row)
        if row['positionText'] not in {'DNQ', 'DNPQ', 'DNS', 'DNP', 'EX'}:
            constructor_results[row['constructorId']].append(row)

    data = defaultdict(list)
    data['sources'].append(dict(id=SOURCE, title='F1DB v2026.23.0 historical dataset',
        url='https://github.com/f1db/f1db/releases/tag/v2026.23.0', publisher='F1DB contributors', verified_on=VERIFIED,
        scope='CC BY 4.0; normalized and filtered by F1 Grid. F1 World Championship main race results, driver/constructor statistics, standings and circuit layouts through 2026-12-06.'))
    used_drivers = set()

    def chunk(entity, side, topic, content, ref=SOURCE):
        data['knowledge_chunks'].append(dict(id=f'exp-{entity}-{topic}', team_id=entity if side == 'team' else None,
            circuit_id=entity if side == 'circuit' else None, topic=topic, text=content, source_id=ref))

    for team in TEAM_IDS:
        cid = constructor_id(team)
        c = constructors[cid]
        profile = profiles[team]
        name = studio[team]['name']
        history = defaultdict(list)
        for row in constructor_results[cid]:
            history[row['driverId']].append(row)
        assert len(wcc[cid]) == int(c['totalChampionshipWins']) == studio[team]['titles']
        for did, starts in sorted(history.items()):
            used_drivers.add(did)
            seasons = sorted({int(x['year']) for x in starts})
            championship_seasons = [year for year in seasons if (str(year), did) in wdc]
            data['constructor_driver_history'].append(dict(team_id=team, driver_id=driver_id(did),
                seasons='{' + ','.join(map(str, seasons)) + '}', starts=len({x['raceId'] for x in starts}),
                wins=len({x['raceId'] for x in starts if x['positionNumber'] == '1'}),
                championship_seasons='{' + ','.join(map(str, championship_seasons)) + '}', source_id=SOURCE))
        chunk(team, 'team', 'historical-driver-coverage',
              f'Data riwayat pembalap {name} mencakup {len(history)} pembalap berbeda yang tercatat memulai balapan utama F1 menggunakan konstruktor {name}, termasuk peserta privat historis, pada musim {min(int(r["year"]) for r in constructor_results[cid])}–2026. '
              'Data terstruktur berisi musim, jumlah start, kemenangan per konstruktor, dan musim juara dunia pembalap yang pernah membalap dengan konstruktor itu pada musim tersebut. Nama konstruktor pendahulu dan pembalap yang tidak memulai balapan dikecualikan; pembalap dapat berganti tim dalam satu musim.')
        if team == 'ferrari':
            continue
        official = f'f1-{team}'
        data['sources'].append(dict(id=official, title=f'Formula 1: {name} team profile', url=f'https://www.formula1.com/en/teams/{team}',
                                    publisher='Formula 1', verified_on=VERIFIED, scope='Team identity, headquarters, 2026 roster and profile; historical context.'))
        history_ref = official
        if len(profile['sources']) > 1:
            ref = profile['sources'][1]
            history_ref = f'history-{team}'
            data['sources'].append(dict(id=history_ref, title=ref['label'], url=ref['href'], publisher=name if 'formula1.com' not in ref['href'] else 'Formula 1',
                                       verified_on=VERIFIED, scope='Historical milestones and team lineage from existing F1 Grid editorial profile.'))
        founder_text = profile['facts'][2].split(' · ', 1)[1]
        founder = None if founder_text.startswith('sebagai ') else founder_text
        first = min((row for row in constructor_results[cid]), key=lambda row: (int(row['year']), int(row['round'])))
        debut = next(row for row in race_rows if row['id'] == first['raceId'])
        data['teams'].append(dict(id=team, name=name, full_name=studio[team]['fullName'], country=profile['facts'][0],
            headquarters=profile['facts'][1], founder=founder, founded_year=profile['facts'][2].split(' · ')[0], first_f1_year=first['year'],
            first_f1_gp=gp[debut['grandPrixId']]['fullName'], season=2026, chassis=current_chassis[cid], career_gp_wins=c['totalRaceWins'],
            season_gp_wins=season_stats[cid]['totalRaceWins'], season_position=standings[cid]['positionNumber'], season_points=standings[cid]['points'],
            as_of=DATE, source_id=SOURCE, history_source_id=history_ref, debut_source_id=SOURCE))
        for year in wcc[cid]:
            data['constructor_titles'].append(dict(team_id=team, season=year, source_id=SOURCE))
        roster = sorted((row for row in results if row['raceId'] == last_race['id'] and row['constructorId'] == cid), key=lambda row: int(row['driverNumber']))
        assert {int(r['driverNumber']) for r in roster} == {d['number'] for d in studio[team]['drivers']}
        for row in roster:
            used_drivers.add(row['driverId'])
            data['team_drivers'].append(dict(team_id=team, driver_id=driver_id(row['driverId']), season=2026, number=row['driverNumber'], source_id=official))
        chunk(team, 'team', 'identity', f'{profile["lead"]} Negara asal: {profile["facts"][0]}. Markas: {profile["facts"][1]}. Awal identitas: {profile["facts"][2]}. Debut konstruktor di F1: {gp[debut["grandPrixId"]]["fullName"]} {first["year"]}.', official)
        # Existing project history is editorial text already attributed to official team sources.
        milestones = [' — '.join(item) for item in profile['history']]
        chunk(team, 'team', 'history', '\n'.join(milestones), history_ref)
        title_text = ', '.join(map(str, sorted(wcc[cid]))) or 'belum pernah juara'
        chunk(team, 'team', 'championships', f'{name} meraih {len(wcc[cid])} gelar konstruktor F1 ({title_text}). '
              f'Pada musim 2026, tim menempati posisi {standings[cid]["positionNumber"]} dengan {standings[cid]["points"]} poin dan {season_stats[cid]["totalRaceWins"]} kemenangan GP. '
              f'Sasis 2026: {current_chassis[cid]}. Jumlah kemenangan GP konstruktor menurut F1DB: {c["totalRaceWins"]}.')
        if profile.get('titlesNote'):
            chunk(team, 'team', 'lineage-titles', profile['titlesNote'], history_ref)

    for slug, fid in CIRCUITS.items():
        track = tracks[fid]
        region = circuit_profiles[slug]
        races = sorted((row for row in race_rows if row['circuitId'] == fid and row['id'] in winners), key=lambda row: row['date'])
        assert races and all(len(winners[row['id']]) == 1 for row in races), slug
        last = races[-1]
        layout_since = min(int(row['year']) for row in races if row['circuitLayoutId'] == last['circuitLayoutId'])
        data['circuits'].append(dict(id=slug, name=region['name'], location=region['city'], country=region['country'], length_km=last['courseLength'],
            layout_since=layout_since, first_f1_gp_year=races[0]['year'], history_from=races[0]['year'], history_to=last['year'], history_status='complete',
            coverage_scope='Pemenang balapan utama F1 pada venue ini, seluruh GP di sirkuit yang sama; tanpa sprint dan tanpa GP di venue lain.',
            as_of=DATE, source_id=SOURCE, results_source_id=SOURCE))
        counts = Counter()
        for race in races:
            winner = winners[race['id']][0]
            did = winner['driverId']
            used_drivers.add(did)
            counts[did] += 1
            data['race_results'].append(dict(race_id='f1db-' + race['id'], season=race['year'], race_date=race['date'],
                grand_prix_name=gp[race['grandPrixId']]['fullName'], circuit_id=slug, winner_driver_id=driver_id(did),
                winner_constructor='Red Bull Racing' if winner['constructorId'] == 'red-bull' else constructors[winner['constructorId']]['name'],
                source_id=SOURCE, date_source_id=SOURCE))
        name = region['name']
        top = ', '.join(f'{drivers[did]["name"]} ({count})' for did, count in sorted(counts.items(), key=lambda item: (-item[1], drivers[item[0]]['name']))[:5])
        direction = 'searah jarum jam' if last['direction'] == 'CLOCKWISE' else 'berlawanan arah jarum jam' if last['direction'] == 'ANTI_CLOCKWISE' else last['direction']
        chunk(slug, 'circuit', 'identity', f'{name} berada di {region["city"]}, {region["country"]}. Jenis lintasan: {track["type"]}. Layout terakhir F1 dipakai sejak {layout_since}, panjang {last["courseLength"]} km, {last["turns"]} tikungan, arah {direction}. '
              f'Balapan utama paling awal adalah {gp[races[0]["grandPrixId"]]["fullName"]} pada {races[0]["date"]}.')
        chunk(slug, 'circuit', 'winner-history', f'Riwayat {name} mencakup {len(races)} balapan utama F1 dari {races[0]["date"]} sampai {last["date"]}. Lima nama teratas menurut jumlah kemenangan: {top}. '
              f'Pemenang terbaru: {drivers[winners[last["id"]][0]["driverId"]]["name"]} pada {gp[last["grandPrixId"]]["fullName"]} {last["date"]}. Daftar lengkap pemenang setiap balapan tersedia dalam data terstruktur; balapan sprint dikecualikan.')

    for did in sorted(used_drivers):
        d = drivers[did]
        data['drivers'].append(dict(id=driver_id(did), name=d['name'], country=countries[d['nationalityCountryId']]['name'], career_gp_wins=d['totalRaceWins'],
            world_championships=d['totalChampionshipWins'], stats_as_of=DATE, source_id=SOURCE))
    assert len(data['teams']) == 7 and len(data['circuits']) == 19
    assert len(data['race_results']) == 643
    assert {row['team_id'] for row in data['constructor_driver_history']} == set(TEAM_IDS)
    assert len({row['id'] for row in data['drivers']}) == len(data['drivers'])
    assert len({row['id'] for row in data['knowledge_chunks']}) == len(data['knowledge_chunks'])
    assert {driver_id(did) for did in used_drivers}.issuperset({row['driver_id'] for row in read(mvp / 'team_drivers.csv')})
    # Verify the existing MVP aliases are consistent before adding foreign keys.
    for old in read(mvp / 'drivers.csv'):
        assert old['id'] in {driver_id(did) for did in drivers}, old['id']
    OUT.mkdir(parents=True, exist_ok=True)
    order = ['sources', 'teams', 'drivers', 'circuits', 'team_drivers', 'constructor_titles', 'race_results', 'constructor_driver_history', 'knowledge_chunks']
    sql = ['-- F1 Grid expansion; source: F1DB v2026.23.0 (CC BY 4.0).', 'begin;', '''create table if not exists public.constructor_driver_history (
    team_id text not null references public.teams(id),
    driver_id text not null references public.drivers(id),
    seasons integer[] not null,
    starts integer not null check (starts > 0),
    wins integer not null check (wins >= 0 and wins <= starts),
    championship_seasons integer[] not null,
    source_id text not null references public.sources(id),
    primary key (team_id, driver_id)
);
alter table public.constructor_driver_history enable row level security;
revoke all on table public.constructor_driver_history from anon, authenticated;''']
    for table in order:
        rows = data[table]
        cols = list(rows[0])
        with (OUT / f'{table}.csv').open('w', encoding='utf-8', newline='') as file:
            writer = csv.DictWriter(file, fieldnames=cols)
            writer.writeheader()
            writer.writerows(rows)
        conflict = 'on conflict do nothing'
        if table == 'drivers':
            conflict = '''on conflict (id) do update set country=coalesce(drivers.country,excluded.country),
                career_gp_wins=coalesce(drivers.career_gp_wins,excluded.career_gp_wins),
                world_championships=coalesce(drivers.world_championships,excluded.world_championships),
                stats_as_of=coalesce(drivers.stats_as_of,excluded.stats_as_of),
                source_id=case when drivers.stats_as_of is null then excluded.source_id else drivers.source_id end'''
        records = ',\n'.join('(' + ','.join(quote(row[col]) for col in cols) + ')' for row in rows)
        sql.append(f'insert into public.{table} ({",".join(cols)}) values\n{records}\n{conflict};')
        print(f'{table}: {len(rows)}')
    sql.append('commit;')
    (OUT / '01_import_expansion.sql').write_text('\n\n'.join(sql) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
