// The site's machine-readable files (PRD v2.1.2 §3.1 ② ③ ⑤): robots.txt, sitemap.xml, llms.txt,
// llms-full.txt and Cloudflare's `_headers`. Text in, text out — scripts/prerender.mjs writes them.
import { LOCALES } from '../../i18n';
import { FAQ } from '../messages/faq';
import { catalog, catalogPaths } from '../messages/catalog';
import { PAGE_WORDS } from '../messages/seo';
import { SITE } from '../messages/site';
import { CHAPTER_SLUGS, HREFLANG, localePath, ORIGIN, PRIVATE_PATHS, PUBLIC_PATHS } from '../routes';
import { absolute } from './head';

/**
 * PRD v2.1.2 S3: may crawlers that collect training data read the site? `false` = option ⓐ, search
 * and answer crawlers only (the owner's decision, 2026-12-24); `true` = ⓑ. What a model has already
 * learned stays learned. Cloudflare's own AI Crawl Control and managed robots.txt must agree.
 */
export const ALLOW_AI_TRAINING: boolean = false;

/** Search and AI answers — always allowed (S3), Baidu too (S5). */
export const SEARCH_BOTS = [
  'Googlebot', 'Bingbot', 'Applebot', 'Yeti', 'Baiduspider',
  'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User',
] as const;
/** Training data — S3 decides. */
export const TRAINING_BOTS = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Amazonbot', 'meta-externalagent', 'Bytespider'] as const;

export function robotsTxt(training = ALLOW_AI_TRAINING): string {
  // a named group replaces `*` for that crawler, so each carries the same closed paths. The login and
  // the demo login are not closed here: a crawler has to read them to see their noindex
  const open = ['Allow: /', 'Disallow: /api/', 'Disallow: /demo/app'];
  const group = (bots: readonly string[], rules: string[]) => [...bots.map((b) => `User-agent: ${b}`), ...rules].join('\n');
  return `${[
    '# agenxy.app — kept in the repository (web/src/marketing/seo/files.ts, PRD v2.1.2 S3 · S4)',
    group(['*'], open),
    `# search and AI answers\n${group(SEARCH_BOTS, open)}`,
    `# AI training\n${group(TRAINING_BOTS, training ? open : ['Disallow: /'])}`,
    `Sitemap: ${ORIGIN}/sitemap.xml`,
  ].join('\n\n')}\n`;
}

/** `modified(path)` = the day that page's content last changed, or undefined (then no lastmod). */
export function sitemapXml(modified: (path: string) => string | undefined): string {
  const urls = PUBLIC_PATHS.flatMap((path) =>
    LOCALES.map((locale) => {
      const day = modified(path);
      return [
        '  <url>',
        `    <loc>${absolute(path, locale)}</loc>`,
        ...(day ? [`    <lastmod>${day}</lastmod>`] : []),
        ...LOCALES.map((l) => `    <xhtml:link rel="alternate" hreflang="${HREFLANG[l]}" href="${absolute(path, l)}" />`),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${absolute(path, 'ko')}" />`,
        '  </url>',
      ].join('\n');
    }),
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

export interface ChapterDoc {
  slug: string;
  title: string;
  description: string;
  markdown: string;
}
/** The manual exists in Korean and English. */
export type DocLang = 'ko' | 'en';
export const chapterMd = (slug: string, lang: DocLang) => `${localePath(`/docs/${slug}`, lang)}.md`;

/** The engine and CLI keep another name: say so once, or an AI takes them for two products. */
export const NAME_NOTE = 'agenxy is the public name of the product. Its engine and command-line tool are named SoloSquad (`solosquad`), which is the name the documentation and changelog use.';

export function llmsTxt(docs: Record<DocLang, ChapterDoc[]>): string {
  const words = PAGE_WORDS.en;
  const link = (name: string, path: string, about: string) => `- [${name}](${path}): ${about}`;
  return `${[
    `# ${SITE.brand}`,
    `> ${words['/'].description}`,
    NAME_NOTE,
    `Made by ${SITE.company.en} (${SITE.company.ko}), Seoul, Republic of Korea. Contact: ${SITE.email}`,
    `## Pages\n\n${[
      ...catalogPaths.map(path => link(catalog[path].en[0], absolute(path, 'en'), words[path].description)),
      link('Technical Docs', absolute('/developers', 'en'), words['/developers'].description),
      link('Home', absolute('/', 'en'), words['/'].description),
      link('About Jeseul', absolute('/company', 'en'), words['/company'].description),
      link('Changelog', absolute('/changelog', 'en'), words['/changelog'].description),
    ].join('\n')}`,
    `## Questions\n\n${FAQ.en.map((f) => `- ${f.q} ${f.a}`).join('\n')}`,
    `## Documentation\n\n${docs.en.map((c) => link(c.title, `${ORIGIN}${chapterMd(c.slug, 'en')}`, c.description)).join('\n')}`,
    `## Documentation (Korean)\n\n${docs.ko.map((c) => link(c.title, `${ORIGIN}${chapterMd(c.slug, 'ko')}`, c.description)).join('\n')}`,
    `## Optional\n\n${[
      link('Home (Korean)', absolute('/', 'ko'), PAGE_WORDS.ko['/'].description),
      link('Home (Simplified Chinese)', absolute('/', 'zh-CN'), PAGE_WORDS['zh-CN']['/'].description),
      link('Full documentation in one file', `${ORIGIN}/llms-full.txt`, 'every chapter, in English'),
      link('Full documentation in one file (Korean)', `${ORIGIN}/llms-full.ko.txt`, 'every chapter, in Korean'),
    ].join('\n')}`,
  ].join('\n\n')}\n`;
}

export const llmsFullTxt = (docs: ChapterDoc[], lang: DocLang) =>
  `${[`# ${SITE.brand}`, `> ${PAGE_WORDS[lang]['/'].description}`, NAME_NOTE, ...docs.map((c) => c.markdown.trim())].join('\n\n')}\n`;

/** Cloudflare static assets' `_headers`: noindex for the login and demo pages, types for the text files. */
export function headersFile(): string {
  const rule = (path: string, ...headers: string[]) => [path, ...headers.map((h) => `  ${h}`)].join('\n');
  return `${[
    ...LOCALES.flatMap((l) => PRIVATE_PATHS.map((p) => rule(localePath(p, l), 'X-Robots-Tag: noindex'))),
    ...(['ko', 'en'] as const).flatMap((lang) =>
      CHAPTER_SLUGS.map((s) => rule(chapterMd(s, lang), 'Content-Type: text/markdown; charset=utf-8', `Link: <${absolute(`/docs/${s}`, lang)}>; rel="canonical"`)),
    ),
    ...['/llms.txt', '/llms-full.txt', '/llms-full.ko.txt', '/robots.txt'].map((p) => rule(p, 'Content-Type: text/plain; charset=utf-8')),
  ].join('\n\n')}\n`;
}
