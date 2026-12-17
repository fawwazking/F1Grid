'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'motion/react';

export function CountUp({ value, from = 0, delay = 0 }: { value: number; from?: number; delay?: number }) {
  const marker = useRef<HTMLSpanElement>(null);
  const visible = useInView(marker, { once: true, amount: 0.6 });
  const reduceMotion = useReducedMotion();
  const [count, setCount] = useState(() => Math.min(from, value));

  useEffect(() => {
    if (reduceMotion || value <= from) {
      setCount(value);
      return;
    }
    if (!visible) return;
    const animation = animate(from, value, {
      delay, duration: 1.05, ease: 'easeOut', onUpdate: current => setCount(Math.floor(current)),
    });
    return () => animation.stop();
  }, [visible, reduceMotion, from, value, delay]);

  return (
    <span ref={marker} className="count-up">
      <span aria-hidden="true">{count}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}
