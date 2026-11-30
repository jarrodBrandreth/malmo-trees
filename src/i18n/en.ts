// UI strings in English. English is the fallback and the source of the Messages type:
// every other language must have the same keys (see sv.ts).

export const en = {
  app: {
    title: 'Trees in Malmo',
  },
  language: {
    switchTo: 'Switch to English', // written in this file's language: it's read by someone switching to it
    en: 'English',
    sv: 'Svenska',
  },
  settings: {
    label: 'Settings',
    open: 'Open settings',
    close: 'Close settings',
  },
  theme: {
    toDark: 'Switch to dark theme',
    toLight: 'Switch to light theme',
  },
  trees: {
    count: (n: number) =>
      `${n.toLocaleString('en')} ${n === 1 ? 'tree' : 'trees'}`,
  },
};

export type Messages = typeof en;
