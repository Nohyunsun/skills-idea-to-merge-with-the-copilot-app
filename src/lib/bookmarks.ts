const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const SLUG_PREFIX = 'mona-';
const SLUG_LENGTH = 4;
const SLUG_SPACE = BASE62.length ** SLUG_LENGTH;
const RANDOM_VALUE_SPACE = 0x1_0000_0000;
const RANDOM_VALUE_LIMIT = Math.floor(RANDOM_VALUE_SPACE / SLUG_SPACE) * SLUG_SPACE;
const SLUG_PATTERN = /^mona-[A-Za-z0-9]{4}$/;

export type Bookmark = {
  url: string;
  slug: string;
};

export function normalizeUrl(input: string): string | null {
  const value = input.trim();
  if (!value) return null;

  const hasHttpScheme = /^https?:\/\//i.test(value);
  const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(value);
  const hasPort = /^[^/?#]+:\d+(?:[/?#]|$)/.test(value);
  const candidate = hasHttpScheme || (hasScheme && !hasPort)
    ? value
    : `https://${value.replace(/^\/\//, '')}`;

  try {
    const url = new URL(candidate);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (!url.hostname) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function parseBookmarks(serialized: string | null): Bookmark[] {
  if (serialized === null || serialized.trim() === '') return [];

  let decoded: unknown;
  try {
    decoded = JSON.parse(serialized);
  } catch (error) {
    if (error instanceof SyntaxError) return [];
    throw error;
  }
  if (!Array.isArray(decoded)) return [];

  const bookmarks: Bookmark[] = [];
  const seenSlugs = new Set<string>();

  for (const value of decoded) {
    if (
      typeof value !== 'object'
      || value === null
      || Array.isArray(value)
      || !('url' in value)
      || !('slug' in value)
      || typeof value.url !== 'string'
      || typeof value.slug !== 'string'
      || !SLUG_PATTERN.test(value.slug)
      || seenSlugs.has(value.slug)
    ) {
      continue;
    }

    const url = normalizeUrl(value.url);
    if (!url) continue;

    seenSlugs.add(value.slug);
    bookmarks.push({ url, slug: value.slug });
  }

  return bookmarks;
}

export function formatBookmark(bookmark: Bookmark): string {
  return `${bookmark.url} :: ${bookmark.slug}`;
}

export function createBookmarkSlug(
  existingSlugs: Iterable<string>,
  randomUint32: () => number = () => globalThis.crypto.getRandomValues(new Uint32Array(1))[0]!,
): string {
  const usedSlugs = new Set(existingSlugs);

  while (true) {
    const randomValue = randomUint32() >>> 0;
    if (randomValue >= RANDOM_VALUE_LIMIT) continue;

    let remaining = randomValue % SLUG_SPACE;
    let suffix = '';
    for (let index = 0; index < SLUG_LENGTH; index += 1) {
      suffix = BASE62[remaining % BASE62.length]! + suffix;
      remaining = Math.floor(remaining / BASE62.length);
    }

    const slug = `${SLUG_PREFIX}${suffix}`;
    if (!usedSlugs.has(slug)) return slug;
  }
}
