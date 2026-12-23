'use client';

import Link from 'next/link';
import { Reveal } from '../../reveal';
import { CountUp } from '../../count-up';
import { TrackFigure } from './track-figure';
import { ContextChat } from '../../context-chat';
import { useLanguage } from '../../language';
import { englishCircuitAbout, englishCountries } from '../../english-content';
import type circuits from '../../../data/circuits.json';

export function CircuitDetail({ circuit }: { circuit: (typeof circuits)[number] }) {
  const { locale, t } = useLanguage();
  const winners = [...circuit.top_winners]
    .sort((a, b) => b.wins - a.wins || a.driver_name.localeCompare(b.driver_name, 'id'))
    .slice(0, 5);
  const location = [circuit.city, t(circuit.country, englishCountries[circuit.country] ?? circuit.country)].filter(Boolean).join(', ');
  const length = circuit.layout_label.match(/(\d+(?:[.,]\d+)?)\s*km/i)?.[1];
  const resultsUrl = circuit.references.find(source => source.name === 'tracinginsights-results')?.url
    ?? 'https://www.formula1.com/en/results';

  return (
    <main id="konten" className="circuit-detail" data-rag-scope={circuit.id}>
      <div className="wrap">
        <nav aria-label={t('Navigasi sirkuit', 'Circuit navigation')} className="circuit-return">
          <Link href="/sirkuit" className="back-arrow" aria-label={t('Kembali ke daftar sirkuit', 'Back to circuit list')}><span aria-hidden="true">←</span></Link>
        </nav>
        <Reveal className="circuit-heading">
          <h1>{circuit.name}</h1>
          <p>{location} · {circuit.grand_prix_name}</p>
        </Reveal>
        <div className="circuit-overview">
          <Reveal><TrackFigure id={circuit.id} name={circuit.name} /></Reveal>
          <Reveal delay={0.1}>
            <section className="circuit-about" aria-labelledby="about-title">
              <h2 id="about-title">{t('Tentang lintasan', 'About the circuit')}</h2><p>{t(circuit.about, englishCircuitAbout[circuit.id] ?? circuit.about)}</p>
              <dl className="circuit-facts">
                {length && <div><dt>{t('Panjang lintasan', 'Circuit length')}</dt><dd>{locale === 'en' ? length.replace(',', '.') : length.replace('.', ',')} km</dd></div>}
                {circuit.history_from && <div><dt>{t('Data Grand Prix sejak', 'Grand Prix data since')}</dt><dd>{circuit.history_from}</dd></div>}
              </dl>
            </section>
          </Reveal>
        </div>
        <section className="winners" aria-labelledby="winners-title">
          <Reveal><h2 id="winners-title">Top 5 Winner</h2></Reveal>
          {winners.length ? (
            <table className="winners-table">
              <caption className="sr-only">{t('Kemenangan Grand Prix di ', 'Grand Prix wins at ')}{circuit.name}</caption>
              <thead><tr><th scope="col">{t('Peringkat', 'Rank')}</th><th scope="col">{t('Pembalap', 'Driver')}</th><th scope="col">{t('Menang', 'Wins')}</th></tr></thead>
              <tbody>
                {winners.map((winner, index) => (
                  <tr key={winner.driver_id ?? winner.driver_name}>
                    <td>{winners.findIndex(row => row.wins === winner.wins) + 1}</td>
                    <th scope="row"><Reveal delay={index * 0.065}>{winner.driver_name}</Reveal></th>
                    <td><CountUp value={winner.wins} delay={index * 0.065} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p>{t('Data kemenangan belum tersedia.', 'Win records are not available yet.')}</p>}
          <p className="source-note">
            {t('Cakupan data', 'Data coverage')} {circuit.history_from ?? '—'}–{circuit.history_to ?? '—'}
            {circuit.history_status === 'partial' && t(' · Riwayat parsial', ' · Partial history')}
            {' · '}<a href={resultsUrl}>{t('Sumber hasil Grand Prix', 'Grand Prix results source')} ↗</a>
          </p>
        </section>
      </div>
      <ContextChat key={circuit.id} context={{ type: 'circuit', id: circuit.id }} name={circuit.name} accent="#e93443" />
    </main>
  );
}
