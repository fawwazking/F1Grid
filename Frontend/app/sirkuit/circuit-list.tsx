'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useInView, useReducedMotion } from 'motion/react';
import { Reveal } from '../reveal';
import { useLanguage } from '../language';

type Circuit = { id: string; name: string };

export function CircuitList({ circuits }: { circuits: Circuit[] }) {
  const { t } = useLanguage();
  const router = useRouter();
  const orbit = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const visible = useInView(orbit, { amount: 0.16 });
  const started = useInView(orbit, { once: true, amount: 0.16 });
  const reduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState('');
  const [focused, setFocused] = useState('');
  const name = focused || hovered;

  useEffect(() => {
    if (!started) return;
    let active = true;
    let dispose: (() => void) | undefined;
    const compact = window.matchMedia('(max-width: 760px), (hover: none) and (pointer: coarse)');
    function updateMark() {
      if (compact.matches) {
        dispose?.();
        dispose = undefined;
        return;
      }
      import('./orbit-mark').then(({ mountOrbitMark }) => {
        if (active && !compact.matches && !dispose && mark.current) dispose = mountOrbitMark(mark.current);
      }).catch(() => { /* The SVG also works without WebGL. */ });
    }
    updateMark();
    compact.addEventListener('change', updateMark);
    return () => {
      active = false;
      compact.removeEventListener('change', updateMark);
      dispose?.();
    };
  }, [started]);

  return (
    <section className="wrap circuit-list" aria-labelledby="circuit-list-title">
      <Reveal className="circuit-list-heading"><h2 id="circuit-list-title">{t('Pilih sirkuit', 'Choose a circuit')}</h2></Reveal>
      <div className="circuit-orbit" ref={orbit} data-playing={visible && !reduceMotion}>
        <div className="circuit-orbit-mark" ref={mark} aria-hidden="true">
          <img src="/assets/f1-official.svg" alt="" width={164} height={42} />
        </div>
        {circuits.map((circuit, index) => {
          const href = '/sirkuit/' + circuit.id;
          return (
            <Link key={circuit.id} className="circuit-orbit-link" href={href} prefetch={false}
              aria-label={circuit.name}
              style={{ '--orbit-start': index * 100 / circuits.length + '%' } as CSSProperties}
              onPointerEnter={() => { setHovered(circuit.name); router.prefetch(href); }} onPointerLeave={() => setHovered('')}
              onFocus={() => { setFocused(circuit.name); router.prefetch(href); }} onBlur={() => setFocused('')}>
              <img src={'/assets/circuits/' + circuit.id + '-track.png'} alt="" width={720} height={480} loading="lazy" />
              <span className="circuit-orbit-name">{circuit.name}</span>
            </Link>
          );
        })}
      </div>
      <div className="circuit-selection-name" aria-hidden="true">
        {name && <p key={name}>{name}</p>}
      </div>
    </section>
  );
}
