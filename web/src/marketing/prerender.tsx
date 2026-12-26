// The public pages as HTML (PRD v2.1.2 S1): built for Node by scripts/prerender.mjs right after the
// marketing build and run once per page and language. AI crawlers and Naver do not run JavaScript —
// without this they get an empty page. Nothing here reaches the browser.
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { LucideProvider } from 'lucide-react';
import { StaticRouter } from 'react-router-dom';
import { catalog } from './messages/catalog';
import { I18nProvider, LOCALES, translate, type Locale } from '../i18n';
import { ICON_DEFAULTS } from '../icons';
import { changelog } from './dev/changelog';
import { manualFor, type Chapter } from './dev/manual';
import { loadDevPages, MarketingApp } from './MarketingApp';
import { CHAPTER_WORDS, PAGE_WORDS } from './messages/seo';
import { SITE } from './messages/site';
import { CHAPTER_SLUGS, LOCALE_PREFIX, localePath, ORIGIN, PRIVATE_PATHS, PUBLIC_PATHS, type ChapterSlug, type MainPage } from './routes';
import { fillTemplate, headHtml, noindexHead, type PageInfo } from './seo/head';
import { headersFile, llmsFullTxt, llmsTxt, robotsTxt, sitemapXml, type ChapterDoc, type DocLang } from './seo/files';
import { toMarkdown } from './seo/markdown';

/** The day (YYYY-MM-DD) a page's content last changed, or undefined when it is not known. */
export type Modified = (path: string) => string | undefined;

const element = (html: string) => new DOMParser().parseFromString(`<main>${html}</main>`, 'text/html').querySelector('main')!;

function chapterDoc(c: Chapter, lang: DocLang): ChapterDoc {
  // links inside the manual have no language prefix; from a file of its own they need the whole address
  const markdown = `# ${c.num}. ${c.title}\n\n${toMarkdown(element(c.html), `${ORIGIN}${LOCALE_PREFIX[lang]}`)}\n`;
  return { slug: c.slug, title: c.title, description: CHAPTER_WORDS[lang][c.slug as ChapterSlug], markdown };
}

export function pageInfo(path: string, locale: Locale, modified: Modified): PageInfo {
  const slug = path.startsWith(`${SITE.docsPath}/`) ? path.slice(SITE.docsPath.length + 1) : null;
  if (slug) {
    const manual = manualFor(locale);
    const chapter = manual.chapters.find((c) => c.slug === slug);
    if (!chapter) throw new Error(`no chapter ${slug} in the ${manual.lang} manual`);
    const docs = catalog['/manual'][locale][0];
    return { path, locale, title: `${chapter.title} · ${docs} · ${SITE.brand}`, description: CHAPTER_WORDS[locale][slug as ChapterSlug], chapter: { title: chapter.title, docs, lang: manual.lang }, modified: modified(path) };
  }
  const words = PAGE_WORDS[locale][path as MainPage];
  if (!words) throw new Error(`no words for ${path} in messages/seo.ts`);
  const releases = path === SITE.changelogPath ? changelog().releases.filter((r) => !/^unreleased$/i.test(r.version)) : undefined;
  return { path, locale, ...words, releases, modified: modified(path) };
}

function body(path: string, locale: Locale): string {
  return renderToString(
    <StrictMode>
      <I18nProvider locale={locale}>
        <LucideProvider {...ICON_DEFAULTS}>
          <StaticRouter basename={LOCALE_PREFIX[locale] || '/'} location={localePath(path, locale)}>
            <MarketingApp />
          </StaticRouter>
        </LucideProvider>
      </I18nProvider>
    </StrictMode>,
  );
}

const file = (path: string, locale: Locale) => (path === '/' ? `${LOCALE_PREFIX[locale] || '/index'}.html` : `${localePath(path, locale)}.html`).slice(1);

/** Every file this step writes into marketing/public: path → text. `template` = the built index.html. */
export async function renderSite(template: string, modified: Modified): Promise<Map<string, string>> {
  await loadDevPages();
  const out = new Map<string, string>();
  for (const locale of LOCALES) {
    for (const path of PUBLIC_PATHS) {
      out.set(file(path, locale), fillTemplate(template, { locale, head: headHtml(pageInfo(path, locale, modified)), body: body(path, locale) }));
    }
    // left empty, as they were: without a prefix they open in the language kept on the device
    for (const path of PRIVATE_PATHS) {
      const title = translate(locale, path === '/demo' ? 'login.tab.demo' : 'login.tab.service');
      out.set(file(path, locale), fillTemplate(template, { locale, head: noindexHead(`${title} · ${SITE.brand}`) }));
    }
    // Cloudflare answers with the nearest 404.html up the path: /en/… gets the English one
    out.set(file('/404', locale), fillTemplate(template, { locale, head: noindexHead(`${translate(locale, 'notFound.title')} · ${SITE.brand}`), body: body('/404', locale) }));
  }
  out.set('demo/app.html', fillTemplate(template, { locale: 'ko', head: noindexHead(SITE.brand) }));

  const docs: Record<DocLang, ChapterDoc[]> = { ko: [], en: [] };
  for (const lang of ['ko', 'en'] as const) {
    docs[lang] = manualFor(lang).chapters.map((c) => chapterDoc(c, lang));
    if (docs[lang].length !== CHAPTER_SLUGS.length) throw new Error(`the ${lang} manual has ${docs[lang].length} chapters, not ${CHAPTER_SLUGS.length}`);
    for (const d of docs[lang]) out.set(`${localePath(`/docs/${d.slug}`, lang)}.md`.slice(1), d.markdown);
  }
  out.set('llms.txt', llmsTxt(docs));
  out.set('llms-full.txt', llmsFullTxt(docs.en, 'en'));
  out.set('llms-full.ko.txt', llmsFullTxt(docs.ko, 'ko'));
  out.set('robots.txt', robotsTxt());
  out.set('sitemap.xml', sitemapXml(modified));
  out.set('_headers', headersFile());
  return out;
}
