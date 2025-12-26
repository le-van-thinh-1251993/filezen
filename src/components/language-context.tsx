"use client";

import { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';

export type Language =
  | 'en'
  | 'vi'
  | 'es'
  | 'fr'
  | 'de'
  | 'it'
  | 'pt'
  | 'ja'
  | 'zh'
  | 'ru'
  | 'ko'
  | 'ar'
  | 'id'
  | 'ms'
  | 'pl'
  | 'sv'
  | 'th'
  | 'tr'
  | 'uk';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: { [key: string]: string };
}

// Import locale JSONs (fallback logic will merge with English)
import en from '@/locales/en.json';
import vi from '@/locales/vi.json';
import es from '@/locales/es.json';
import fr from '@/locales/fr.json';
import de from '@/locales/de.json';
import it from '@/locales/it.json';
import pt from '@/locales/pt.json';
import ja from '@/locales/ja.json';
import zh from '@/locales/zh.json';
import ru from '@/locales/ru.json';
import ko from '@/locales/ko.json';
import ar from '@/locales/ar.json';
import id from '@/locales/id.json';
import ms from '@/locales/ms.json';
import pl from '@/locales/pl.json';
import sv from '@/locales/sv.json';
import th from '@/locales/th.json';
import tr from '@/locales/tr.json';
import uk from '@/locales/uk.json';

const translations: Record<string, Record<string, string>> = {
  en,
  vi,
  es,
  fr,
  de,
  it,
  pt,
  ja,
  zh,
  ru,
  ko,
  ar,
  id,
  ms,
  pl,
  sv,
  th,
  tr,
  uk,
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children, initialLanguage }: { children: ReactNode; initialLanguage?: Language }) {
  const [language, setLanguage] = useState<Language>(() => {
    // Use initialLanguage passed from server (if available) to avoid flash.
    // If not provided, default to 'en'.
    return (initialLanguage as Language) || 'en';
  });

  // On mount: read saved language from localStorage once (client-only)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('language');
      if (saved && translations && typeof translations === 'object' && Object.keys(translations).includes(saved)) {
        setLanguage(saved as Language);
      }
    } catch {
      // ignore
    }
  }, []);

  // Persist any further language changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('language', language);
    } catch {
      // ignore
    }
    try {
      // Mirror selection to cookie so server can hydrate with the same language (1 year)
      document.cookie = `language=${language}; path=/; max-age=${60 * 60 * 24 * 365}`;
    } catch {
      // ignore
    }
    // TODO: If you have an authenticated user, send this preference to the server here.
  }, [language]);

  // Merge selected translations with English as fallback
  const t = useMemo(() => {
    const merged = { ...(translations['en'] || {}), ...(translations[language] || {}) } as { [key: string]: string };
    if (merged.copyright && merged.copyright.includes('${year}')) {
      merged.copyright = merged.copyright.replace('${year}', String(new Date().getFullYear()));
    }
    return merged;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}