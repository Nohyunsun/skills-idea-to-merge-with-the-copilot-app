import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createBookmarkSlug,
  formatBookmark,
  normalizeUrl,
  parseBookmarks,
} from './bookmarks.ts';

test('normalizes website URLs with or without https:// to the same URL', () => {
  assert.equal(normalizeUrl(' www.example.com/notes '), 'https://www.example.com/notes');
  assert.equal(normalizeUrl('https://www.example.com/notes'), 'https://www.example.com/notes');
  assert.equal(normalizeUrl(''), null);
  assert.equal(normalizeUrl('javascript:alert(1)'), null);
});

test('recovers empty, corrupted, legacy, and non-array storage as an empty list', () => {
  const invalidStorage = [
    null,
    '',
    '   ',
    '{not valid json',
    JSON.stringify({ version: 1, items: [] }),
    JSON.stringify(['https://legacy.example']),
    JSON.stringify('legacy bookmark data'),
    'null',
  ];

  for (const serialized of invalidStorage) {
    assert.doesNotThrow(() => parseBookmarks(serialized));
    assert.deepEqual(parseBookmarks(serialized), []);
  }
});

test('validates saved entries and skips malformed or duplicate slugs', () => {
  const bookmarks = parseBookmarks(JSON.stringify([
    { url: 'www.example.com', slug: 'mona-0001' },
    { url: 'not a URL', slug: 'mona-0002' },
    { url: 'https://second.example', slug: 'invalid' },
    { url: 'https://duplicate.example', slug: 'mona-0001' },
    { url: 'https://second.example', slug: 'mona-0003' },
  ]));

  assert.deepEqual(bookmarks, [
    { url: 'https://www.example.com/', slug: 'mona-0001' },
    { url: 'https://second.example/', slug: 'mona-0003' },
  ]);
});

test('formats a bookmark with the exact URL :: slug separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com/', slug: 'mona-7fk2' }),
    'https://www.example.com/ :: mona-7fk2',
  );
});

test('creates unique base62 slugs with the mona- prefix', () => {
  const values = [0, 0, 1];
  let index = 0;
  const nextValue = () => values[index++] ?? 1;

  assert.equal(createBookmarkSlug([], nextValue), 'mona-0000');
  assert.equal(createBookmarkSlug(['mona-0000'], nextValue), 'mona-0001');
  assert.match(createBookmarkSlug([], () => 0), /^mona-[A-Za-z0-9]{4}$/);
});
