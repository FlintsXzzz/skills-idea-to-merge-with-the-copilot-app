// Pure helpers for the bookmarks app.
// No browser APIs here: these functions are safe to import at build time and
// in Node tests. All localStorage access lives in the component's <script>.

const BASE62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const STORAGE_KEY = 'mona-bookmarks';
export const COUNTER_KEY = 'mona-bookmarks-counter';
export const SLUG_PREFIX = 'mona-';
export const SEPARATOR = ' :: ';

/** Turn whatever the user typed into a stable, absolute http(s) URL. */
export function normalizeUrl(input) {
  if (typeof input !== 'string') throw new TypeError('URL must be a string');
  let value = input.trim();
  if (!value) throw new Error('URL is empty');
  if (!/^[a-z][a-z\d+.-]*:/i.test(value)) value = `https://${value}`;

  const url = new URL(value);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Only http(s) URLs are supported');
  }
  if (!url.hostname) throw new Error('URL has no host');

  const path = url.pathname === '/' ? '' : url.pathname;
  return `${url.protocol}//${url.host}${path}${url.search}${url.hash}`;
}

/** Encode a non-negative integer in base62. */
export function base62(number) {
  if (!Number.isSafeInteger(number) || number < 0) {
    throw new RangeError('Counter must be a non-negative safe integer');
  }
  if (number === 0) return BASE62[0];
  let value = number;
  let result = '';
  while (value > 0) {
    result = BASE62[value % BASE62.length] + result;
    value = Math.floor(value / BASE62.length);
  }
  return result;
}

/** Locally generated display alias — no shortener service involved. */
export function createSlug(counter) {
  return `${SLUG_PREFIX}${base62(counter)}`;
}

/** Validate untrusted localStorage data and drop anything malformed. */
export function loadBookmarks(raw) {
  if (typeof raw !== 'string' || raw.trim() === '') return [];
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter(
      (item) =>
        item !== null &&
        typeof item === 'object' &&
        typeof item.url === 'string' &&
        typeof item.slug === 'string' &&
        item.url.length > 0 &&
        item.slug.length > 0,
    )
    .map((item) => ({ url: item.url, slug: item.slug }));
}

/** The exact visible representation of a saved bookmark. */
export function formatBookmark(bookmark) {
  return `${bookmark.url}${SEPARATOR}${bookmark.slug}`;
}
