import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import '@fontsource/poppins/latin-700-italic.css';
import './globals.css';
import { SiteFooter, SiteHeader } from './site';
import { LanguageProvider } from './language';

export const metadata: Metadata = {
  title: { default: 'F1 Grid', template: '%s · F1 Grid' },
  description: 'Jelajahi tim, sirkuit, dan momen yang membentuk Formula 1.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="id"><body><LanguageProvider><SiteHeader />{children}<SiteFooter /></LanguageProvider></body></html>;
}
