'use client';

import { useRef, type CSSProperties } from 'react';
import { LazyMotion, MotionConfig, domAnimation, useInView } from 'motion/react';
import * as m from 'motion/react-m';
import { useLanguage } from './language';
import { englishMomentAlt } from './english-content';

type Photo = { id: string; src: string; full: string; alt: string; width: number; height: number };
const curve = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const { t } = useLanguage();
  return (
    <section className="hero" aria-labelledby="hero-title">
      <MotionConfig reducedMotion="user">
        <LazyMotion features={domAnimation}>
          <div className="hero-visual" aria-hidden="true">
            <m.img src="/assets/moments/moment-02.webp" alt="" fetchPriority="high"
              width={1600} height={900} initial={{ opacity: 0.65, scale: 1.075 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 2.8, ease: curve }} />
          </div>
          <div className="wrap hero-copy">
            <h1 id="hero-title"><m.span initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.15, ease: curve }}>{t('Melampaui batas.', 'Beyond the limit.')}</m.span></h1>
            <m.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22, duration: 1.0, ease: curve }}>
              {t('Jelajahi tim, sirkuit, dan momen yang membentuk sejarah Formula 1.', 'Explore the teams, circuits and moments that shaped Formula 1 history.')}
            </m.p>
          </div>
        </LazyMotion>
      </MotionConfig>
    </section>
  );
}

function PhotoSet({ photos, duplicate = false }: { photos: Photo[]; duplicate?: boolean }) {
  const { t } = useLanguage();
  return (
    <div className={'moment-set' + (duplicate ? ' moment-clone' : '')} aria-hidden={duplicate || undefined}>
      {photos.map(photo => { const alt = t(photo.alt, englishMomentAlt[photo.id] ?? photo.alt); return (
        <a key={photo.id} className="moment-photo" href={'/assets/moments/' + photo.full}
          target="_blank" rel="noreferrer" tabIndex={duplicate ? -1 : undefined}
          style={{ '--photo-ratio': photo.width / photo.height } as CSSProperties}
          aria-label={duplicate ? undefined : alt + t(' · buka foto', ' · open photo')}>
          <img src={'/assets/moments/' + photo.src} alt={duplicate ? '' : alt}
            width={photo.width} height={photo.height} loading="lazy" decoding="async" draggable={false} />
        </a>
      ); })}
    </div>
  );
}

export function BestMoments({ rows }: { rows: Photo[][] }) {
  const gallery = useRef<HTMLElement>(null);
  const isVisible = useInView(gallery, { margin: '0px 0px -10% 0px' });
  return (
    <section className="moments" ref={gallery} data-visible={isVisible} aria-labelledby="moments-title">
      <MotionConfig reducedMotion="user">
        <LazyMotion features={domAnimation}>
          <m.h2 id="moments-title" className="text-center" initial={{ opacity: 0.45, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.45 }}
            transition={{ duration: 0.55, ease: curve }}>
            Best Moments
          </m.h2>
        </LazyMotion>
      </MotionConfig>
      <div className="moment-lanes">
        {rows.map((photos, index) => {
          function duration(height: number) {
            const width = photos.reduce((sum, photo) => sum + height * photo.width / photo.height + 14, 0);
            return width / 40 + 's';
          }
          return (
            <div className="moment-lane" key={photos[0].id} data-direction={index === 1 ? 'right' : 'left'}
              style={{ '--duration': duration(176), '--duration-mobile': duration(132) } as CSSProperties}>
              <div className="moment-track">
                <PhotoSet photos={photos} />
                <PhotoSet photos={photos} duplicate />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
