'use client';

import type { CSSProperties } from 'react';
import { CountUp } from './count-up';
import { Reveal } from './reveal';
import { useLanguage } from './language';

type ChampionshipEntry = { id: string; name: string; titles: number; credit?: string };

const constructors: ChampionshipEntry[] = [
  { id: 'ferrari', name: 'Ferrari', titles: 16 }, { id: 'mclaren', name: 'McLaren', titles: 10 },
  { id: 'williams', name: 'Williams', titles: 9 }, { id: 'mercedes', name: 'Mercedes', titles: 9 },
  { id: 'red-bull-racing', name: 'Red Bull Racing', titles: 6 },
];

const teamMarkColors: Record<string, string> = {
  ferrari: '#ffdb35', mclaren: '#ff8d38', williams: '#86b8ff', mercedes: '#55ded2', 'red-bull-racing': '#ff5968',
};

const drivers: ChampionshipEntry[] = [
  { id: 'schumacher', name: 'Michael Schumacher', titles: 7, credit: 'emperornie · CC BY 2.0' },
  { id: 'hamilton', name: 'Lewis Hamilton', titles: 7, credit: 'Kd1980 · CC BY-SA 4.0' },
  { id: 'fangio', name: 'Juan Manuel Fangio', titles: 5, credit: 'Spin2Win · CC BY-SA 3.0' },
  { id: 'prost', name: 'Alain Prost', titles: 4, credit: 'Rob Croes / Anefo, potret oleh Z105space · CC BY-SA 3.0' },
  { id: 'vettel', name: 'Sebastian Vettel', titles: 4, credit: 'Marc Alvarado · CC BY-SA 2.0' },
  { id: 'verstappen', name: 'Max Verstappen', titles: 4, credit: 'Steffen Prößdorf · CC BY-SA 4.0' },
];

const championships = [
  {
    id: 'wcc', title: 'Top 5 WCC', label: 'Gelar konstruktor sepanjang sejarah Formula 1.', english: 'Constructor titles throughout Formula 1 history.', entries: constructors,
    source: 'https://www.formula1.com/en/latest/article/where-do-mercedes-rank-in-the-list-of-constructors-championship-winners.4Cr98XypZEcBtcbsBqOtEB',
  },
  {
    id: 'wdc', title: 'Most WDC', label: 'Gelar pembalap sepanjang sejarah Formula 1.', english: 'Driver titles throughout Formula 1 history.', entries: drivers,
    source: 'https://www.formula1.com/en/latest/article/drivers-teams-cars-and-circuits-and-more-everything-you-need-to-know-about.7iQfL3Rivf1comzdqV5jwc',
  },
];

export function HomeRankings() {
  const { t } = useLanguage();
  return (
    <div className="home-rankings">
      {championships.map(({ id, title, label, english, entries, source }) => (
        <section key={id} className="championship" aria-labelledby={id + '-title'}>
          <div className="wrap championship-inner">
            <Reveal className="championship-heading">
              <h2 id={id + '-title'}>{title}</h2>
              <p>{t(label, english)}</p>
            </Reveal>
            <div>
              <ul className="championship-rows" aria-label={title}>
                {entries.map((entry, index) => (
                  <li key={entry.id}>
                    <Reveal className={'championship-row championship-row--' + id} delay={index * 0.055}>
                      {id === 'wcc' && <span className="championship-rank">{entries.findIndex(other => other.titles === entry.titles) + 1}</span>}
                      {id === 'wcc' ? (
                        <span className="championship-art championship-mark" aria-hidden="true" data-team={entry.id}
                          style={{
                            '--championship-mark': 'url(/assets/team-marks/' + entry.id + '.png)',
                            '--championship-color': teamMarkColors[entry.id],
                          } as CSSProperties} />
                      ) : (
                        <img className="championship-art" alt="" width={48} height={48} loading="lazy" data-driver={entry.id}
                          title={entry.credit} src={'/assets/champions/' + entry.id + '.webp'} />
                      )}
                      <span className="championship-name">{entry.name}</span>
                      <span className="championship-total"><CountUp value={entry.titles} delay={index * 0.055} /><span> {t('gelar', 'titles')}</span></span>
                    </Reveal>
                  </li>
                ))}
              </ul>
              <p className="source-note"><a href={source}>{t('Data resmi Formula 1', 'Official Formula 1 data')} ↗</a></p>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
