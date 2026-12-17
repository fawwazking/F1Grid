'use client';

import type { ReactNode } from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import * as m from 'motion/react-m';

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <m.div className={className ? 'reveal ' + className : 'reveal'}
          initial={{ opacity: 0.63, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }} transition={{ delay, duration: 0.47, ease: [0.22, 1, 0.36, 1] }}>
          {children}
        </m.div>
      </LazyMotion>
    </MotionConfig>
  );
}
