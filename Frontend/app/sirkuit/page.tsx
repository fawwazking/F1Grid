import { CountUp } from '../count-up';
import { Reveal } from '../reveal';
import circuits from '../../data/circuits.json';
import { CircuitList } from './circuit-list';
import { DecodeTitle } from './decode-title';

export const metadata = { title: 'Sirkuit' };

export default function CircuitsPage() {
  const countries = new Set(circuits.map(circuit => circuit.country)).size;
  return (
    <main id="konten" className="directory">
      <section className="circuit-hero" aria-labelledby="circuit-hero-title">
        <div className="wrap circuit-hero-content">
          <Reveal>
            <h1 id="circuit-hero-title"><DecodeTitle text="Sirkuit" />{' '}<DecodeTitle text="Formula 1" /></h1>
          </Reveal>
          <Reveal className="circuit-hero-facts" delay={0.12}>
            <dl className="circuit-index-facts">
              <div><dt>Sirkuit</dt><dd><CountUp value={circuits.length} /></dd></div>
              <div><dt>Negara</dt><dd><CountUp value={countries} delay={0.12} /></dd></div>
            </dl>
          </Reveal>
        </div>
      </section>
      <CircuitList circuits={circuits.map(({ id, name }) => ({ id, name }))} />
    </main>
  );
}
