// UI strings in English. English is the fallback and the source of the Messages type:
// every other language must have the same keys (see sv.ts).

export const en = {
  app: {
    title: 'Trees in Malmo',
  },
  language: {
    label: 'Language',
    en: 'English',
    sv: 'Svenska',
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
