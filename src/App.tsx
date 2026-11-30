import { LanguageSelect } from './components/language-select/LanguageSelect.tsx';
import { MapView } from './components/map-view/MapView.tsx';
import { ThemeToggle } from './components/theme-toggle/ThemeToggle.tsx';
import styles from './app.module.css';

export function App() {
  return (
    <>
      <MapView />
      <div className={styles.controls}>
        <ThemeToggle />
        <LanguageSelect />
      </div>
    </>
  );
}
