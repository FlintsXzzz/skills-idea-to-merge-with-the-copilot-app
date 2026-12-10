export const STORAGE_KEY = 'mona-bookmarks';

const BASE62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function normalizeUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;

  const trimmed = value.trim();
  const input = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(input);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.href;
  } catch {
    return null;
  }
}

export function createSlug(random = Math.random) {
  let suffix = '';
  for (let index = 0; index < 6; index += 1) {
    suffix += BASE62[Math.floor(random() * BASE62.length)];
  }
  return `mona-${suffix}`;
}

export function loadBookmarks(rawValue) {
  if (typeof rawValue !== 'string' || !rawValue.trim()) return [];

  try {
    const value = JSON.parse(rawValue);
    if (!Array.isArray(value)) return [];

    const seenSlugs = new Set();
    return value.flatMap((bookmark) => {
      if (!bookmark || typeof bookmark !== 'object' || Array.isArray(bookmark)) return [];
      const url = normalizeUrl(bookmark.url);
      if (
        !url
        || typeof bookmark.slug !== 'string'
        || !/^mona-[0-9A-Za-z]{6}$/.test(bookmark.slug)
        || seenSlugs.has(bookmark.slug)
      ) return [];

      seenSlugs.add(bookmark.slug);
      return [{ url, slug: bookmark.slug }];
    });
  } catch {
    return [];
  }
}

export function formatBookmark({ url, slug }) {
  return `${url} :: ${slug}`;
}
