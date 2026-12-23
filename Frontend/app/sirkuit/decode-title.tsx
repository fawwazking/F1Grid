'use client';

import { useEffect, useRef } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { useLanguage } from '../language';

const glyphs = '0123456789ABCDEF';

export function DecodeTitle({ text: indonesian, english = indonesian }: { text: string; english?: string }) {
  const { t } = useLanguage();
  const text = t(indonesian, english);
  const visual = useRef<HTMLSpanElement>(null);
  const visible = useInView(visual, { once: true, amount: 0.55 });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const target = visual.current;
    if (!target || !visible || reduceMotion) return;
    let step = 0;
    let lastUpdate = -Infinity;
    const steps = 15;

    function decode(now: number) {
      if (now - lastUpdate >= 49 && target) {
        const decoded = Math.floor(step * text.length / steps);
        target.textContent = Array.from(text, (character, index) =>
          !/[\p{L}\p{N}]/u.test(character) || index < decoded ? character : glyphs[Math.floor(Math.random() * glyphs.length)]
        ).join('');
        lastUpdate = now;
        if (step === steps) return;
        step += 1;
      }
      frame = requestAnimationFrame(decode);
    }

    let frame = requestAnimationFrame(decode);
    return () => {
      cancelAnimationFrame(frame);
      target.textContent = text;
    };
  }, [visible, reduceMotion, text]);

  return (
    <span className="circuit-decode">
      <span className="circuit-decode-width">{text}</span>
      <span className="circuit-decode-visual" aria-hidden="true" ref={visual}>{text}</span>
    </span>
  );
}
