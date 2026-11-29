// Full URL for a file in public/, respecting Vite's `base` (e.g. when deployed under /trees/).
// MapLibre needs full URLs, since its web worker can't resolve relative ones.
// The path is appended as plain text, so templates like {fontstack} stay unencoded.
const base = new URL(import.meta.env.BASE_URL, location.origin).href;

export const publicUrl = (path: string) => base + path.replace(/^\//, '');
