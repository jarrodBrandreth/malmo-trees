import { CaretIcon, GlobeIcon } from '#src/components/ui-icons/index.ts';
import { messages, type Lang } from '#src/i18n/messages.ts';
import { useT } from '#src/i18n/useT.ts';
import styles from './language-select.module.css';

const langs = Object.keys(messages) as Lang[];

// A styled native <select>: the browser gives us keyboard, screen reader and mobile picker support.
export function LanguageSelect() {
  const { lang, setLang, t } = useT();

  return (
    <div className={styles.wrapper}>
      <label htmlFor="language-select" className={styles.visuallyHidden}>
        {t.language.label}
      </label>
      <GlobeIcon className={styles.globe} />
      <select
        id="language-select"
        className={styles.select}
        value={lang}
        // Every option's value comes from `langs`, so the cast is safe.
        onChange={(event) => setLang(event.target.value as Lang)}
      >
        {langs.map((option) => (
          // Each name is written in its own language, so screen readers should read it that way.
          <option key={option} value={option} lang={option}>
            {t.language[option]}
          </option>
        ))}
      </select>
      <CaretIcon className={styles.caret} />
    </div>
  );
}
