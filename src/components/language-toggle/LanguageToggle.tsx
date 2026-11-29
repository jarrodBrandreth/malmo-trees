import { messages, type Lang } from '#src/i18n/messages.ts';
import { useT } from '#src/i18n/useT.ts';
import styles from './language-toggle.module.css';

const langs = Object.keys(messages) as Lang[];

export function LanguageToggle() {
  const { lang, setLang, t } = useT();

  return (
    <div role="group" aria-label={t.language.label} className={styles.toggle}>
      {langs.map((option) => (
        <button
          key={option}
          type="button"
          // Each name is written in its own language, so screen readers should read it that way.
          lang={option}
          aria-pressed={option === lang}
          className={styles.option}
          onClick={() => setLang(option)}
        >
          {t.language[option]}
        </button>
      ))}
    </div>
  );
}
