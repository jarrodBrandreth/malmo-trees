import { useEffect, useEffectEvent } from 'react';
import { IconButton } from '#src/components/icon-button/IconButton.tsx';
import { CloseIcon } from '#src/components/ui-icons/index.ts';
import { useT } from '#src/i18n/useT.ts';
import styles from './notice.module.css';

const AUTO_CLOSE_MS = 5000;

type NoticeProps = {
  // The text to show, or null for none.
  message: string | null;
  // Changes each time a message is shown, so the same text shown again restarts the timer.
  id: number;
  onClose: () => void;
};

// A short message over the map. Closes by itself after 5 seconds, or with its close button.
export function Notice({ message, id, onClose }: NoticeProps) {
  const { t } = useT();
  const close = useEffectEvent(onClose);

  useEffect(() => {
    if (message == null) return;
    const timer = setTimeout(close, AUTO_CLOSE_MS);
    return () => clearTimeout(timer);
  }, [message, id]);

  // The live region stays in the page, so screen readers read the message when it appears.
  return (
    <div role="status" className={styles.region}>
      {message != null && (
        <div className={styles.notice}>
          <p>{message}</p>
          <IconButton aria-label={t.notice.close} onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </div>
      )}
    </div>
  );
}
