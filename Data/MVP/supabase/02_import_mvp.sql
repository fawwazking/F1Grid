-- Generated from the verified Ferrari/Spa CSV dataset.

-- Safe to rerun: existing primary keys are preserved.

begin;

insert into public.sources (id, title, url, publisher, verified_on, scope) values
    ('f1-ferrari', 'Ferrari team profile', 'https://www.formula1.com/en/teams/ferrari', 'Formula 1', '2026-12-22', 'Team identity, headquarters, chassis and 2026 statistics'),
    ('ferrari-foundation', '90 years of Scuderia Ferrari', 'https://www.ferrari.com/content/dam/ferrari-fcom/old/pdf/pr_90_years_eng_fin.pdf#page=1', 'Ferrari', '2026-12-22', 'Founding date, location and founder'),
    ('ferrari-history', 'Ferrari year by year', 'https://www.formula1.com/en/information/ferrari-year-by-year.61yfcjhl05vSlmNJB1SIJ0', 'Formula 1', '2026-12-22', 'Historical milestones'),
    ('ferrari-debut', 'Ferrari annual report 2024', 'https://cdn.ferrari.com/download/Ferrari_Annual_Report_2024.pdf#page=48', 'Ferrari', '2026-12-22', 'F1 debut at Monaco in 1950'),
    ('fia-wcc', 'Hungarian Grand Prix media kit 2018, page 20', 'https://www.fia.com/sites/default/files/f1mediakit2018_print.pdf#page=20', 'FIA', '2026-12-22', 'Complete Ferrari WCC seasons through 2018'),
    ('f1-leclerc', 'Charles Leclerc driver profile', 'https://www.formula1.com/en/drivers/charles-leclerc', 'Formula 1', '2026-12-22', 'Driver identity, 2026 team and career results'),
    ('f1-hamilton', 'Lewis Hamilton driver profile', 'https://www.formula1.com/en/drivers/lewis-hamilton', 'Formula 1', '2026-12-22', 'Driver identity, 2026 team and career results'),
    ('spa-circuit', 'The circuit', 'https://www.spa-francorchamps.be/en/the-circuit', 'Circuit de Spa-Francorchamps', '2026-12-22', 'Circuit history'),
    ('spa-corners', 'The corners of the Spa-Francorchamps circuit', 'https://www.spa-francorchamps.be/en/news/96_the-corners-of-the-spa-francorchamps-circuit', 'Circuit de Spa-Francorchamps', '2026-12-22', 'Corner names, geography and characteristics'),
    ('spa-gp-history', 'Le circuit', 'https://www.spagrandprix.com/fr/le-circuit', 'Spa Grand Prix', '2026-12-22', 'Layout evolution and Grand Prix history'),
    ('statsf1-belgium', 'Belgium Grand Prix historical results', 'https://www.statsf1.com/en/grand-prix-belgium.aspx', 'StatsF1', '2026-12-22', 'Venues, race dates and result cross-check'),
    ('fia-belgium-history', 'Belgian Grand Prix media kit 2022', 'https://www.fia.com/sites/default/files/mediakit_2022.pdf#page=15', 'FIA', '2026-12-22', 'Historical Belgian GP results and venues; official individual results override omissions or errors'),
    ('f1-belgium-1955', '1955 Belgian GP race result', 'https://www.formula1.com/en/results/1955/races/138/belgium/race-result', 'Formula 1', '2026-12-22', '1955 winner and constructor'),
    ('f1-belgium-1961', '1961 Belgian GP race result', 'https://www.formula1.com/en/results/1961/races/190/belgium/race-result', 'Formula 1', '2026-12-22', '1961 winner and constructor'),
    ('f1-spa-2026-preview', '2026 Belgian GP facts and statistics', 'https://www.formula1.com/en/latest/article/need-to-know-the-most-important-facts-stats-and-trivia-ahead-of-the-2026-belgian-grand-prix.79EYKMXkm1MLXnciMgrPyY.79EYKMXkm1MLXnciMgrPyY', 'Formula 1', '2026-12-22', 'Current circuit specifications and recent winners'),
    ('f1-belgium-2024', '2024 Belgian GP race report', 'https://www.formula1.com/en/latest/article/russell-takes-incredible-victory-in-belgium-on-aging-tyres-after-thrilling.3FufXdo4r40I7kv5mJLMMR', 'Formula 1', '2026-12-22', 'Official report with disqualification and final winner'),
    ('f1-belgium-2026', '2026 Belgian GP race result', 'https://www.formula1.com/en/results/2026/races/1290/belgium/race-result', 'Formula 1', '2026-12-22', 'Final 2026 race result')
