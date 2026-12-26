// The developer pages (2026-12-20): the top bar's 개발자 menu (매뉴얼 · 기술 문서 · 변경 로그 · 오픈소스), `/docs/<chapter>` read from
// the product manual and `/changelog` read from CHANGELOG.md, and the footer's GitHub icon.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { I18nProvider, type Locale } from '../src/i18n';
import { parseChangelog } from '../src/marketing/dev/changelog';
import { CHAPTER_SLUGS, manualFor } from '../src/marketing/dev/manual';
import { parseBlocks } from '../src/marketing/dev/markdown';
import { MarketingApp } from '../src/marketing/MarketingApp';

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

// jsdom has no layout: the pages jump to an anchor with scrollIntoView
Element.prototype.scrollIntoView = vi.fn();
vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('the 개발자 menu right of the logo', () => {
  it('keeps mouse hover open through the first click and closes when leaving the menu', () => {
    site('/terms', 'ko');
    const menu = screen.getByTestId('dev-menu');
    const trigger = within(menu).getByRole('button');
    fireEvent.pointerEnter(menu, { pointerType: 'mouse' });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(trigger, { detail: 1 });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    fireEvent.pointerLeave(menu, { pointerType: 'mouse' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    fireEvent.pointerEnter(menu, { pointerType: 'touch' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('groups solutions and returns focus to its toggle on Escape', () => {
    site('/terms', 'ko');
    const menu = screen.getByTestId('solutions');
    const toggle = within(menu).getByRole('button');
    fireEvent.click(toggle);
    expect([...menu.querySelectorAll('.catalog-group')].map(group => group.querySelectorAll('a').length)).toEqual([2, 4]);
    expect(within(menu).getByRole('link', {name:'전문 지식 베이스 구독'}).getAttribute('href')).toBe('/products/knowledge');
    expect(within(menu).getByRole('link', {name:'맞춤형 AI 팀 구축'}).getAttribute('href')).toBe('/solutions/implementation');
    expect([...screen.getByTestId('products').querySelectorAll('a')].map(a => a.textContent)).toEqual(['AI 오피스','AI 에이전트 조직','전문 지식 베이스']);
    const first = within(menu).getAllByRole('link')[0];
    first.focus();
    fireEvent.keyDown(first, { key: 'Escape' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
  });

  it.each([
    ['ko', '개발자', '기술 문서', '변경 로그'],
    ['en', 'Developers', 'Technical Docs', 'Changelog'],
  ] as const)('%s: the button opens 매뉴얼 · 기술 문서 · 변경 로그 · 오픈소스 → /docs · /changelog', (locale, label, docs, changelog) => {
    site('/terms', locale);
    const menu = screen.getByTestId('dev-menu');
    const toggle = within(menu).getByRole('button', { name: label });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(within(menu).getByRole('link', { name: docs }).getAttribute('href')).toBe('/developers');
    expect(within(menu).getByRole('link', { name: changelog }).getAttribute('href')).toBe('/changelog');
    // after the logo, before the two buttons
    const bar = screen.getByTestId('site-header').querySelector('.landing-top-inner')!;
    expect([...bar.children].map((c) => c.className)).toEqual(['landing-brand', 'landing-nav', 'landing-top-actions']);
  });
});

describe('/docs — the product manual, one chapter a page', () => {
  it('every chapter of the manual, in order, in ko and en (zh-CN reads the English one)', () => {
    for (const locale of ['ko', 'en', 'zh-CN'] as const) {
      const m = manualFor(locale);
      expect(m.lang).toBe(locale === 'ko' ? 'ko' : 'en');
      expect(m.chapters.map((c) => c.slug)).toEqual([...CHAPTER_SLUGS]);
      expect(m.version).toMatch(/^v\d+\.\d+\.\d+$/);
      for (const c of m.chapters) {
        expect(c.title, c.slug).not.toBe('');
        expect(c.subs.length, c.slug).toBeGreaterThan(0);
        // only the content: no script, no inline style or handler, and in-page links point at the chapter pages
        expect(c.html).not.toMatch(/<script|<style|\sstyle=|\son[a-z]+=/i);
        expect(c.html).not.toMatch(/href="#s\d/);
      }
    }
    expect(manualFor('ko').chapters[0].html).toContain('href="/docs/connections#s5-1"');
  });

  it('/docs opens the first chapter; a chapter page shows its contents, its sections and the next chapter', async () => {
    site('/docs');
    const doc = await screen.findByTestId('dev-docs');
    expect(doc.getAttribute('data-chapter')).toBe('getting-started');
    const m = manualFor('ko');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(m.chapters[0].title);
    const toc = screen.getByRole('navigation', { name: '문서 목차' });
    const chapters = within(toc).getAllByRole('link').filter((a) => !a.getAttribute('href')!.includes('#'));
    expect(chapters.map((a) => a.getAttribute('href'))).toEqual(CHAPTER_SLUGS.map((s) => `/docs/${s}`));
    expect(within(toc).getByRole('link', { current: 'page' }).getAttribute('href')).toBe('/docs/getting-started');
    // the open chapter lists its sections
    expect(within(toc).getByRole('link', { name: m.chapters[0].subs[0].title }).getAttribute('href')).toBe(`/docs/getting-started#${m.chapters[0].subs[0].id}`);
    const pager = screen.getByRole('navigation', { name: '이전 · 다음 장' });
    expect(within(pager).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['/docs/how-it-works']);
  });

  it('a link inside the manual moves to that chapter in place; an unknown chapter goes to the first', async () => {
    site('/docs/getting-started');
    const doc = await screen.findByTestId('dev-docs');
    fireEvent.click(doc.querySelector('a[href="/docs/connections#s5-1"]')!);
    expect((await screen.findByTestId('dev-docs')).getAttribute('data-chapter')).toBe('connections');
    cleanup();
    site('/docs/nope');
    expect((await screen.findByTestId('dev-docs')).getAttribute('data-chapter')).toBe('getting-started');
  });

  it('zh-CN says the manual is the English edition', async () => {
    site('/docs/concepts', 'zh-CN');
    const doc = await screen.findByTestId('dev-docs');
    expect(doc.querySelector('.dev-note')?.textContent).toBe('文档暂无中文版，以下为英文内容。');
    expect(doc.closest('[lang]')!.getAttribute('lang')).toBe('en');
  });
});

describe('/changelog — CHANGELOG.md, newest first', () => {
  const file = readFileSync(join(process.cwd(), '..', 'CHANGELOG.md'), 'utf8');

  it('one section per release heading in the file, with its date and name', async () => {
    const heads = file.split('\n').filter((l) => /^## \[/.test(l));
    const { releases } = parseChangelog(file);
    expect(releases).toHaveLength(heads.length);
    expect(releases[0].anchor).toBe('unreleased');
    const v143 = releases.find((r) => r.version === '1.4.3')!;
    expect(v143.date).toBe('2026-07-12');
    expect(v143.name).toBe('Research Workflow — autonomous hypothesis validation');
    site('/changelog');
    const page = await screen.findByTestId('dev-changelog');
    expect(page.querySelectorAll('.dev-release')).toHaveLength(heads.length);
    expect(within(page).getByRole('heading', { level: 2, name: /v1\.4\.3/ })).toBeTruthy();
    const versions = screen.getByRole('navigation', { name: '버전' });
    expect(within(versions).getAllByRole('link')[0].getAttribute('href')).toBe('#unreleased');
    expect(page.querySelector('.dev-note')?.textContent).toBe('변경 로그는 영어로 제공돼요.');
  });

  it('the Markdown it needs: headings, paragraphs, nested lists, code and tables', () => {
    const md = ['### Added', '', '- **one** `code`', '  continued', '  - nested', '- [link](https://x.y)', '', '```sh', 'npm i', '```', '', '| a | b |', '|---|---|', '| 1 | 2 |'];
    expect(parseBlocks(md)).toEqual([
      { kind: 'h', level: 3, text: 'Added' },
      {
        kind: 'list',
        ordered: false,
        items: [
          { text: '**one** `code` continued', children: [{ kind: 'list', ordered: false, items: [{ text: 'nested', children: [] }] }] },
          { text: '[link](https://x.y)', children: [] },
        ],
      },
      { kind: 'code', text: 'npm i' },
      { kind: 'table', head: ['a', 'b'], rows: [['1', '2']] },
    ]);
  });
});

describe('the footer’s GitHub icon (2026-12-20)', () => {
  it('on the right, to the repository, in a new tab', () => {
    site('/terms');
    const footer = screen.getByTestId('site-footer');
    const gh = within(footer).getByRole('link', { name: 'GitHub · 새 탭에서 열기' });
    expect(gh.getAttribute('href')).toBe('https://github.com/jeseul-inc/agenxy');
    expect(gh.getAttribute('target')).toBe('_blank');
    expect(gh.getAttribute('rel')).toBe('noopener noreferrer');
    expect(gh.closest('.site-footer-social')).toBeTruthy();
  });
});

describe('interactive workflow illustrations', () => {
  it('updates the selected role and the highlighted reporting path', () => {
    const { container } = site('/products/agents');
    const chart = container.querySelector<HTMLElement>('.org')!;
    const finance = within(chart).getByRole('button', { name: '재무' });
    fireEvent.click(finance);
    expect(finance.getAttribute('aria-pressed')).toBe('true');
    expect(chart.querySelector('output')?.textContent).toContain('운송비');
    expect(chart.querySelectorAll('path.selected')).toHaveLength(1);
  });

  it('recalculates decisions without releasing a product missing its certificate', () => {
    const { container } = site('/solutions/product-sourcing');
    const target = screen.getByRole('slider');
    fireEvent.change(target, { target: { value: '20' } });
    expect(container.querySelectorAll('.decision-meter.order')).toHaveLength(2);
    expect(container.querySelector('.decision-meter.hold')?.textContent).toContain('인증서');
    fireEvent.click(screen.getByRole('button', { name: '목표 마진 25%' }));
    expect(container.querySelectorAll('.decision-meter.order')).toHaveLength(1);
  });

  it('reconciles freight with the displayed profit', () => {
    const { container } = site('/solutions/financial-reporting');
    const toggle = screen.getByRole('checkbox', { name: '운송비 반영' });
    fireEvent.click(toggle);
    expect(container.querySelector('.decision-sum')?.textContent).toContain('1,200 − 800 = 400');
    fireEvent.click(toggle);
    expect(container.querySelector('.decision-sum')?.textContent).toContain('1,200 − 800 − 100 = 300');
  });

  it('shows a distinct review for each publication milestone', () => {
    const { container } = site('/solutions/sns-marketing');
    const days = container.querySelectorAll('.launch-week button');
    fireEvent.click(days[2]);
    expect(container.querySelector('.launch-week + output')?.textContent).toContain('예산');
  });
});
