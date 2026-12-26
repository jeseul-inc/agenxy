import { scenarios, subscription } from '../messages/scenarios';
import { catalog, type CatalogPath } from '../messages/catalog';
// A public page's <head> (PRD v2.1.2 §3.1 ① ④): title, description, canonical, hreflang, link
// preview tags and structured data. Written into the HTML at build time (prerender.tsx).
import { LOCALES, type Locale } from '../../i18n';
import { FAQ } from '../messages/faq';
import type { PageWords } from '../messages/seo';
import { SITE } from '../messages/site';
import { HREFLANG, localePath, ORIGIN } from '../routes';

export const absolute = (path: string, locale: Locale) => `${ORIGIN}${localePath(path, locale)}`;
/** 1200 × 630, one per language — copied from src/marketing/brand/og by scripts/prerender.mjs */
export const ogImage = (locale: Locale) => `${ORIGIN}/og/${HREFLANG[locale]}.png`;
export const LOGO_URL = `${ORIGIN}/og/logo.png`;
const OG_LOCALE: Record<Locale, string> = { ko: 'ko_KR', en: 'en_US', 'zh-CN': 'zh_CN' };

export interface PageInfo extends PageWords {
  path: string;
  locale: Locale;
  /** a manual chapter: its own name and the documentation's, for the breadcrumb */
  chapter?: { title: string; docs: string; lang: string };
  /** the releases on the changelog page */
  releases?: { version: string; date: string; name: string }[];
  /** the day the content last changed (YYYY-MM-DD), when known */
  modified?: string;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function structuredData(p: PageInfo): Record<string, unknown> {
  const { locale } = p;
  const url = absolute(p.path, locale);
  const org = { '@id': `${ORIGIN}/#organization` };
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      ...org,
      name: SITE.company[locale],
      alternateName: [...new Set([SITE.brand, ...Object.values(SITE.company)])].filter((n) => n !== SITE.company[locale]),
      url: ORIGIN,
      logo: LOGO_URL,
      email: SITE.email,
      taxID: SITE.registrationNo,
      address: { '@type': 'PostalAddress', streetAddress: SITE.address[locale], addressCountry: 'KR' },
      brand: { '@type': 'Brand', name: SITE.brand },
      sameAs: SITE.socials.map((s) => s.href),
    },
    { '@type': 'WebSite', '@id': `${ORIGIN}/#website`, name: SITE.brand, url: ORIGIN, inLanguage: Object.values(HREFLANG), publisher: org },
  ];
  if (p.path === '/') {
    graph.push(
      {
        '@type': 'SoftwareApplication',
        '@id': `${ORIGIN}/#software`,
        name: SITE.brand,
        description: p.description,
        url,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        audience: { '@type': 'BusinessAudience', audienceType: 'Small business' },
        // the landing's "from ₩6,000,000" for a 3-month setup, VAT excluded
        offers: { '@type': 'AggregateOffer', priceCurrency: 'KRW', lowPrice: 6_000_000, url },
        publisher: org,
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: HREFLANG[locale],
        mainEntity: FAQ[locale].map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    );
  }
  if (Object.hasOwn(scenarios, p.path)) {
    const path = p.path as CatalogPath;
    const example = scenarios[path];
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE.brand, item: absolute('/', locale) },
        { '@type': 'ListItem', position: 2, name: catalog[path][locale][0], item: url },
      ],
    }, {
      '@type': 'FAQPage', url, inLanguage: locale,
      mainEntity: [{ '@type': 'Question', name: example.question[locale],
        acceptedAnswer: { '@type': 'Answer', text: example.answer[locale] } }],
    });
    if (path === '/pricing') graph.push({
      '@type': 'Service', provider: org, name: catalog['/solutions/implementation'][locale][0], url,
      offers: { '@type': 'Offer', url, priceSpecification: {
        '@type': 'PriceSpecification', minPrice: 6_000_000, priceCurrency: 'KRW', valueAddedTaxIncluded: false,
      } },
    }, {
      '@type': 'Service', provider: org, name: subscription[locale], url,
      offers: { '@type': 'Offer', url, priceSpecification: {
        '@type': 'UnitPriceSpecification', minPrice: 300_000, priceCurrency: 'KRW', unitCode: 'MON',
      } },
    });
  }
  if (p.chapter) {
    const first = absolute('/docs/getting-started', locale);
    graph.push(
      {
        '@type': 'TechArticle',
        headline: p.chapter.title,
        description: p.description,
        url,
        inLanguage: p.chapter.lang,
        image: ogImage(locale),
        ...(p.modified ? { dateModified: p.modified } : {}),
        author: org,
        publisher: org,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: p.chapter.docs, item: first },
          { '@type': 'ListItem', position: 2, name: p.chapter.title, item: url },
        ],
      },
    );
  }
  if (p.releases) {
    graph.push({
      '@type': 'ItemList',
      name: p.title,
      itemListElement: p.releases.map((r, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: { '@type': 'SoftwareApplication', name: SITE.brand, softwareVersion: r.version, applicationCategory: 'BusinessApplication', ...(r.date ? { datePublished: r.date } : {}), ...(r.name ? { releaseNotes: r.name } : {}) },
      })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

export function headHtml(p: PageInfo): string {
  const url = absolute(p.path, p.locale);
  const title = esc(p.title);
  const description = esc(p.description);
  return [
    `<title>${title}</title>`,
    ...(p.path === '/' && p.locale === 'ko' ? [
      '<meta name="google-site-verification" content="pQyrReghicLqbkKHxGK6MlHqMP2_4m3C_jQdrVBY4rk" />',
      '<meta name="naver-site-verification" content="8950da7384f6f7e28e857d172a5110046dd8bad3" />',
      '<meta name="msvalidate.01" content="A318D886A93BE61B36CBEABC72D73BA5" />',
    ] : []),
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...LOCALES.map((l) => `<link rel="alternate" hreflang="${HREFLANG[l]}" href="${absolute(p.path, l)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${absolute(p.path, 'ko')}" />`,
    `<meta property="og:type" content="${p.chapter ? 'article' : 'website'}" />`,
    `<meta property="og:site_name" content="${SITE.brand}" />`,
    `<meta property="og:locale" content="${OG_LOCALE[p.locale]}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${ogImage(p.locale)}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    // `<` cannot end the script early
    `<script type="application/ld+json">${JSON.stringify(structuredData(p)).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
}

/** A page that is served but never listed (login · demo · 404). */
export const noindexHead = (title: string) => [`<title>${esc(title)}</title>`, '<meta name="robots" content="noindex" />'].join('\n    ');

/** Put a head, a language and a body into the built index.html (vite.config.ts marketingHtml). */
export function fillTemplate(template: string, o: { locale: Locale; head: string; body?: string }): string {
  const html = (o.head.includes('content="noindex"')
    ? template.replace(/<!-- analytics:start -->[\s\S]*?<!-- analytics:end -->/, '')
    : template)
    .replace(/<html lang="[^"]*">/, () => `<html lang="${o.locale}">`)
    .replace(/\s*<meta (?:name="description"|property="og:[^"]*")[^>]*>/g, '')
    .replace(/<title>[^<]*<\/title>/, () => o.head)
    .replace('<div id="root"></div>', () => `<div id="root">${o.body ?? ''}</div>`);
  if (!html.includes(o.head) || !html.includes(`<html lang="${o.locale}">`) || !/<div id="root">/.test(html)) throw new Error('the marketing index.html changed shape — see seo/head.ts fillTemplate');
  return html;
}
