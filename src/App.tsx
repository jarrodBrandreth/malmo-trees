import { LanguageToggle } from './components/language-toggle/LanguageToggle.tsx';
import { MapView } from './components/map-view/MapView.tsx';

export function App() {
  return (
    <>
      <MapView />
      <LanguageToggle />
    </>
  );
}
