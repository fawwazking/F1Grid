'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

type Locale = 'id' | 'en';
type Language = { locale: Locale; setLocale: (value: Locale) => void; t: (indonesian: string, english: string) => string };
const LanguageContext = createContext<Language | null>(null);
const storageKey = 'f1-grid-language';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, updateLocale] = useState<Locale>('id');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved === 'en' || saved === 'id') {
        updateLocale(saved);
        document.documentElement.lang = saved;
      }
    } catch { /* Language selection still works without storage. */ }
  }, []);

  function setLocale(value: Locale) {
    updateLocale(value);
    document.documentElement.lang = value;
    try { localStorage.setItem(storageKey, value); } catch { /* Storage is optional. */ }
  }

  return <LanguageContext.Provider value={{ locale, setLocale, t: (id, en) => locale === 'en' ? en : id }}>
    {children}
  </LanguageContext.Provider>;
}

export function useLanguage() {
  const language = useContext(LanguageContext);
  if (!language) throw new Error('LanguageProvider is required.');
  return language;
}
