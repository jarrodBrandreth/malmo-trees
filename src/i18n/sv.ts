// UI strings in Swedish. `satisfies Messages` makes tsc fail on a missing or extra key.

import type { Messages } from './en.ts';

export const sv = {
  app: {
    title: 'Träd i Malmö',
  },
  language: {
    switchTo: 'Byt till svenska',
    en: 'English',
    sv: 'Svenska',
  },
  settings: {
    label: 'Inställningar',
    open: 'Öppna inställningar',
    close: 'Stäng inställningar',
  },
  theme: {
    toDark: 'Byt till mörkt tema',
    toLight: 'Byt till ljust tema',
  },
  trees: {
    count: (n: number) => `${n.toLocaleString('sv')} träd`,
  },
} satisfies Messages;