on conflict do nothing;

insert into public.teams (id, name, full_name, country, headquarters, founder, founded_year, first_f1_year, first_f1_gp, season, chassis, career_gp_wins, season_gp_wins, season_position, season_points, as_of, source_id, history_source_id, debut_source_id) values
    ('ferrari', 'Ferrari', 'Scuderia Ferrari HP', 'Italia', 'Maranello', 'Enzo Ferrari', '1929', '1950', 'Monaco Grand Prix', '2026', 'SF-26', '251', '2', '2', '545', '2026-12-22', 'f1-ferrari', 'ferrari-foundation', 'ferrari-debut')
on conflict do nothing;

insert into public.drivers (id, name, country, career_gp_wins, world_championships, stats_as_of, source_id) values
    ('alain-prost', 'Alain Prost', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('alberto-ascari', 'Alberto Ascari', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('ayrton-senna', 'Ayrton Senna', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('bruce-mclaren', 'Bruce McLaren', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('charles-leclerc', 'Charles Leclerc', 'Monako', '9', '0', '2026-12-22', 'f1-leclerc'),
    ('damon-hill', 'Damon Hill', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('dan-gurney', 'Dan Gurney', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('daniel-ricciardo', 'Daniel Ricciardo', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('david-coulthard', 'David Coulthard', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('felipe-massa', 'Felipe Massa', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('jack-brabham', 'Jack Brabham', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('jenson-button', 'Jenson Button', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('jim-clark', 'Jim Clark', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('john-surtees', 'John Surtees', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('juan-manuel-fangio', 'Juan Manuel Fangio', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('kimi-antonelli', 'Kimi Antonelli', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('kimi-raikk-nen', 'Kimi Räikkönen', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('lewis-hamilton', 'Lewis Hamilton', 'Britania Raya', '106', '7', '2026-12-22', 'f1-hamilton'),
    ('max-verstappen', 'Max Verstappen', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('michael-schumacher', 'Michael Schumacher', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('mika-hakkinen', 'Mika Häkkinen', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('nico-rosberg', 'Nico Rosberg', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('nigel-mansell', 'Nigel Mansell', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('nino-farina', 'Nino Farina', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('oscar-piastri', 'Oscar Piastri', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('pedro-rodriguez', 'Pedro Rodríguez', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('peter-collins', 'Peter Collins', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('phil-hill', 'Phil Hill', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('sebastian-vettel', 'Sebastian Vettel', NULL, NULL, NULL, NULL, 'statsf1-belgium'),
    ('tony-brooks', 'Tony Brooks', NULL, NULL, NULL, NULL, 'statsf1-belgium')
on conflict do nothing;

insert into public.circuits (id, name, location, country, length_km, layout_since, first_f1_gp_year, history_from, history_to, history_status, coverage_scope, as_of, source_id, results_source_id) values
    ('spa', 'Circuit de Spa-Francorchamps', 'Stavelot dan Malmedy, Ardennes', 'Belgia', '7.004', '2007', '1950', '1950', '2026', 'complete', 'Pemenang balapan utama F1 di Spa-Francorchamps; tanpa sprint', '2026-12-22', 'spa-gp-history', 'statsf1-belgium')
on conflict do nothing;

insert into public.team_drivers (team_id, driver_id, season, number, source_id) values
    ('ferrari', 'charles-leclerc', '2026', '16', 'f1-leclerc'),
    ('ferrari', 'lewis-hamilton', '2026', '44', 'f1-hamilton')
on conflict do nothing;

insert into public.constructor_titles (team_id, season, source_id) values
    ('ferrari', '1961', 'fia-wcc'),
    ('ferrari', '1964', 'fia-wcc'),
    ('ferrari', '1975', 'fia-wcc'),
    ('ferrari', '1976', 'fia-wcc'),
    ('ferrari', '1977', 'fia-wcc'),
    ('ferrari', '1979', 'fia-wcc'),
    ('ferrari', '1982', 'fia-wcc'),
    ('ferrari', '1983', 'fia-wcc'),
    ('ferrari', '1999', 'fia-wcc'),
    ('ferrari', '2000', 'fia-wcc'),
    ('ferrari', '2001', 'fia-wcc'),
    ('ferrari', '2002', 'fia-wcc'),
    ('ferrari', '2003', 'fia-wcc'),
    ('ferrari', '2004', 'fia-wcc'),
    ('ferrari', '2007', 'fia-wcc'),
    ('ferrari', '2008', 'fia-wcc')
on conflict do nothing;

insert into public.race_results (race_id, season, race_date, grand_prix_name, circuit_id, winner_driver_id, winner_constructor, source_id, date_source_id) values
    ('1950-belgian-gp', '1950', '1950-06-18', 'Belgian Grand Prix', 'spa', 'juan-manuel-fangio', 'Alfa Romeo', 'fia-belgium-history', 'statsf1-belgium'),
    ('1951-belgian-gp', '1951', '1951-06-17', 'Belgian Grand Prix', 'spa', 'nino-farina', 'Alfa Romeo', 'fia-belgium-history', 'statsf1-belgium'),
    ('1952-belgian-gp', '1952', '1952-06-22', 'Belgian Grand Prix', 'spa', 'alberto-ascari', 'Ferrari', 'fia-belgium-history', 'statsf1-belgium'),
    ('1953-belgian-gp', '1953', '1953-06-21', 'Belgian Grand Prix', 'spa', 'alberto-ascari', 'Ferrari', 'fia-belgium-history', 'statsf1-belgium'),
    ('1954-belgian-gp', '1954', '1954-06-20', 'Belgian Grand Prix', 'spa', 'juan-manuel-fangio', 'Maserati', 'fia-belgium-history', 'statsf1-belgium'),
    ('1955-belgian-gp', '1955', '1955-06-05', 'Belgian Grand Prix', 'spa', 'juan-manuel-fangio', 'Mercedes-Benz', 'f1-belgium-1955', 'statsf1-belgium'),
    ('1956-belgian-gp', '1956', '1956-06-03', 'Belgian Grand Prix', 'spa', 'peter-collins', 'Ferrari', 'fia-belgium-history', 'statsf1-belgium'),
    ('1958-belgian-gp', '1958', '1958-06-15', 'Belgian Grand Prix', 'spa', 'tony-brooks', 'Vanwall', 'fia-belgium-history', 'statsf1-belgium'),
    ('1960-belgian-gp', '1960', '1960-06-19', 'Belgian Grand Prix', 'spa', 'jack-brabham', 'Cooper', 'fia-belgium-history', 'statsf1-belgium'),
    ('1961-belgian-gp', '1961', '1961-06-18', 'Belgian Grand Prix', 'spa', 'phil-hill', 'Ferrari', 'f1-belgium-1961', 'statsf1-belgium'),
    ('1962-belgian-gp', '1962', '1962-06-17', 'Belgian Grand Prix', 'spa', 'jim-clark', 'Lotus', 'fia-belgium-history', 'statsf1-belgium'),
    ('1963-belgian-gp', '1963', '1963-06-09', 'Belgian Grand Prix', 'spa', 'jim-clark', 'Lotus', 'fia-belgium-history', 'statsf1-belgium'),
    ('1964-belgian-gp', '1964', '1964-06-14', 'Belgian Grand Prix', 'spa', 'jim-clark', 'Lotus', 'fia-belgium-history', 'statsf1-belgium'),
    ('1965-belgian-gp', '1965', '1965-06-13', 'Belgian Grand Prix', 'spa', 'jim-clark', 'Lotus', 'fia-belgium-history', 'statsf1-belgium'),
    ('1966-belgian-gp', '1966', '1966-06-12', 'Belgian Grand Prix', 'spa', 'john-surtees', 'Ferrari', 'fia-belgium-history', 'statsf1-belgium'),
    ('1967-belgian-gp', '1967', '1967-06-18', 'Belgian Grand Prix', 'spa', 'dan-gurney', 'Eagle', 'fia-belgium-history', 'statsf1-belgium'),
    ('1968-belgian-gp', '1968', '1968-06-09', 'Belgian Grand Prix', 'spa', 'bruce-mclaren', 'McLaren', 'fia-belgium-history', 'statsf1-belgium'),
    ('1970-belgian-gp', '1970', '1970-06-07', 'Belgian Grand Prix', 'spa', 'pedro-rodriguez', 'BRM', 'fia-belgium-history', 'statsf1-belgium'),
    ('1983-belgian-gp', '1983', '1983-05-22', 'Belgian Grand Prix', 'spa', 'alain-prost', 'Renault', 'fia-belgium-history', 'statsf1-belgium'),
    ('1985-belgian-gp', '1985', '1985-09-15', 'Belgian Grand Prix', 'spa', 'ayrton-senna', 'Lotus', 'fia-belgium-history', 'statsf1-belgium'),
    ('1986-belgian-gp', '1986', '1986-05-25', 'Belgian Grand Prix', 'spa', 'nigel-mansell', 'Williams', 'fia-belgium-history', 'statsf1-belgium'),
    ('1987-belgian-gp', '1987', '1987-05-17', 'Belgian Grand Prix', 'spa', 'alain-prost', 'McLaren', 'fia-belgium-history', 'statsf1-belgium'),
    ('1988-belgian-gp', '1988', '1988-08-28', 'Belgian Grand Prix', 'spa', 'ayrton-senna', 'McLaren', 'fia-belgium-history', 'statsf1-belgium'),
    ('1989-belgian-gp', '1989', '1989-08-27', 'Belgian Grand Prix', 'spa', 'ayrton-senna', 'McLaren', 'fia-belgium-history', 'statsf1-belgium'),
    ('1990-belgian-gp', '1990', '1990-08-26', 'Belgian Grand Prix', 'spa', 'ayrton-senna', 'McLaren', 'fia-belgium-history', 'statsf1-belgium'),
    ('1991-belgian-gp', '1991', '1991-08-25', 'Belgian Grand Prix', 'spa', 'ayrton-senna', 'McLaren', 'fia-belgium-history', 'statsf1-belgium'),
    ('1992-belgian-gp', '1992', '1992-08-30', 'Belgian Grand Prix', 'spa', 'michael-schumacher', 'Benetton', 'fia-belgium-history', 'statsf1-belgium'),
    ('1993-belgian-gp', '1993', '1993-08-29', 'Belgian Grand Prix', 'spa', 'damon-hill', 'Williams', 'fia-belgium-history', 'statsf1-belgium'),
    ('1994-belgian-gp', '1994', '1994-08-28', 'Belgian Grand Prix', 'spa', 'damon-hill', 'Williams', 'fia-belgium-history', 'statsf1-belgium'),
    ('1995-belgian-gp', '1995', '1995-08-27', 'Belgian Grand Prix', 'spa', 'michael-schumacher', 'Benetton', 'fia-belgium-history', 'statsf1-belgium'),
    ('1996-belgian-gp', '1996', '1996-08-25', 'Belgian Grand Prix', 'spa', 'michael-schumacher', 'Ferrari', 'fia-belgium-history', 'statsf1-belgium'),
    ('1997-belgian-gp', '1997', '1997-08-24', 'Belgian Grand Prix', 'spa', 'michael-schumacher', 'Ferrari', 'fia-belgium-history', 'statsf1-belgium'),
    ('1998-belgian-gp', '1998', '1998-08-30', 'Belgian Grand Prix', 'spa', 'damon-hill', 'Jordan', 'fia-belgium-history', 'statsf1-belgium'),
    ('1999-belgian-gp', '1999', '1999-08-29', 'Belgian Grand Prix', 'spa', 'david-coulthard', 'McLaren', 'fia-belgium-history', 'statsf1-belgium'),
    ('2000-belgian-gp', '2000', '2000-08-27', 'Belgian Grand Prix', 'spa', 'mika-hakkinen', 'McLaren', 'fia-belgium-history', 'statsf1-belgium'),
    ('2001-belgian-gp', '2001', '2001-09-02', 'Belgian Grand Prix', 'spa', 'michael-schumacher', 'Ferrari', 'fia-belgium-history', 'statsf1-belgium'),
    ('2002-belgian-gp', '2002', '2002-09-01', 'Belgian Grand Prix', 'spa', 'michael-schumacher', 'Ferrari', 'fia-belgium-history', 'statsf1-belgium'),
    ('2004-belgian-gp', '2004', '2004-08-29', 'Belgian Grand Prix', 'spa', 'kimi-raikk-nen', 'McLaren', 'fia-belgium-history', 'statsf1-belgium'),
    ('2005-belgian-gp', '2005', '2005-09-11', 'Belgian Grand Prix', 'spa', 'kimi-raikk-nen', 'McLaren', 'fia-belgium-history', 'statsf1-belgium'),
    ('2007-belgian-gp', '2007', '2007-09-16', 'Belgian Grand Prix', 'spa', 'kimi-raikk-nen', 'Ferrari', 'fia-belgium-history', 'statsf1-belgium'),
    ('2008-belgian-gp', '2008', '2008-09-07', 'Belgian Grand Prix', 'spa', 'felipe-massa', 'Ferrari', 'fia-belgium-history', 'statsf1-belgium'),
    ('2009-belgian-gp', '2009', '2009-08-30', 'Belgian Grand Prix', 'spa', 'kimi-raikk-nen', 'Ferrari', 'fia-belgium-history', 'statsf1-belgium'),
    ('2010-belgian-gp', '2010', '2010-08-29', 'Belgian Grand Prix', 'spa', 'lewis-hamilton', 'McLaren', 'fia-belgium-history', 'statsf1-belgium'),
    ('2011-belgian-gp', '2011', '2011-08-28', 'Belgian Grand Prix', 'spa', 'sebastian-vettel', 'Red Bull Racing', 'fia-belgium-history', 'statsf1-belgium'),
    ('2012-belgian-gp', '2012', '2012-09-02', 'Belgian Grand Prix', 'spa', 'jenson-button', 'McLaren', 'fia-belgium-history', 'statsf1-belgium'),
    ('2013-belgian-gp', '2013', '2013-08-25', 'Belgian Grand Prix', 'spa', 'sebastian-vettel', 'Red Bull Racing', 'fia-belgium-history', 'statsf1-belgium'),
    ('2014-belgian-gp', '2014', '2014-08-24', 'Belgian Grand Prix', 'spa', 'daniel-ricciardo', 'Red Bull Racing', 'fia-belgium-history', 'statsf1-belgium'),
    ('2015-belgian-gp', '2015', '2015-08-23', 'Belgian Grand Prix', 'spa', 'lewis-hamilton', 'Mercedes', 'fia-belgium-history', 'statsf1-belgium'),
    ('2016-belgian-gp', '2016', '2016-08-28', 'Belgian Grand Prix', 'spa', 'nico-rosberg', 'Mercedes', 'fia-belgium-history', 'statsf1-belgium'),
    ('2017-belgian-gp', '2017', '2017-08-27', 'Belgian Grand Prix', 'spa', 'lewis-hamilton', 'Mercedes', 'fia-belgium-history', 'statsf1-belgium'),
    ('2018-belgian-gp', '2018', '2018-08-26', 'Belgian Grand Prix', 'spa', 'sebastian-vettel', 'Ferrari', 'fia-belgium-history', 'statsf1-belgium'),
    ('2019-belgian-gp', '2019', '2019-09-01', 'Belgian Grand Prix', 'spa', 'charles-leclerc', 'Ferrari', 'fia-belgium-history', 'statsf1-belgium'),
    ('2020-belgian-gp', '2020', '2020-08-30', 'Belgian Grand Prix', 'spa', 'lewis-hamilton', 'Mercedes', 'fia-belgium-history', 'statsf1-belgium'),
    ('2021-belgian-gp', '2021', '2021-08-29', 'Belgian Grand Prix', 'spa', 'max-verstappen', 'Red Bull Racing', 'fia-belgium-history', 'statsf1-belgium'),
    ('2022-belgian-gp', '2022', '2022-08-28', 'Belgian Grand Prix', 'spa', 'max-verstappen', 'Red Bull Racing', 'f1-spa-2026-preview', 'statsf1-belgium'),
    ('2023-belgian-gp', '2023', '2023-07-30', 'Belgian Grand Prix', 'spa', 'max-verstappen', 'Red Bull Racing', 'f1-spa-2026-preview', 'statsf1-belgium'),
    ('2024-belgian-gp', '2024', '2024-07-28', 'Belgian Grand Prix', 'spa', 'lewis-hamilton', 'Mercedes', 'f1-belgium-2024', 'statsf1-belgium'),
    ('2025-belgian-gp', '2025', '2025-07-27', 'Belgian Grand Prix', 'spa', 'oscar-piastri', 'McLaren', 'f1-spa-2026-preview', 'statsf1-belgium'),
    ('2026-belgian-gp', '2026', '2026-07-19', 'Belgian Grand Prix', 'spa', 'kimi-antonelli', 'Mercedes', 'f1-belgium-2026', 'statsf1-belgium')
on conflict do nothing;

insert into public.knowledge_chunks (id, team_id, circuit_id, topic, text, source_id) values
    ('ferrari-foundation', 'ferrari', NULL, 'foundation', 'Scuderia Ferrari didirikan oleh Enzo Ferrari di Modena, Italia, pada 16 November 1929. Pada awalnya, tim tersebut mengikuti balapan menggunakan mobil Alfa Romeo.', 'ferrari-foundation'),
    ('ferrari-identity', 'ferrari', NULL, 'identity', 'Scuderia Ferrari HP adalah tim Formula 1 asal Italia yang bermarkas di Maranello. Ferrari telah mengikuti kejuaraan dunia Formula 1 sejak 1950.', 'f1-ferrari'),
    ('ferrari-debut', 'ferrari', NULL, 'debut', 'Debut Ferrari dalam kejuaraan dunia Formula 1 berlangsung pada Grand Prix Monako 1950.', 'ferrari-debut'),
    ('ferrari-early-championships', 'ferrari', NULL, 'early-championships', 'Ferrari meraih gelar konstruktor dunia pertama pada musim 1961 dan gelar keduanya pada 1964. Gelar berikutnya diraih pada 1975, 1976, 1977, dan 1979.', 'fia-wcc'),
    ('ferrari-championships-1980s', 'ferrari', NULL, 'championships-1980s', 'Pada dekade 1980-an, Ferrari memenangkan gelar konstruktor Formula 1 pada 1982 dan 1983.', 'fia-wcc'),
    ('ferrari-championships-1999-2004', 'ferrari', NULL, 'championships-1999-2004', 'Ferrari menjuarai kejuaraan konstruktor enam musim berturut-turut, yaitu 1999, 2000, 2001, 2002, 2003, dan 2004.', 'fia-wcc'),
    ('ferrari-championships-2007-2008', 'ferrari', NULL, 'championships-2007-2008', 'Ferrari kembali menjuarai kejuaraan konstruktor pada 2007 dan 2008.', 'fia-wcc'),
    ('ferrari-leclerc', 'ferrari', NULL, 'leclerc', 'Charles Leclerc merupakan pembalap asal Monako dengan nomor 16. Ia membalap untuk Ferrari pada musim 2026. Kemenangan Grand Prix F1 pertamanya diraih bersama Ferrari di Spa-Francorchamps pada 2019.', 'f1-leclerc'),
    ('ferrari-hamilton', 'ferrari', NULL, 'hamilton', 'Lewis Hamilton adalah pembalap asal Britania Raya dengan nomor 44. Ia membalap untuk Ferrari pada musim 2026 dan merupakan juara dunia pembalap Formula 1 sebanyak tujuh kali.', 'f1-hamilton'),
    ('ferrari-season-2026', 'ferrari', NULL, 'season-2026', 'Pada musim Formula 1 2026, Ferrari menggunakan mobil SF-26. Ferrari mengakhiri musim di posisi kedua klasemen konstruktor dengan 545 poin dan dua kemenangan Grand Prix.', 'f1-ferrari'),
    ('spa-location', NULL, 'spa', 'location', 'Circuit de Spa-Francorchamps terletak di wilayah Stavelot dan Malmedy, Belgia, dalam kawasan Ardennes. Nama sirkuit merujuk pada kawasan Spa dan Francorchamps.', 'spa-corners'),
    ('spa-modern-layout', NULL, 'spa', 'modern-layout', 'Konfigurasi Spa-Francorchamps sepanjang 7,004 kilometer berlaku sejak perubahan lintasan pada 2007.', 'spa-gp-history'),
    ('spa-history', NULL, 'spa', 'history', 'Spa menjadi tuan rumah Grand Prix Formula 1 sejak 1950. Balapan F1 terakhir di lintasan lama berlangsung pada 1970. Lintasan yang lebih pendek diperkenalkan pada 1979 dan Formula 1 kembali berlomba di Spa pada 1983.', 'spa-gp-history'),
    ('spa-venue-distinction', NULL, 'spa', 'venue-distinction', 'Grand Prix Belgia juga pernah digelar di Nivelles pada 1972 dan 1974 serta Zolder pada 1973, 1975 sampai 1982, dan 1984. Balapan tersebut berada di luar cakupan statistik kemenangan Spa-Francorchamps.', 'statsf1-belgium'),
    ('spa-eau-rouge-raidillon', NULL, 'spa', 'eau-rouge-raidillon', 'Rangkaian Eau Rouge dan Raidillon dikenal karena perubahan elevasinya. Eau Rouge berada di bagian bawah, lalu mobil mendaki melalui Raidillon menuju Kemmel Straight.', 'spa-corners'),
    ('spa-la-source-kemmel', NULL, 'spa', 'la-source-kemmel', 'La Source merupakan tikungan tajam yang dilalui setelah garis start. Setelah turunan menuju Eau Rouge dan tanjakan Raidillon, mobil menuju Kemmel Straight dan rangkaian tikungan Les Combes.', 'spa-corners'),
    ('spa-pouhon-blanchimont', NULL, 'spa', 'pouhon-blanchimont', 'Pouhon merupakan tikungan kiri berkecepatan tinggi di Spa. Blanchimont terletak menjelang bagian akhir lintasan, sebelum chicane menuju garis finis.', 'spa-corners'),
    ('spa-overtake-2000', NULL, 'spa', 'overtake-2000', 'Pada Grand Prix Belgia 2000, Mika Häkkinen menyalip Michael Schumacher ketika keduanya menyusul Ricardo Zonta menuju Les Combes. Häkkinen kemudian memenangkan balapan.', 'f1-spa-2026-preview'),
    ('spa-race-2024', NULL, 'spa', 'race-2024', 'Lewis Hamilton tercatat sebagai pemenang Grand Prix Belgia 2024 setelah George Russell didiskualifikasi karena berat mobilnya berada di bawah batas minimum.', 'f1-belgium-2024'),
    ('spa-race-2026', NULL, 'spa', 'race-2026', 'Kimi Antonelli bersama Mercedes memenangkan Grand Prix Belgia 2026 di Spa-Francorchamps setelah 44 putaran. Charles Leclerc finis kedua dengan selisih 1,952 detik.', 'f1-belgium-2026')
on conflict do nothing;

commit;
