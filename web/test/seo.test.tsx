// @vitest-environment node
// PRD v2.1.2 C1 · C2 · C3 · C4 · C7: what scripts/prerender.mjs writes, for every public page in every
// language — drawn here the way the build draws it, without a browser and without running its scripts.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import { beforeAll, describe, expect, it } from 'vitest';
import { LOCALES } from '../src/i18n';
import { catalogPaths } from '../src/marketing/messages/catalog';
import { scenarios } from '../src/marketing/messages/scenarios';
import { FAQ } from '../src/marketing/messages/faq';
import { CHAPTER_SLUGS, HREFLANG, localePath, ORIGIN, PRIVATE_PATHS, PUBLIC_PATHS, splitLocale } from '../src/marketing/routes';
import { robotsTxt, SEARCH_BOTS, TRAINING_BOTS } from '../src/marketing/seo/files';
import { browserLocale } from '../src/marketing/LocaleHint';

let files: Map<string, string>;
let documents: Map<string, Document>;
const html = (path: string) => `${path === '/' ? 'index' : path.slice(1)}.html`;
const pages = LOCALES.flatMap((locale) => PUBLIC_PATHS.map((path) => ({ locale, path, url: localePath(path, locale) })));
const page = (url: string) => documents.get(html(url))!;

beforeAll(async () => {
  globalThis.DOMParser = new JSDOM('').window.DOMParser;
  const { marketingHtml } = await import('../vite.config');
  const { renderSite } = await import('../src/marketing/prerender');
  files = await renderSite(marketingHtml(readFileSync(join(process.cwd(), 'index.html'), 'utf8')), (path) => (path === '/company' ? undefined : '2026-12-01'));
  documents = new Map([...files].filter(([f]) => f.endsWith('.html')).map(([f, text]) => [f, new JSDOM(text).window.document]));
}, 60_000);

describe('addresses', () => {
  it('ko has no prefix, en and zh do; reading an address gives them back', () => {
    expect(LOCALES.map((l) => localePath('/', l))).toEqual(['/', '/en', '/zh']);
    for (const { locale, path, url } of pages) expect(splitLocale(url)).toMatchObject({ locale, path });
    expect(splitLocale('/en/')).toEqual({ locale: 'en', prefix: '/en', path: '/' });
    expect(splitLocale('/english')).toEqual({ locale: 'ko', prefix: '', path: '/english' });
  });

  it('the language offered to a new visitor: the first of the browser’s that the site has', () => {
    expect(browserLocale(['ja-JP', 'zh-TW', 'en'])).toBe('zh-CN');
    expect(browserLocale(['ko-KR'])).toBe('ko');
    expect(browserLocale(['fr'])).toBeNull();
  });
});

