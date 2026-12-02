import styles from './load-error.module.css';

type LoadErrorProps = {
  message: string;
  retryLabel: string;
  onRetry: () => void;
  className?: string;
};

// Says something failed to load, with a button to try again.
export function LoadError({
  message,
  retryLabel,
  onRetry,
  className,
}: LoadErrorProps) {
  return (
    <p className={className}>
      {message}{' '}
      <button type="button" className={styles.retry} onClick={onRetry}>
        {retryLabel}
      </button>
    </p>
  );
}
