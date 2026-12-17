import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Reveal } from '../../reveal';
import { CountUp } from '../../count-up';
import { TrackFigure } from './track-figure';
import circuits from '../../../data/circuits.json';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return circuits.map(circuit => ({ slug: circuit.id }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: circuits.find(circuit => circuit.id === slug)?.name ?? 'Sirkuit' };
}

export default async function CircuitPage({ params }: Props) {
  const { slug } = await params;
  const circuit = circuits.find(item => item.id === slug);
  if (!circuit) notFound();
  const winners = [...circuit.top_winners]
    .sort((a, b) => b.wins - a.wins || a.driver_name.localeCompare(b.driver_name, 'id'))
    .slice(0, 5);
  const location = [circuit.city, circuit.country].filter(Boolean).join(', ');
  const length = circuit.layout_label.match(/(\d+(?:[.,]\d+)?)\s*km/i)?.[1];
  const resultsUrl = circuit.references.find(source => source.name === 'tracinginsights-results')?.url
    ?? 'https://www.formula1.com/en/results';

  return (
      <main id="konten" className="circuit-detail">
        <div className="wrap">
        <nav aria-label="Navigasi sirkuit" className="circuit-return">
          <Link href="/sirkuit" className="back-arrow" aria-label="Kembali ke daftar sirkuit"><span aria-hidden="true">←</span></Link>
        </nav>
        <Reveal className="circuit-heading">
          <h1>{circuit.name}</h1>
          <p>{location} · {circuit.grand_prix_name}</p>
        </Reveal>
        <div className="circuit-overview">
          <Reveal>
            <TrackFigure id={circuit.id} name={circuit.name} />
          </Reveal>
          <Reveal delay={0.1}>
            <section className="circuit-about" aria-labelledby="about-title">
              <h2 id="about-title">Tentang lintasan</h2><p>{circuit.about}</p>
              <dl className="circuit-facts">
                {length && <div><dt>Panjang lintasan</dt><dd>{length.replace('.', ',')} km</dd></div>}
                {circuit.history_from && <div><dt>Data Grand Prix sejak</dt><dd>{circuit.history_from}</dd></div>}
              </dl>
            </section>
          </Reveal>
        </div>
        <section className="winners" aria-labelledby="winners-title">
          <Reveal><h2 id="winners-title">Top 5 Winner</h2></Reveal>
          {winners.length ? (
            <table className="winners-table">
              <caption className="sr-only">Kemenangan Grand Prix di {circuit.name}</caption>
              <thead><tr><th scope="col">Peringkat</th><th scope="col">Pembalap</th><th scope="col">Menang</th></tr></thead>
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
          ) : <p>Data kemenangan belum tersedia.</p>}
          <p className="source-note">
            Cakupan data {circuit.history_from ?? '—'}–{circuit.history_to ?? '—'}
            {circuit.history_status === 'partial' && ' · Riwayat parsial'}
            {' · '}<a href={resultsUrl}>Sumber hasil Grand Prix ↗</a>
          </p>
        </section>
        </div>
      </main>
  );
}
