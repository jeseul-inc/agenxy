// The marketing site's addresses (PRD v2.1.2 S2 · §4.1), in one place: the router, the pre-rendered
// pages, the sitemap, the noindex headers and the tests all read this list. The language is in the
// address — ko has no prefix (the default, and every address that was out before), `/en/…` and
// `/zh/…` are the others. No Hangul here (web/test/i18n.test.ts); titles are messages/seo.ts.
import { catalogPaths } from './messages/catalog';
import { LOCALES, type Locale } from '../i18n';

export const ORIGIN = 'https://agenxy.app';

export const LOCALE_PREFIX: Record<Locale, string> = { ko: '', en: '/en', 'zh-CN': '/zh' };
/** hreflang names the script, not a country: the zh pages are for any reader of simplified Chinese */
export const HREFLANG: Record<Locale, string> = { ko: 'ko', en: 'en', 'zh-CN': 'zh-Hans' };

/** The manual's chapters, in its order (s1 … s9) — `/docs/<slug>`. */
export const CHAPTER_SLUGS = [
  'getting-started',
  'how-it-works',
  'concepts',
  'install',
  'connections',
  'usage',
  'operations',
  'glossary',
  'troubleshooting',
] as const;
export type ChapterSlug = (typeof CHAPTER_SLUGS)[number];

/** Pages with their own words in messages/seo.ts; the chapters take theirs from the manual. */
export const MAIN_PAGES = ['/', ...catalogPaths, '/developers', '/company', '/changelog', '/privacy', '/terms'] as const;
export type MainPage = (typeof MAIN_PAGES)[number];

/** Every public page, without its language prefix. `/docs` itself is a 301 to the first chapter. */
export const PUBLIC_PATHS: readonly string[] = ['/', ...catalogPaths, '/developers', '/company', ...CHAPTER_SLUGS.map((s) => `/docs/${s}`), '/changelog', '/privacy', '/terms'];

/** Pages anyone can open that must not be in a search result: served, but `noindex`. */
export const PRIVATE_PATHS = ['/login', '/login/help', '/demo'] as const;

/** `/docs/install` + en → `/en/docs/install`; the home pages are `/`, `/en`, `/zh`. */
export function localePath(path: string, locale: Locale): string {
  const prefix = LOCALE_PREFIX[locale];
  return path === '/' ? prefix || '/' : `${prefix}${path}`;
}

/** An address → its language, its router basename and the path without the prefix or a trailing slash. */
export function splitLocale(pathname: string): { locale: Locale; prefix: string; path: string } {
  const locale = LOCALES.find((l) => LOCALE_PREFIX[l] && (pathname === LOCALE_PREFIX[l] || pathname.startsWith(`${LOCALE_PREFIX[l]}/`))) ?? 'ko';
  const prefix = LOCALE_PREFIX[locale];
  return { locale, prefix, path: pathname.slice(prefix.length).replace(/\/+$/, '') || '/' };
}

export const isPrivatePath = (path: string) => (PRIVATE_PATHS as readonly string[]).includes(path);
