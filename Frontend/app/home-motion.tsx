'use client';

import { useRef, type CSSProperties } from 'react';
import { LazyMotion, MotionConfig, domAnimation, useInView } from 'motion/react';
import * as m from 'motion/react-m';

type Photo = { id: string; src: string; full: string; alt: string; width: number; height: number };
const curve = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <MotionConfig reducedMotion="user">
        <LazyMotion features={domAnimation}>
          <div className="hero-visual" aria-hidden="true">
            <m.img src="/assets/moments/moment-16.webp" alt="" fetchPriority="high"
              width={1600} height={1067} initial={{ opacity: 0.72, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.8, ease: curve }} />
          </div>
          <div className="wrap hero-copy">
            <m.h1 id="hero-title" initial={{ opacity: 0.42, y: 18 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: curve }}>
              Di batas<br />kecepatan.
            </m.h1>
            <m.p initial={{ opacity: 0.42, y: 14 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.13, duration: 0.6, ease: curve }}>
              Formula 1 dari balik pintu garasi, di sepanjang sirkuit, dan di detik yang mengubah balapan.
            </m.p>
          </div>
        </LazyMotion>
      </MotionConfig>
    </section>
  );
}

function PhotoSet({ photos, duplicate = false }: { photos: Photo[]; duplicate?: boolean }) {
  return (
    <div className={'moment-set' + (duplicate ? ' moment-clone' : '')} aria-hidden={duplicate || undefined}>
      {photos.map(photo => (
        <a key={photo.id} className="moment-photo" href={'/assets/moments/' + photo.full}
          target="_blank" rel="noreferrer" tabIndex={duplicate ? -1 : undefined}
          style={{ '--photo-ratio': photo.width / photo.height } as CSSProperties}
          aria-label={duplicate ? undefined : photo.alt + ' · buka foto'}>
          <img src={'/assets/moments/' + photo.src} alt={duplicate ? '' : photo.alt}
            width={photo.width} height={photo.height} loading="lazy" decoding="async" draggable={false} />
        </a>
      ))}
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
