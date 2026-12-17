'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';

const pages = [
  { key: 'home', href: '/', label: 'Beranda' },
  { key: 'teams', href: '/tim', label: 'Tim F1' },
  { key: 'circuits', href: '/sirkuit', label: 'Sirkuit' },
] as const;

type PageKey = (typeof pages)[number]['key'];

function NavLinks({ active, onPreview }: { active: PageKey; onPreview?: (page: PageKey) => void }) {
  return pages.map(({ key, href, label }) => {
    const current = active === key;
    return (
      <Link key={key} href={href} aria-current={current ? 'page' : undefined}
        onPointerEnter={() => onPreview?.(key)} onFocus={() => onPreview?.(key)}>
        <span className="nav-label">{label}</span>
      </Link>
    );
  });
}

export function SiteHeader() {
  const pathname = usePathname();
  const active = pathname.startsWith('/sirkuit') ? 'circuits' : pathname.startsWith('/tim') ? 'teams' : 'home';
  const [scrolled, setScrolled] = useState(false);
  const [previewed, setPreviewed] = useState<PageKey | null>(null);
  const indicator = pages.findIndex(page => page.key === (previewed ?? active));
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [pathname]);
  return (
    <>
      <a className="skip-link" href="#konten">Lewati ke konten</a>
      <header className="site-header" data-scrolled={scrolled}>
        <div className="wrap header-inner">
          <Link href="/" className="wordmark" aria-label="F1 Grid · Beranda">
            <img src="/assets/f1-official.svg" alt="" width={164} height={42} />
            <span>Grid</span>
          </Link>
          <MotionConfig reducedMotion="user">
            <nav className="desktop-nav" aria-label="Navigasi utama" onPointerLeave={() => setPreviewed(null)}
              onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPreviewed(null); }}>
              <motion.span aria-hidden="true" className="nav-indicator" initial={false}
                animate={{ x: `${indicator * 100}%` }} transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
              <NavLinks active={active} onPreview={setPreviewed} />
            </nav>
          </MotionConfig>
          <div className="header-right">
            <details className="mobile-nav" key={pathname}>
              <summary aria-label="Menu navigasi"><span aria-hidden="true" /></summary>
              <nav aria-label="Navigasi ponsel"><NavLinks active={active} /></nav>
            </details>
          </div>
        </div>
      </header>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="wrap site-footer">
      <Link href="/" className="wordmark" aria-label="F1 Grid · Beranda">
        <img src="/assets/f1-official.svg" alt="" width={164} height={42} />
        <span>Grid</span>
      </Link>
    </footer>
  );
}