describe('every public page × language is whole without JavaScript (C1)', () => {
  it('a heading, text, its own title and description, canonical, hreflang and link preview', () => {
    const titles = new Set<string>();
    for (const { locale, url, path } of pages) {
      const d = page(url);
      expect(d.documentElement.lang, url).toBe(locale);
      expect(d.querySelector('#root h1')?.textContent?.trim(), url).toBeTruthy();
      expect(d.querySelector('#root')!.textContent!.length, url).toBeGreaterThan(200);
      expect(d.querySelectorAll('title'), url).not.toHaveLength(0);
      titles.add(`${d.title}`);
      const meta = (sel: string) => d.querySelectorAll(sel);
      expect(meta('meta[name="description"]'), url).toHaveLength(1);
      expect(meta('meta[name="description"]')[0].getAttribute('content')!.length, url).toBeGreaterThan(20);
      expect(meta('meta[name="robots"]'), url).toHaveLength(0);
      expect(meta('link[rel="canonical"]')[0].getAttribute('href')).toBe(`${ORIGIN}${url}`);
      expect([...meta('link[hreflang]')].map((l) => [l.getAttribute('hreflang'), l.getAttribute('href')])).toEqual([
        ...LOCALES.map((l) => [HREFLANG[l], `${ORIGIN}${localePath(path, l)}`]),
        ['x-default', `${ORIGIN}${path}`],
      ]);
      for (const p of ['title', 'description', 'url', 'image', 'site_name']) expect(meta(`meta[property="og:${p}"]`), `${url} og:${p}`).toHaveLength(1);
    }
    // the zh chapters carry the English manual's titles, but no two pages share one
    expect(titles.size).toBe(pages.length);
  });

  it('links stay in the page’s language and lead to pages that exist', () => {
    for (const { locale, url } of pages) {
      for (const a of page(url).querySelectorAll('#root a[href^="/"]')) {
        const href = a.getAttribute('href')!.split('#')[0];
        expect(splitLocale(href).locale, `${url} → ${href}`).toBe(locale);
        const { path } = splitLocale(href);
        expect(path === '/docs' || files.has(html(href)), `${url} → ${href}`).toBe(true);
      }
    }
  });

  it('publishes the same scenarios, questions, prices and next steps in HTML and JSON-LD', () => {
    for (const locale of LOCALES) {
      const docs = page(localePath('/developers', locale));
      expect(docs.querySelectorAll('.technical pre')).toHaveLength(5);
      expect(docs.querySelector('.technical')?.textContent).toContain('uv run solosquad init');
    }
    expect(catalogPaths).toHaveLength(12);
    for (const path of catalogPaths) for (const locale of LOCALES) {
      const url = localePath(path, locale);
      const root = page(url);
      const scenario = scenarios[path];
      if (path.startsWith('/products/') || path.startsWith('/solutions/')) {
        expect(root.querySelectorAll('.story-section .section-chart'), url).toHaveLength(3);
      }
      if (path === '/products/agents') expect(root.querySelectorAll('.org span')).toHaveLength(3);
      if (path === '/products/office') {
        expect(root.querySelector('figcaption')).toBeNull();
        expect(root.querySelectorAll('.platforms li')).toHaveLength(3);
      }
      if (path === '/manual') expect(root.querySelectorAll('.chapter-grid a')).toHaveLength(CHAPTER_SLUGS.length);
      const diagram = root.querySelector('.decision-visual');
      if (path.startsWith('/solutions/') || path === '/products/agents' || path === '/products/knowledge') {
        expect(diagram?.textContent, url).toBeTruthy();
      }
      if (path === '/solutions/product-sourcing') expect(diagram?.querySelectorAll('.decision-meter')).toHaveLength(3);
      if (path === '/solutions/financial-reporting') expect(diagram?.textContent).toContain('1,200 − 800 − 100 = 300');
      expect(root.querySelectorAll('.story-section'), url).toHaveLength(3);
      expect(root.querySelector('.catalog-check')?.textContent?.length, url).toBeGreaterThan(15);
      expect(root.querySelector('.catalog-audience')?.textContent, url).toBeTruthy();
      const rows = root.querySelectorAll('.catalog-example li');
      expect(rows, url).toHaveLength(3);
      for (const row of rows) {
        expect(row.querySelector('strong')?.textContent).toBeTruthy();
        expect(row.querySelector('p')?.textContent).toBeTruthy();
      }
      expect(root.querySelector('.catalog-page .landing-ctas a:last-child')?.getAttribute('href'), url).toBe(localePath(scenario.next, locale));
      expect(root.querySelector('.catalog-page .is-primary')).toBeTruthy();
      const graph = JSON.parse(root.querySelector('script[type="application/ld+json"]')!.textContent!)['@graph'];
      expect(graph[2].itemListElement[1]).toMatchObject({ name: root.querySelector('h1')!.textContent, item: ORIGIN + url });
      expect(graph[3].mainEntity[0]).toMatchObject({
        name: root.querySelector('.catalog-question summary')!.textContent,
        acceptedAnswer: { text: root.querySelector('.catalog-question p')!.textContent },
      });
      if (path === '/pricing') {
        expect(root.querySelectorAll('.plan-table section')).toHaveLength(3);
        expect(root.querySelector('.plan-table')?.textContent).toContain('PoC');
        expect(root.querySelector('.catalog-intro + .plan-table')).toBeTruthy();
        expect(rows[1].textContent).toMatch(/600만원|6,000,000|600万/);
        expect(graph[5].offers.priceSpecification).toMatchObject({ minPrice: 300000, priceCurrency: 'KRW', unitCode: 'MON' });
        expect([...root.querySelectorAll('.plan-table section')].map(card => card.querySelectorAll('li').length)).toEqual([6,10,9]);
        expect(graph[4].offers.priceSpecification).toMatchObject({ minPrice: 6000000, priceCurrency: 'KRW', valueAddedTaxIncluded: false });
      }
    }
  });

  it('structured data: the company on every page, the product and the questions on the landing, article and breadcrumb on a chapter', () => {
    for (const { locale, url, path } of pages) {
      const graph = JSON.parse(page(url).querySelector('script[type="application/ld+json"]')!.textContent!)['@graph'] as Record<string, unknown>[];
      const types = graph.map((g) => g['@type']);
      expect(types.slice(0, 2)).toEqual(['Organization', 'WebSite']);
      if (path === '/') {
        expect(types.slice(2)).toEqual(['SoftwareApplication', 'FAQPage']);
        // what the data says is on the page, word for word
        const shown = page(url).querySelector('#faq')!.textContent!;
        for (const f of FAQ[locale]) expect(shown).toContain(f.a);
        // folded on arrival, one <details> per question — the answers above are in the HTML all the same
        expect([...page(url).querySelectorAll('#faq details')].map((d) => d.hasAttribute('open'))).toEqual(FAQ[locale].map(() => false));
        expect(graph[3].mainEntity).toHaveLength(FAQ[locale].length);
      }
      if (path.startsWith('/docs/')) {
        expect(types.slice(2)).toEqual(['TechArticle', 'BreadcrumbList']);
        expect(graph[2].dateModified).toBe('2026-12-01');
      }
      // no invented ratings or reviews
      expect(JSON.stringify(graph)).not.toMatch(/"(aggregateRating|review|reviewRating)"/);
    }
  });
});

