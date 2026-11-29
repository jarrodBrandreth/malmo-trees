import { useEffect, useState, type ReactNode } from 'react';
import { loadTreeLocale } from '#src/utils/load-tree-data.ts';
import type { TreeLocale } from '#src/shared/tree-data.ts';
import { I18nContext } from './context.ts';
import { applyLang, initialLang, saveLang } from './lang.ts';
import { messages, type Lang } from './messages.ts';

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  // Stored with its language, so labels from the previous language are never shown.
  const [loaded, setLoaded] = useState<{
    lang: Lang;
    locale: TreeLocale;
  } | null>(null);

  useEffect(() => {
    applyLang(lang);
  }, [lang]);

  useEffect(() => {
    let current = true; // false once the language changes again, so a slow load can't win
    loadTreeLocale(lang).then(
      (locale) => {
        if (current) setLoaded({ lang, locale });
      },
      (error: unknown) => {
        console.error(`Tree labels for "${lang}" failed to load`, error);
      },
    );
    return () => {
      current = false;
    };
  }, [lang]);

  // Saved only when the user picks, so a browser language change still applies until then.
  const setLang = (next: Lang) => {
    saveLang(next);
    setLangState(next);
  };

  const locale = loaded?.lang === lang ? loaded.locale : null;
  // hasOwn skips keys inherited from Object, like 'constructor', which aren't labels.
  const treeLabel = (key: string, code: string) => {
    const labels = locale && Object.hasOwn(locale, key) ? locale[key] : null;
    return labels && Object.hasOwn(labels, code) ? labels[code] : code;
  };

  return (
    <I18nContext value={{ lang, setLang, t: messages[lang], treeLabel }}>
      {children}
    </I18nContext>
  );
}
