/**
 * Turns a scientific name into a key for matching, ignoring accents,
 * quotes, periods, brackets and spacing.
 * "Ùlmus 'Columella" and "Ulmus 'Columella'" both become "ulmus columella".
 */
export function toMatchKey(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{M}/gu, '') // accents: Ù → U
    .replace(/×/g, 'x') // hybrid sign
    .replace(/['"‘’“”´`.()]/g, ' ') // quotes, periods, brackets
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export const toNumber = (v: unknown) =>
  v == null || v === '' ? null : Number(v);

// "20261027" → "2026-10-27"
export const toIsoDate = (v: unknown) =>
  typeof v === 'string' && /^\d{8}$/.test(v)
    ? `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}`
    : null;
