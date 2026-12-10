import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSlug,
  formatBookmark,
  loadBookmarks,
  normalizeUrl,
  STORAGE_KEY,
} from '../src/lib/bookmarks.js';

test('URLs with and without https normalize to the same value', () => {
  assert.equal(normalizeUrl('https://www.example.com'), 'https://www.example.com/');
  assert.equal(normalizeUrl('www.example.com'), 'https://www.example.com/');
});

test('loading empty, corrupted, legacy, or non-array storage recovers safely', () => {
  assert.equal(STORAGE_KEY, 'mona-bookmarks');
  for (const value of [null, '', '{', '{"url":"https://example.com"}', 'null', '"legacy"']) {
    assert.deepEqual(loadBookmarks(value), []);
  }
  assert.deepEqual(loadBookmarks(JSON.stringify([
    { url: 'https://example.com', slug: 'mona-abc123' },
    { url: 'javascript:alert(1)', slug: 'mona-def456' },
    { url: 'https://example.org', slug: 'invalid' },
  ])), [{ url: 'https://example.com/', slug: 'mona-abc123' }]);
});

test('saved bookmarks format with the exact separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com/', slug: 'mona-7fk2ab' }),
    'https://www.example.com/ :: mona-7fk2ab',
  );
});

test('slugs use the mona prefix and six base62 characters', () => {
  assert.equal(createSlug(() => 0), 'mona-000000');
  assert.match(createSlug(() => 0.99), /^mona-[0-9A-Za-z]{6}$/);
});
