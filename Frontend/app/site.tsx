'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { useLanguage } from './language';

const pages = [
  { key: 'home', href: '/', label: 'Beranda', english: 'Home' },
  { key: 'teams', href: '/tim', label: 'Tim F1', english: 'F1 Teams' },
  { key: 'circuits', href: '/sirkuit', label: 'Sirkuit', english: 'Circuits' },
] as const;

type PageKey = (typeof pages)[number]['key'];

function NavLinks({ active, onPreview }: { active: PageKey; onPreview?: (page: PageKey) => void }) {
  const { t } = useLanguage();
  return pages.map(({ key, href, label, english }) => {
    const current = active === key;
    return (
      <Link key={key} href={href} aria-current={current ? 'page' : undefined}
        onPointerEnter={() => onPreview?.(key)} onFocus={() => onPreview?.(key)}>
        <span className="nav-label">{t(label, english)}</span>
      </Link>
    );
  });
}

export function SiteHeader() {
  const { locale, setLocale, t } = useLanguage();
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
      <a className="skip-link" href="#konten">{t('Lewati ke konten', 'Skip to content')}</a>
      <header className="site-header" data-scrolled={scrolled}>
        <div className="wrap header-inner">
          <Link href="/" className="wordmark" aria-label={t('F1 Grid · Beranda', 'F1 Grid · Home')}>
            <img src="/assets/f1-official.svg" alt="" width={164} height={42} />
            <span>Grid</span>
          </Link>
          <MotionConfig reducedMotion="user">
            <nav className="desktop-nav" aria-label={t('Navigasi utama', 'Main navigation')} onPointerLeave={() => setPreviewed(null)}
              onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPreviewed(null); }}>
              <motion.span aria-hidden="true" className="nav-indicator" initial={false}
                animate={{ x: `${indicator * 100}%` }} transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
              <NavLinks active={active} onPreview={setPreviewed} />
            </nav>
          </MotionConfig>
          <div className="header-right">
            <div className="language-switch" role="group" aria-label={t('Pilih bahasa', 'Choose language')}>
              <button type="button" aria-label="English" aria-pressed={locale === 'en'} onClick={() => setLocale('en')}>ENG</button>
              <span aria-hidden="true">/</span>
              <button type="button" aria-label="Bahasa Indonesia" aria-pressed={locale === 'id'} onClick={() => setLocale('id')}>IND</button>
            </div>
            <details className="mobile-nav" key={pathname}>
              <summary aria-label={t('Menu navigasi', 'Navigation menu')}><span aria-hidden="true" /></summary>
              <nav aria-label={t('Navigasi ponsel', 'Mobile navigation')}><NavLinks active={active} /></nav>
            </details>
          </div>
        </div>
      </header>
    </>
  );
}

export function SiteFooter() {
  const { t } = useLanguage();
  return (
    <footer className="wrap site-footer">
      <Link href="/" className="wordmark" aria-label={t('F1 Grid · Beranda', 'F1 Grid · Home')}>
        <img src="/assets/f1-official.svg" alt="" width={164} height={42} />
        <span>Grid</span>
      </Link>
    </footer>
  );
}
