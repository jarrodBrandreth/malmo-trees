import { use } from 'react';
import { I18nContext, type I18n } from './context.ts';

// The current language, a way to change it, and its UI strings: `const { t } = useT(); t.settings.label`
export function useT(): I18n {
  const i18n = use(I18nContext);
  if (!i18n) throw new Error('useT() must be used inside <I18nProvider>');
  return i18n;
}
