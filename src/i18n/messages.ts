// All UI languages. Add a language here and in its own file.

import { en, type Messages } from './en.ts';
import { sv } from './sv.ts';

export const messages = { en, sv } satisfies Record<string, Messages>;

export type Lang = keyof typeof messages;

export const fallbackLang: Lang = 'en';

export type { Messages };
