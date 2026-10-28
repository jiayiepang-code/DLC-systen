import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations, LanguageCode, TranslationDictionary } from './translations';

interface I18nContextType {
  lang: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationDictionary;
  lText: (enText: string, zhText?: string) => string;
}

/**
 * Resolves bilingual or tagged strings cleanly based on active language:
 * - When lang === 'zh-CN': returns clean Chinese (e.g. "学生姓名", "新生快速报名")
 * - When lang === 'en' / 'ms': removes Chinese in brackets and standalone Chinese, leaving clean English / Malay.
 */
export const resolveLanguageText = (enText: string, zhText?: string, currentLang: LanguageCode = 'en'): string => {
  if (!enText) return '';
  if (currentLang === 'zh-CN') {
    if (zhText) return zhText;
    const numberedMatch = enText.match(/^(\d+\.\s*)?[^(]+\(([\u4e00-\u9fa5\s\w]+)\)/);
    if (numberedMatch) {
      return `${numberedMatch[1] || ''}${numberedMatch[2].trim()}`;
    }
    const match = enText.match(/\(([\u4e00-\u9fa5\s\w]+)\)/);
    if (match) return match[1].trim();
    return enText;
  }
  // English / Malay: strip any bracketed Chinese (e.g. "(学生资料)", "(新生快速报名)", "(林校长)")
  return enText
    .replace(/\s*\([^)]*[\u4e00-\u9fa5]+[^)]*\)/g, '')
    .replace(/[\u4e00-\u9fa5]+/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
};

const STORAGE_KEY = 'dlc_preferred_language';

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as LanguageCode;
      if (saved && (saved === 'en' || saved === 'zh-CN' || saved === 'ms')) {
        return saved;
      }
    } catch {
      // fallback
    }
    return 'en';
  });

  const setLanguage = (newLang: LanguageCode) => {
    setLangState(newLang);
    try {
      localStorage.setItem(STORAGE_KEY, newLang);
      document.documentElement.lang = newLang;
    } catch (err) {
      console.error('Failed to persist language in localStorage', err);
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = {
    lang,
    setLanguage,
    t: translations[lang] || translations.en,
    lText: (enText: string, zhText?: string) => resolveLanguageText(enText, zhText, lang),
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};
