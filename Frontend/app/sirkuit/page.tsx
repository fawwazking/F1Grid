import { Reveal } from '../reveal';
import circuits from '../../data/circuits.json';
import { CircuitList } from './circuit-list';
import { DecodeTitle } from './decode-title';

export const metadata = { title: 'Sirkuit' };

export default function CircuitsPage() {
  return (
    <main id="konten" className="directory">
      <section className="circuit-hero" aria-labelledby="circuit-hero-title">
        <div className="wrap circuit-hero-content">
          <Reveal>
            <h1 id="circuit-hero-title"><DecodeTitle text="Sirkuit" english="Formula 1" />{' '}<DecodeTitle text="Formula 1" english="Circuits" /></h1>
          </Reveal>
        </div>
      </section>
      <CircuitList circuits={circuits.map(({ id, name }) => ({ id, name }))} />
    </main>
  );
}
