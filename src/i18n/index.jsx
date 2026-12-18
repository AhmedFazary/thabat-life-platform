import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {LANGUAGES, STRINGS, formatText} from './strings.js';

const KEY = 'masar:lang';
const DEFAULT_LANG = 'ar';
const meta = (id) => LANGUAGES.find((item) => item.id === id) || LANGUAGES[0];

export const readStoredLanguage = () => {
  try {
    const stored = localStorage.getItem(KEY);
    return LANGUAGES.some((item) => item.id === stored) ? stored : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
};

export function translate(lang, key, values) {
  const table = STRINGS[lang] || STRINGS[DEFAULT_LANG];
  const template = table[key] ?? STRINGS[DEFAULT_LANG][key];
  // A missing key shows its own name instead of an empty box, so it gets caught in review.
  return formatText(template === undefined ? key : template, values);
}

// Stored habit times are free text in the user's own data (often Arabic words or "05:30 ص").
// Display-only: known Arabic words and the ص/م suffix are shown in English; the stored value is never changed.
const TIME_WORDS_EN = { 'صباحاً': 'Morning', 'صباحا': 'Morning', 'مساءً': 'Evening', 'مساء': 'Evening', 'ظهراً': 'Noon', 'ظهرا': 'Noon', 'عصراً': 'Afternoon', 'عصرا': 'Afternoon', 'ليلاً': 'Night', 'ليلا': 'Night', 'فجراً': 'Dawn', 'فجرا': 'Dawn', 'طوال اليوم': 'All day', 'أي وقت': 'Any time' };
export function displayTime(value, lang) {
  const text = String(value || '').trim();
  if (!text || lang !== 'en') return text;
  if (TIME_WORDS_EN[text]) return TIME_WORDS_EN[text];
  return text.replace(/\s*ص$/, ' AM').replace(/\s*م$/, ' PM');
}

const LanguageContext = createContext(null);

export function LanguageProvider({children, initialLanguage}) {
  const [lang, setLang] = useState(() => initialLanguage || readStoredLanguage());
  const info = meta(lang);
  useEffect(() => {
    try { localStorage.setItem(KEY, lang); } catch { /* private mode: the session still works */ }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.documentElement.dir = info.dir;
      document.title = translate(lang, 'app.docTitle');
      document.querySelector('link[rel="icon"][type="image/svg+xml"]')?.setAttribute('href', lang === 'en' ? '/favicon-en.svg' : '/favicon.svg');
      document.querySelector('meta[name="description"]')?.setAttribute('content', translate(lang, 'app.docDescription'));
    }
  }, [lang, info.dir]);
  const setLanguage = useCallback((next) => setLang(LANGUAGES.some((item) => item.id === next) ? next : DEFAULT_LANG), []);
  const toggle = useCallback(() => setLang((current) => (current === 'ar' ? 'en' : 'ar')), []);
  const t = useCallback((key, values) => translate(lang, key, values), [lang]);
  const value = useMemo(() => ({lang, dir: info.dir, locale: info.locale, t, setLanguage, toggle}), [lang, info.dir, info.locale, t, setLanguage, toggle]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage needs LanguageProvider');
  return value;
}
