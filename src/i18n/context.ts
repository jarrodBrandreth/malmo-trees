import { createContext } from 'react';
import type { Lang, Messages } from './messages.ts';

export type I18n = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Messages; // UI strings in the current language
  // Label for a coded value in the tree data, e.g. treeLabel('category', 'deciduous') → 'Lövträd'.
  // Gives back the code while the labels load, or if there is no label for it.
  treeLabel: (key: string, code: string) => string;
};

// null outside <I18nProvider>, so useT() can say what's wrong.
export const I18nContext = createContext<I18n | null>(null);
