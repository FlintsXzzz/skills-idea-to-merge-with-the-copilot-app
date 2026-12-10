import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SEPARATOR,
  createSlug,
  formatBookmark,
  loadBookmarks,
  normalizeUrl,
} from '../src/lib/bookmarks.js';

test('URL normalisation: with and without https:// save the same value', () => {
  assert.equal(normalizeUrl('www.example.com'), 'https://www.example.com');
  assert.equal(normalizeUrl('https://www.example.com'), 'https://www.example.com');
  assert.equal(normalizeUrl('  www.example.com  '), normalizeUrl('https://www.example.com'));
  assert.equal(normalizeUrl('example.com/path?q=1'), 'https://example.com/path?q=1');
  assert.throws(() => normalizeUrl('javascript:alert(1)'));
});

test('storage recovery: empty, corrupted, legacy and non-array values never throw', () => {
  assert.deepEqual(loadBookmarks(null), []);
  assert.deepEqual(loadBookmarks(''), []);
  assert.deepEqual(loadBookmarks('{not json'), []);
  assert.deepEqual(loadBookmarks('{"url":"https://a.com","slug":"mona-1"}'), []);
  assert.deepEqual(loadBookmarks('["legacy-string"]'), []);
  assert.deepEqual(loadBookmarks('[{"url":"https://a.com","short":"mona-1"}]'), []);
  assert.deepEqual(loadBookmarks('42'), []);
  assert.deepEqual(
    loadBookmarks('[{"url":"https://a.com","slug":"mona-1"},null,{"url":3,"slug":"x"}]'),
    [{ url: 'https://a.com', slug: 'mona-1' }],
  );
});

test('a saved bookmark formats with the exact " :: " separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    `https://www.example.com${SEPARATOR}mona-7fk2`,
  );
  assert.equal(formatBookmark({ url: 'u', slug: 's' }), 'u :: s');
});

test('slugs are locally generated with the mona- prefix', () => {
  assert.match(createSlug(1), /^mona-[0-9a-zA-Z]+$/);
  assert.notEqual(createSlug(1), createSlug(2));
});
