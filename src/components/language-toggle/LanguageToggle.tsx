import { IconButton } from '#src/components/icon-button/IconButton.tsx';
import { GlobeIcon } from '#src/components/ui-icons/index.ts';
import { messages, type Lang } from '#src/i18n/messages.ts';
import { useT } from '#src/i18n/useT.ts';
import styles from './language-toggle.module.css';

const langs = Object.keys(messages) as Lang[];

// Shows the language you switch to, like the theme toggle. Made for two languages:
// with more, it steps through them in order, and a pop-out list would serve better.
export function LanguageToggle() {
  const { lang, setLang } = useT();
  const next = langs[(langs.indexOf(lang) + 1) % langs.length];
  const nextT = messages[next];

  return (
    <IconButton
      // Label and tooltip are in the language you switch to, so a speaker of it can read them.
      lang={next}
      aria-label={nextT.language.switchTo}
      title={nextT.language[next]}
      onClick={() => setLang(next)}
    >
      <span className={styles.content}>
        <GlobeIcon className={styles.globe} />
        <span className={styles.code}>{next}</span>
      </span>
    </IconButton>
  );
}
