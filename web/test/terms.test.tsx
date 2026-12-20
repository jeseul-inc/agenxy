// The terms of use (`/terms`, 2026-12-05): renders in all three languages from messages/terms.ts, the
// translations say the Korean text prevails, and the footer links to it before the privacy policy.
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { I18nProvider, type Locale } from '../src/i18n';
import { MarketingApp } from '../src/marketing/MarketingApp';
import { SITE } from '../src/marketing/messages/site';
import { TERMS_ARTICLES, termsFor } from '../src/marketing/messages/terms';

vi.mock('../src/landing/MascotCanvas', () => ({ default: () => null }));

function site(path: string, locale: Locale = 'ko') {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 404 })));
  return render(
    <I18nProvider locale={locale}>
      <MemoryRouter initialEntries={[path]}>
        <MarketingApp />
      </MemoryRouter>
    </I18nProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('/terms', () => {
  it.each([
    ['ko', '이용약관', '제1조 (목적)', false],
    ['en', 'Terms of use', 'Article 1 (Purpose)', true],
    ['zh-CN', '使用条款', '第1条（目的）', true],
  ] as const)('%s: every article, its contents list, the effective date', (locale, title, first, prevails) => {
    const { container } = site('/terms', locale);
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeTruthy();
    const h2 = container.querySelectorAll('h2');
    expect(h2).toHaveLength(TERMS_ARTICLES.length);
    expect(h2[0].textContent).toBe(first);
    const toc = container.querySelector<HTMLElement>('.site-policy-toc')!;
    expect(within(toc).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(TERMS_ARTICLES.map((id) => `#terms-${id}`));
    expect(container.textContent).toContain(SITE.termsEffective);
    expect(!!container.querySelector('.site-policy-prevails')).toBe(prevails);
    expect(container.textContent).not.toMatch(/draft|초안|草案/i);
    expect(container.textContent).toContain(SITE.email);
    // every page has the landing's top bar and the same footer (2026-12-05 — no compact variant)
    expect(screen.getByTestId('site-header')).toBeTruthy();
    expect(screen.getByTestId('site-footer').className).not.toContain('is-compact');
  });

  it('every language has the same articles with text in each', () => {
    for (const locale of ['ko', 'en', 'zh-CN'] as const) {
      const doc = termsFor(locale);
      expect(doc.articles.map((a) => a.id)).toEqual([...TERMS_ARTICLES]);
      for (const a of doc.articles) expect(a.blocks.length, `${locale} ${a.id}`).toBeGreaterThan(0);
      expect(doc.closing).toBeTruthy();
    }
  });

  it('does not copy imweb: no mention of it, no 쿠폰 · 포인트 · 구독 rules this site does not have', () => {
    const ko = JSON.stringify(termsFor('ko'));
    expect(ko).not.toMatch(/아임웹|imweb|쿠폰|포인트|구독/);
  });
});
