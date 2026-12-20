// The developer docs' content (2026-12-20 — user: "agenxy 매뉴얼에 있는 내용 기반으로"): the product manual
// `manual/master-guide_{ko,en}.html` (kept by the release's docs-check, so it stays current), read as it is and
// split into its nine chapters. Nothing is copied: a manual edit shows up here on the next build.
// The manual is ours (in the repository); still, only its content is kept — no script, no style, no inline
// handlers — and its in-page links (#s4-2) become links to the chapter's page (/docs/onboarding#s4-2).
import en from '../../../../manual/master-guide_en.html?raw';
import ko from '../../../../manual/master-guide_ko.html?raw';
import type { Locale } from '../../i18n';
import { SITE } from '../messages/site';

/** The chapters' addresses, in the manual's order (s1 … s9). */
export const CHAPTER_SLUGS = [
  'getting-started',
  'how-it-works',
  'concepts',
  'onboarding',
  'messenger',
  'usage',
  'operations',
  'glossary',
  'troubleshooting',
] as const;

export interface Chapter {
  slug: string;
  /** the manual's section id, s1 … s9 */
  id: string;
  num: string;
  title: string;
  subs: { id: string; title: string }[];
  html: string;
}

export interface Manual {
  /** the manual's own language: ko, or en for en and zh-CN (no Chinese manual) */
  lang: 'ko' | 'en';
  /** the release the manual describes, e.g. v1.4.3 */
  version: string;
  chapters: Chapter[];
}

const DROP = 'script, style, link, meta, iframe, object, embed';

export const chapterPath = (slug: string, anchor?: string) => `${SITE.docsPath}/${slug}${anchor ? `#${anchor}` : ''}`;

function clean(root: Element, slugOf: (sectionId: string) => string | undefined) {
  root.querySelectorAll(DROP).forEach((el) => el.remove());
  root.querySelectorAll('*').forEach((el) => {
    for (const { name } of [...el.attributes]) {
      if (name.startsWith('on') || name === 'style') el.removeAttribute(name);
    }
    if (el.tagName === 'A') {
      const href = el.getAttribute('href') ?? '';
      const local = /^#(s\d+)(?:-\d+)?$/.exec(href);
      if (local) {
        const slug = slugOf(local[1]);
        if (slug) el.setAttribute('href', chapterPath(slug, href.slice(1)));
      } else if (/^https?:\/\//.test(href)) {
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener noreferrer');
      } else if (!href.startsWith('/')) {
        el.removeAttribute('href');
      }
    }
  });
}

export function parseManual(source: string, lang: 'ko' | 'en'): Manual {
  const doc = new DOMParser().parseFromString(source, 'text/html');
  const version = /v\d+\.\d+\.\d+/.exec(doc.querySelector('aside h1')?.textContent ?? '')?.[0] ?? '';
  const sections = [...doc.querySelectorAll('main section[id]')];
  const slugOf = (id: string) => CHAPTER_SLUGS[sections.findIndex((s) => s.id === id)];
  const chapters = sections.map((section, i): Chapter => {
    const h2 = section.querySelector('h2');
    const num = h2?.querySelector('.num')?.textContent?.trim().replace(/\.$/, '') ?? String(i + 1);
    h2?.querySelector('.num')?.remove();
    const title = h2?.textContent?.trim() ?? '';
    h2?.remove();
    clean(section, slugOf);
    const subs = [...section.querySelectorAll('h3[id]')].map((h) => ({ id: h.id, title: h.textContent?.trim() ?? '' }));
    return { slug: CHAPTER_SLUGS[i] ?? section.id, id: section.id, num, title, subs, html: section.innerHTML.trim() };
  });
  return { lang, version, chapters };
}

const cache = new Map<'ko' | 'en', Manual>();

export function manualFor(locale: Locale): Manual {
  const lang = locale === 'ko' ? 'ko' : 'en';
  let m = cache.get(lang);
  if (!m) {
    m = parseManual(lang === 'ko' ? ko : en, lang);
    cache.set(lang, m);
  }
  return m;
}
