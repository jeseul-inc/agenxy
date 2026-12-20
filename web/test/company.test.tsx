// The company page (`/company`, 2026-12-05) and the family sites under the top bar's logo: 제슬 is a
// page here, 토론철 opens in a new tab; the footer's company name goes to the company page. The logo
// study: five jamo in a 탈네모꼴 layout, three changing typeface per 5 s, never two alike.
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { I18nProvider } from '../src/i18n';
import { JESL_FACES, outline, pickNext, pickThree, SLOTS, type Slot } from '../src/marketing/JeslMorph';
import { boundsOf, contoursOf, morphPath, pairUp, SAMPLES, shapeOf } from '../src/marketing/jamoMorph';
import { MarketingApp } from '../src/marketing/MarketingApp';
import { SITE } from '../src/marketing/messages/site';

vi.mock('../src/landing/MascotCanvas', () => ({ default: () => null }));

function site(path: string) {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 404 })));
  return render(
    <I18nProvider locale="ko">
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

describe('the family sites under the logo', () => {
  it('제슬 → /company here, 토론철 → toronchul.app in a new tab with its mark; the ⇅ button opens them', () => {
    site('/');
    const family = screen.getByTestId('family');
    const toggle = within(family).getByRole('button', { name: '패밀리 사이트' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    toggle.click();
    const list = within(family).getByRole('list', { name: '패밀리 사이트' });
    const links = within(list).getAllByRole('link');
    expect(links.map((a) => a.getAttribute('href'))).toEqual([SITE.companyPath, SITE.toronchul]);
    // the temporary wordmark (2026-12-05), named for screen readers
    expect(links[0].querySelector('svg.jeseul-mark')?.getAttribute('aria-label')).toBe('제슬');
    expect(links[0].getAttribute('target')).toBeNull();
    expect(links[1].getAttribute('target')).toBe('_blank');
    expect(links[1].getAttribute('rel')).toBe('noopener noreferrer');
    expect(links[1].getAttribute('aria-label')).toBe('토론철 · 새 탭에서 열기');
    expect(links[1].querySelector('.family-toronchul-mark')).toBeTruthy();
    // the logo is still the way home
    expect(within(family).getByTestId('landing-home').getAttribute('href')).toBe('/');
  });

  it('the footer’s company name goes to the company page', () => {
    site('/');
    const footer = screen.getByTestId('site-footer');
    expect(within(footer).getByRole('link', { name: SITE.company.ko }).getAttribute('href')).toBe(SITE.companyPath);
  });
});

describe('/company: like the landing — slides and their names in the left margin (2026-12-05)', () => {
  it('three sections: 나의 슬기 · 핵심 가치 · 고객/파트너, named in the left margin, on a pinned stage', () => {
    site('/company');
    const nav = screen.getByRole('navigation', { name: '회사 소개 목차' });
    expect(within(nav).getAllByRole('link').map((a) => a.textContent)).toEqual(['나의 슬기', '핵심 가치', '고객/파트너']);
    expect(within(nav).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['#company-wisdom', '#company-values', '#company-partners']);
    expect(nav.className).toBe('landing-progress');
    const page = screen.getByTestId('site-company');
    expect(page.getAttribute('data-mode')).toBe('live');
    expect(within(page).getByTestId('company-track').querySelectorAll('.landing-pin > .landing-slide')).toHaveLength(3);
    // one is up at a time (the one whose anchor the page has reached); the others wait, see-through
    expect(page.querySelectorAll('.landing-slide.is-on')).toHaveLength(1);
  });

  it('핵심 가치: the three, tidied up; 고객/파트너: the three partners by name, clients on hold', () => {
    site('/company');
    const values = screen.getByTestId('company-values');
    expect(within(values).getAllByRole('listitem').map((li) => li.querySelector('b')?.textContent)).toEqual(['기백', '나만의 무기', '뒷길']);
    expect(values.textContent).toContain('구조적 장벽에 홀로 도전하는 기백');
    expect(values.textContent).toContain('한계를 다시 정의하는 나만의 무기');
    expect(values.textContent).toContain('옳은 방향으로 가는 뒷길을 열어 주는 힘');
    const partners = screen.getByTestId('company-partners');
    expect(within(partners).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['클로베어', '부르르에이아이', 'Outstanding Pros']);
    expect(partners.textContent).not.toContain('고객');
  });
});

describe('/company: the final 제슬 wordmark and archived letter studies', () => {
  it('opens at the wordmark when arriving from a scrolled landing page', () => {
    const scroll = vi.fn();
    vi.stubGlobal('scrollY', 1400);
    vi.stubGlobal('scrollTo', scroll);
    site('/company');
    expect(scroll).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
  });

  it('the page: the mark in the middle, five jamo, the family menu and the footer', () => {
    site('/company');
    const page = screen.getByTestId('site-company');
    expect(within(page).getByRole('heading', { level: 1 }).textContent).toBe('제슬 · 나의 슬기를 다하라');
    // the slogan under the mark, not the typefaces' names (2026-12-05)
    expect(within(page).getByText('나의 슬기를 다하라')).toBeTruthy();
    expect(page.textContent).not.toMatch(/Noto|Gugi|Nanum/);
    const logo = screen.getByRole('img', { name: '제슬 로고' });
    expect(logo.getAttribute('viewBox')).toBe('-4 -6 290 164');
    expect(logo.querySelectorAll('path')).toHaveLength(8);
    expect(page.querySelector('.jesl-jamo')).toBeNull();
    expect(SLOTS.map((s) => s.jamo).join('')).toBe('ㅈㅔㅅㅡㄹ');
    expect(screen.getByTestId('family')).toBeTruthy();
    expect(screen.getByTestId('site-footer')).toBeTruthy();
  });

  it('탈네모꼴: ㅔ taller than ㅈ, ㄹ below the line ㅈ stands on, ㅅ over ㅡ over ㄹ', () => {
    const [j, e, s, eu, r] = SLOTS;
    expect(e.h).toBeGreaterThan(j.h * 1.4);
    expect(r.y + r.h).toBeGreaterThan(j.y + j.h + 30);
    expect(s.y + s.h).toBeLessThanOrEqual(eu.y);
    expect(eu.y + eu.h).toBeLessThanOrEqual(r.y);
  });

  it('a new face is never one the mark wears or is turning into — five always differ', () => {
    let slots: Slot[] = [0, 1, 2, 3, 4].map((face) => ({ face, next: null, at: 0 }));
    for (let round = 0; round < 200; round++) {
      for (const i of pickThree(Math.random)) {
        const face = pickNext(slots, Math.random());
        expect(slots.flatMap((s) => [s.face, s.next])).not.toContain(face);
        slots = slots.map((s, k) => (k === i ? { ...s, next: face } : s));
      }
      expect(new Set(slots.map((s) => s.next ?? s.face)).size).toBe(5);
      slots = slots.map((s) => ({ face: s.next ?? s.face, next: null, at: 0 }));
      expect(new Set(slots.map((s) => s.face)).size).toBe(5);
    }
    expect(JESL_FACES.length).toBeGreaterThanOrEqual(8);
    expect(new Set(JESL_FACES.map((f) => f.kind))).toEqual(new Set(['myeongjo', 'gungseo', 'calligraphy', 'handwriting', 'display']));
  });

  it('three of five change per cycle', () => {
    expect(new Set(pickThree(Math.random)).size).toBe(3);
  });

  it('every typeface has an outline for all five jamo, fitted into its slot', () => {
    for (let f = 0; f < JESL_FACES.length; f++)
      for (let s = 0; s < SLOTS.length; s++) {
        const shape = shapeOf(outline(f, s), SLOTS[s]);
        expect(shape.length, `${JESL_FACES[f].id} ${SLOTS[s].jamo}`).toBeGreaterThan(0);
        const b = boundsOf(shape.map((c) => c.pts));
        // as large as fits: it touches the box on one axis, never spills out of it
        expect(b.x).toBeGreaterThanOrEqual(SLOTS[s].x - 0.5);
        expect(b.y).toBeGreaterThanOrEqual(SLOTS[s].y - 0.5);
        expect(b.x + b.w).toBeLessThanOrEqual(SLOTS[s].x + SLOTS[s].w + 0.5);
        expect(b.y + b.h).toBeLessThanOrEqual(SLOTS[s].y + SLOTS[s].h + 0.5);
        expect(Math.max(b.w / SLOTS[s].w, b.h / SLOTS[s].h)).toBeGreaterThan(0.97);
      }
  });

  it('a glyph with room to spare keeps to its neighbour: ㅈ to the right (ㅔ), ㅅ down (ㅡ), ㄹ up (ㅡ) (2026-12-05)', () => {
    for (let f = 0; f < JESL_FACES.length; f++) {
      const at = (s: number) => boundsOf(shapeOf(outline(f, s), SLOTS[s]).map((c) => c.pts));
      const j = at(0);
      expect(Math.abs(j.x + j.w - (SLOTS[0].x + SLOTS[0].w))).toBeLessThan(1.5);
      const r = at(4);
      expect(Math.abs(r.y - SLOTS[4].y)).toBeLessThan(1.5);
      const s = at(2);
      expect(Math.abs(s.y + s.h - (SLOTS[2].y + SLOTS[2].h))).toBeLessThan(1.5);
    }
  });

  it('strokes that differ in number morph as one outline, never two copies into one place (2026-12-05)', () => {
    // Diphylleia's ㅈ and Nanum Brush Script's ㅅ have two strokes; most faces have one
    const two = JESL_FACES.findIndex((f) => f.id === 'diphylleia');
    const one = JESL_FACES.findIndex((f) => f.id === 'gugi');
    for (const slot of [0, 2]) {
      const pairs = pairUp(shapeOf(outline(two, slot), SLOTS[slot]), shapeOf(outline(one, slot), SLOTS[slot]));
      expect(pairs).toHaveLength(1);
    }
    // the same number on both sides: one to one, each partner once
    const e = pairUp(shapeOf(outline(0, 1), SLOTS[1]), shapeOf(outline(13, 1), SLOTS[1]));
    expect(e).toHaveLength(2);
  });

  it('a morph moves the outline itself, from the old letterform to the new — no blur, no blob (2026-12-05)', () => {
    for (const [from, to, slot] of [
      [0, 10, 4],
      [5, 13, 1],
      [12, 3, 0],
    ] as const) {
      const a = shapeOf(outline(from, slot), SLOTS[slot]);
      const b = shapeOf(outline(to, slot), SLOTS[slot]);
      const pairs = pairUp(a, b);
      // every contour of both glyphs takes part (bridged into one where their numbers differ)
      expect(pairs.length).toBeGreaterThanOrEqual(a.length === b.length ? a.length : 1);
      for (const [p, q] of pairs) {
        expect(p.length).toBe(q.length);
        expect([SAMPLES, SAMPLES * 2]).toContain(p.length);
      }
      // the ends are the two letterforms (as the sampled outlines), the middle in between
      const start = contoursOf(morphPath(pairs, 0));
      const end = contoursOf(morphPath(pairs, 1));
      expect(Math.abs(boundsOf(start).w - boundsOf(a.map((c) => c.pts)).w)).toBeLessThan(1.5);
      expect(Math.abs(boundsOf(end).h - boundsOf(b.map((c) => c.pts)).h)).toBeLessThan(1.5);
      // smooth: no point jumps between two frames at 60 fps
      const frames = Math.round((1400 / 1000) * 60);
      for (let i = 0; i < frames; i++) {
        const p0 = contoursOf(morphPath(pairs, i / frames)).flat();
        const p1 = contoursOf(morphPath(pairs, (i + 1) / frames)).flat();
        const jump = Math.max(...p0.map((p, k) => Math.hypot(p[0] - p1[k][0], p[1] - p1[k][1])));
        expect(jump).toBeLessThan(12);
      }
    }
  });
});
