// Picks the UI language, saves the user's choice and sets <html lang>.

import { fallbackLang, messages, type Lang } from './messages.ts';

const storageKey = 'lang';

const isLang = (value: unknown): value is Lang =>
  typeof value === 'string' && Object.hasOwn(messages, value);

// The user's saved choice. Storage can be blocked (private mode, settings), so errors count as no choice.
function savedLang(): Lang | null {
  try {
    const value = localStorage.getItem(storageKey);
    return isLang(value) ? value : null;
  } catch {
    return null;
  }
}

// The first browser language we have, matched on its base: 'sv-SE' → 'sv'.
function browserLang(): Lang | null {
  for (const tag of navigator.languages ?? [navigator.language]) {
    const base = tag.toLowerCase().split('-')[0];
    if (isLang(base)) return base;
  }
  return null;
}

export function initialLang(): Lang {
  return savedLang() ?? browserLang() ?? fallbackLang;
}

export function saveLang(lang: Lang) {
  try {
    localStorage.setItem(storageKey, lang);
  } catch {
    // Not saved: the next visit picks the language from the browser again.
  }
}

// Tells the browser, screen readers and search engines which language the page is in.
export function applyLang(lang: Lang) {
  document.documentElement.lang = lang;
}
