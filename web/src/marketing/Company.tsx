// `/company` on the marketing site — the company page (제슬, 2026-12-05). Built like the landing (user:
// "컴퍼니 페이지에서도 왼쪽 마진에 목차 표시. 컴퍼니 페이지도 홈처럼 슬라이드처럼 아래에서 다음 섹션이 올라오는
// 것처럼"): a pinned stage, one screen high, its sections swapping as the page scrolls through a track —
// the message of the next one rises in from below, the picture fades over — and their names in the
// left margin. Reduced motion and short screens get the sections stacked. Three sections:
//   나의 슬기 — the final company mark and the slogan under it
//   비전 · 미션
//   고객/파트너 — the partners (clients on hold)
// The top bar and the footer are every page's (SiteHeader.tsx · SiteFooter.tsx).
import { useEffect, useLayoutEffect, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { useI18n, type MessageKey } from '../i18n';
import { ICON } from '../icons';
import { MIN_STAGE_HEIGHT } from '../landing/Landing';
import { stepFor } from '../landing/scene';
import { JeseulMark } from './FamilyMenu';
import { SITE } from './messages/site';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import '../styles/landing.css';

const SHOW_VALUES = false;

export const COMPANY_SECTIONS = [
  { id: 'wisdom', label: 'company.section.wisdom' },
  { id: 'purpose', label: 'company.section.purpose' },
  ...(SHOW_VALUES ? [{ id: 'values', label: 'company.section.values' } as const] : []),
  { id: 'partners', label: 'company.section.partners' },
] as const satisfies readonly { id: string; label: MessageKey }[];
type CompanySection = (typeof COMPANY_SECTIONS)[number]['id'];

const anchor = (id: CompanySection) => `company-${id}`;

const VALUES = [
  { icon: 'growth', title: 'company.value1.title', body: 'company.value1.body' },
  { icon: 'passkey', title: 'company.value2.title', body: 'company.value2.body' },
  { icon: 'forward', title: 'company.value3.title', body: 'company.value3.body' },
] as const satisfies readonly { icon: keyof typeof ICON; title: MessageKey; body: MessageKey }[];

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
/** The pinned stage when motion is welcome and the screen is tall enough; else stacked. */
export function companyMode(): 'live' | 'static' {
  const short = typeof window !== 'undefined' && window.innerHeight > 0 && window.innerHeight < MIN_STAGE_HEIGHT;
  return reduced() || short ? 'static' : 'live';
}

/** Which section is up: the last whose anchor the page has reached (as the landing's stops). */
function useSection(enabled: boolean) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      setAt(stepFor(COMPANY_SECTIONS.map((s) => document.getElementById(anchor(s.id))?.getBoundingClientRect().top ?? Infinity)));
    };
    const on = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled]);
  return at;
}

export function Company() {
  const { t } = useI18n();
  // The home track is longer. A family-menu or footer link must open on the wordmark.
  useLayoutEffect(() => {
    if (!window.location.hash && window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  const [mode] = useState(companyMode);
  const live = mode === 'live';
  const at = useSection(live);
  const active = COMPANY_SECTIONS[at].id;

  const go = (id: CompanySection) => (e: MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById(anchor(id));
    if (!el || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.history.pushState(null, '', `#${anchor(id)}`);
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, left: 0, behavior: reduced() ? 'instant' : 'smooth' });
  };

  const slide = (id: CompanySection, copy: ReactNode | null, scene: ReactNode) => {
    const i = COMPANY_SECTIONS.findIndex((s) => s.id === id);
    const on = !live || at === i;
    return (
      <section
        key={id}
        id={live ? undefined : anchor(id)}
        data-slide={id}
        className={`landing-slide company-slide is-${id} ${on ? 'is-on' : ''} ${live && i < at ? 'is-passed' : ''}`}
        aria-labelledby={`company-${id}-title`}
      >
        {copy && <div className="landing-copy">{copy}</div>}
        <div className="landing-scene" data-testid={`company-scene-${id}`}>
          {scene}
        </div>
      </section>
    );
  };

  const slides = [
    slide(
      'wisdom',
      null,
      // the logo and the slogan under it, the whole width (the slogan is the heading)
      <>
        <h1 id="company-wisdom-title" className="sr-only">
          {t('company.title')} · {t('company.slogan')}
        </h1>
        <figure className="jesl-morph">
          <JeseulMark height={164} label={t('company.logo')} />
          <figcaption className="jesl-slogan">{t('company.slogan')}</figcaption>
        </figure>
      </>,
    ),
    slide(
      'purpose',
      null,
      <div className="company-purpose">
        <h2 id="company-purpose-title" className="sr-only">{t('company.section.purpose')}</h2>
        <dl>
          <dt className="landing-mono">{t('company.vision')}</dt>
          <dd>{t('company.vision.text')}</dd>
          <dt className="landing-mono">{t('company.mission')}</dt>
          <dd>{t('company.mission.text')}</dd>
        </dl>
      </div>,
    ),
    SHOW_VALUES && slide(
      'values',
      <>
        <h2 id="company-values-title" className="landing-title">
          {t('company.values.title')}
        </h2>
        <p className="landing-lead">{t('company.values.lead')}</p>
      </>,
      <ol className="company-values" data-testid="company-values">
        {VALUES.map((v, i) => {
          const Icon = ICON[v.icon];
          return (
            <li key={v.title}>
              <span className="company-value-no landing-mono">{String(i + 1).padStart(2, '0')}</span>
              <Icon aria-hidden="true" />
              <span className="company-value-words">
                <b>{t(v.title)}</b>
                {t(v.body)}
              </span>
            </li>
          );
        })}
      </ol>,
    ),
    slide(
      'partners',
      <>
        <h2 id="company-partners-title" className="landing-title">
          {t('company.partners.title')}
        </h2>
        <p className="landing-lead">{t('company.partners.lead')}</p>
      </>,
      // clients are on hold (user, 2026-12-05 — "고객은 잠시 보류"): the partners only, by name
      <div className="company-partners" data-testid="company-partners">
        <p className="landing-mono company-partners-label">{t('company.partners.label')}</p>
        <ul aria-label={t('company.partners.label')}>
          {SITE.partners.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>,
    ),
  ];

  return (
    <main className="landing company" data-mode={mode} data-section={active} data-testid="site-company">
      <SiteHeader />
      <nav className="landing-progress" aria-label={t('company.nav')}>
        <ol>
          {COMPANY_SECTIONS.map((s, i) => {
            const on = live && at === i;
            return (
              <li key={s.id}>
                <a href={`#${anchor(s.id)}`} onClick={go(s.id)} aria-current={on ? 'step' : undefined} className={on ? 'is-on' : ''}>
                  <span className="landing-progress-mark" aria-hidden="true" />
                  <span className="landing-progress-label">{t(s.label)}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
      {live ? (
        // the pinned stage, as the landing's: one screen of scroll per section, each anchor where its share starts
        <div className="landing-flow" style={{ '--track': COMPANY_SECTIONS.length } as CSSProperties} data-testid="company-track">
          {COMPANY_SECTIONS.map((s, i) => (
            <span key={s.id} id={anchor(s.id)} className="landing-stop" style={{ top: `${i * 100}svh` }} aria-hidden="true" />
          ))}
          <div className="landing-pin">
            <div className="landing-grid" aria-hidden="true">
              <span />
              <span />
            </div>
            {slides}
          </div>
        </div>
      ) : (
        <div className="landing-stack">{slides}</div>
      )}
      <SiteFooter className="landing-footer" />
    </main>
  );
}
