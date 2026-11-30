import { LanguageSelect } from './components/language-select/LanguageSelect.tsx';
import { MapView } from './components/map-view/MapView.tsx';

export function App() {
  return (
    <>
      <MapView />
      <LanguageSelect />
    </>
  );
}