describe('the pages kept out (C3)', () => {
  it('login · demo · 404 in every language, and the demo app: served, noindex, not in the sitemap', () => {
    const map = files.get('sitemap.xml')!;
    const headers = files.get('_headers')!;
    for (const l of LOCALES) {
      for (const p of [...PRIVATE_PATHS, '/404']) {
        const url = localePath(p, l);
        expect(page(url).querySelector('meta[name="robots"]')!.getAttribute('content')).toBe('noindex');
        expect(page(url).querySelector('link[rel="canonical"]')).toBeNull();
        expect(map).not.toContain(`${ORIGIN}${url}<`);
        if (p !== '/404') expect(headers).toContain(`${url}\n  X-Robots-Tag: noindex`);
      }
      expect(page(localePath('/404', l)).querySelector('[data-testid="site-not-found"]')).toBeTruthy();
    }
    expect(page('/demo/app').querySelector('meta[name="robots"]')).toBeTruthy();
  });
});

describe('sitemap · robots · llms (C2 · C4 · C7)', () => {
  it('the sitemap lists every public page × language with its alternates; lastmod only where the day is known', () => {
    const d = new JSDOM(files.get('sitemap.xml')!, { contentType: 'text/xml' }).window.document;
    const urls = [...d.querySelectorAll('url')];
    expect(urls.map((u) => u.querySelector('loc')!.textContent).sort()).toEqual(pages.map((p) => `${ORIGIN}${p.url}`).sort());
    for (const u of urls) {
      expect(u.getElementsByTagName('xhtml:link')).toHaveLength(LOCALES.length + 1);
      expect(u.querySelector('lastmod')?.textContent).toBe(/\/company$/.test(u.querySelector('loc')!.textContent!) ? undefined : '2026-12-01');
    }
  });

  it('robots.txt: search and answer crawlers are open either way; the switch closes training crawlers only', () => {
    const groups = (txt: string) => new Map(txt.split('\n\n').flatMap((g) => [...g.matchAll(/^User-agent: (.+)$/gm)].map((m) => [m[1], /^Allow: \/$/m.test(g)] as const)));
    const open = groups(robotsTxt(true));
    const closed = groups(robotsTxt(false));
    for (const b of ['*', ...SEARCH_BOTS]) expect([open.get(b), closed.get(b)], b).toEqual([true, true]);
    for (const b of TRAINING_BOTS) expect([open.get(b), closed.get(b)], b).toEqual([true, false]);
    // S3, decided 2026-12-24: the published file closes the site to training crawlers
    expect(files.get('robots.txt')).toBe(robotsTxt(false));
    expect(files.get('robots.txt')).toMatch(/^Sitemap: https:\/\/agenxy\.app\/sitemap\.xml$/m);
  });

  it('llms.txt links a Markdown file per chapter; the full text holds them all; no HTML is left in them', () => {
    const llms = files.get('llms.txt')!;
    for (const prefix of ['', '/en']) {
      for (const slug of CHAPTER_SLUGS) {
        expect(llms).toContain(`(${ORIGIN}${prefix}/docs/${slug}.md)`);
        const md = files.get(`${prefix}/docs/${slug}.md`.slice(1))!;
        expect(md).toMatch(/^# \d\. /);
        expect(md.replace(/```[\s\S]*?```|`[^`\n]*`/g, '')).not.toMatch(/<\/?(p|div|td|li|code|strong|span)\b/);
        expect(files.get(prefix ? 'llms-full.txt' : 'llms-full.ko.txt')).toContain(md.trim());
      }
    }
    expect(files.get('en/docs/getting-started.md')).toContain(`](${ORIGIN}/en/docs/connections#s5-1)`);
    // Cloudflare reads at most 100 rules
    expect(files.get('_headers')!.split('\n\n').length).toBeLessThanOrEqual(100);
  });
});
