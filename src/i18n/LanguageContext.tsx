import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  toggleLanguage,
  TRANSLATIONS,
  type Language,
  type TranslationDict,
} from './translations';

const STORAGE_KEY = 'ethioexam_lang';

interface LanguageContextValue {
  lang: Language;
  t: TranslationDict;
  setLang: (next: Language) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readInitialLanguage(): Language {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'am' || stored === 'en') {
      return stored;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(readInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage access errors
    }
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => toggleLanguage(prev));
  }, []);

  return (
    <LanguageContext.Provider
      value={{
        lang,
        t: TRANSLATIONS[lang],
        setLang,
        toggleLang,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
