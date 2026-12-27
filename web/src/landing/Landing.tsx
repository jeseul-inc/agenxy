import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import penguinStill from '../../../identity/character/landing-penguin.webp';
import { scrollLocked } from '../components/scrollLock';
import { useI18n, type MessageKey } from '../i18n';
import { ICON } from '../icons';
import { hasWebGL, isMobile, prefersReducedMotion, webglForcedOff } from '../office/OfficeStage';
import { useTheme } from '../theme';
import { AskAct, DOMAIN_ICON, GapAct, PricingAct, ScrollAct, SignAct, StandAct, WorkflowAct } from './Acts';
import { SmoothScroll, wheelPixels } from './smooth';
import { Faq } from '../marketing/Faq';
import { useInquiry } from '../marketing/Inquiry';
import { useLogin } from '../marketing/LoginModal';
import { SiteFooter } from '../marketing/SiteFooter';
import { SiteHeader } from '../marketing/SiteHeader';
import '../marketing/messages';
import { useTeamModal } from './LandingOrgChart';
import type { Pointer } from './MascotCanvas';
import { MascotStage } from './MascotStage';
import { firstStop, MOVED_ANCHORS, SECTIONS, sectionAnchor, STOPS, type SectionId } from './sections';
import { DOMAINS, WORKFLOW_EXAMPLES } from './workflows';
import { resetClock, startAct } from './clock';
import { STEP_SETTLE_MS, STEP_STARTS, stepFor, TRACK_LEN } from './scene';
import '../styles/landing.css';

export type LandingMode = 'live' | 'static';

/** The marketing site's pages (MarketingApp). */
export const LOGIN = '/login';
export const DEMO = '/demo';

/** Desktop minimum. Compact phones have a separate layout in landing.css. */
export const MIN_STAGE_HEIGHT = 600;

/** The pre-render (PRD v2.1.2 S1) has no window: it draws the page most visitors get, the live one. */
const SERVER = typeof window === 'undefined';

function viewportFits(mobile: boolean) {
  if (SERVER) return true;
  const { innerWidth: width, innerHeight: height } = window;
  return height >= MIN_STAGE_HEIGHT || (mobile && height >= (width >= 560 ? 320 : 480));
}

function viewport() {
  const mobile = isMobile();
  return { mobile, fits: viewportFits(mobile), reduced: prefersReducedMotion() };
}

/**
 * Which stop is up (native scroll is the truth — the pinned stage, 2026-11-30): the last stop whose
 * anchor in the track the page has reached (scene.ts `stepFor`). The stage changes at most once per
 * `STEP_SETTLE_MS`, the last change always coming through: a fast flick lands on where it stops
 * instead of flashing every stop on the way (and whatever was playing is cut off — clock.ts).
 */
function useStep(enabled: boolean) {
  const [step, setStep] = useState(0);
  const [inFaq, setInFaq] = useState(false);
  useEffect(() => {
    let frame = 0;
    let timer = 0;
    let shown = -1;
    let at = -Infinity;
    const show = (i: number) => {
      timer = 0;
      if (i === shown) return;
      shown = i;
      at = performance.now();
      setStep(i);
    };
    const measure = () => {
      frame = 0;
      const faq = document.getElementById('faq')?.getBoundingClientRect();
      setInFaq(!!faq?.height && faq.top <= window.innerHeight * 0.48);
      if (!enabled) return;
      const tops = STOPS.map((s) => document.getElementById(s.anchor)?.getBoundingClientRect().top ?? Infinity);
      const i = stepFor(tops);
      if (timer) window.clearTimeout(timer);
      timer = 0;
      if (i === shown) return;
      const wait = at + STEP_SETTLE_MS - performance.now();
      if (wait <= 0) show(i);
      else timer = window.setTimeout(() => show(i), wait);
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
      if (timer) window.clearTimeout(timer);
      resetClock();
    };
  }, [enabled]);
  return { step, inFaq };
}

const inDialog = (target: EventTarget | null) =>
  target instanceof Element && !!target.closest('[role="dialog"], [role="alertdialog"]');

/**
 * The live landing's scroll (2026-11-24): native, never held — the wheel is only smoothed (smooth.ts,
 * like the reference's Lenis), touch · keys · the scrollbar are the browser's. `to(y)` glides there
 * (the section names, the workflow tabs).
 */
function useSmoothScroll(enabled: boolean) {
  const smooth = useRef<SmoothScroll | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const s = new SmoothScroll({
      now: () => performance.now(),
      scrollY: () => window.scrollY,
      maxY: () => document.documentElement.scrollHeight - window.innerHeight,
      scrollTo: (y) => window.scrollTo({ top: y, left: 0, behavior: 'instant' }),
      frame: (cb) => requestAnimationFrame(cb),
      cancel: (id) => cancelAnimationFrame(id),
    });
    smooth.current = s;
    const onWheel = (e: WheelEvent) => {
      // pinch-zoom, sideways, a modal or anything that scrolls on its own keeps the wheel
      if (e.ctrlKey || scrollLocked() || inDialog(e.target) || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (!e.cancelable) return;
      e.preventDefault();
      s.wheel(wheelPixels(e, window.innerHeight));
    };
    const onScroll = () => s.sync();
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll);
      s.stop();
      smooth.current = null;
    };
  }, [enabled]);
  return smooth;
}

type Point = { icon: keyof typeof ICON; title: MessageKey; body: MessageKey };

/** 문제: what general-purpose AI does not do — know the company, carry the work on, stop where it must. */
const PROBLEM_POINTS: Point[] = [
  { icon: 'org', title: 'landing.problem.point1.title', body: 'landing.problem.point1.body' },
  { icon: 'workflows', title: 'landing.problem.point2.title', body: 'landing.problem.point2.body' },
  { icon: 'warn', title: 'landing.problem.point3.title', body: 'landing.problem.point3.body' },
];

/** 지금: what is at stake — competitors who started, a gap that keeps growing, the chance now. No numbers. */
const NOW_POINTS: Point[] = [
  { icon: 'growth', title: 'landing.now.point1.title', body: 'landing.now.point1.body' },
  { icon: 'schedule', title: 'landing.now.point2.title', body: 'landing.now.point2.body' },
  { icon: 'forward', title: 'landing.now.point3.title', body: 'landing.now.point3.body' },
];

function Points({ points }: { points: Point[] }) {
  const { t } = useI18n();
  return (
    <ul className="landing-points">
      {points.map((p) => {
        const Icon = ICON[p.icon];
        return (
          <li key={p.title}>
            <Icon />
            <span>
              <b>{t(p.title)}</b>
              {t(p.body)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Restore direct links after the prerendered page becomes the pinned landing. */
function restoreAnchor() {
  const hash = window.location.hash.slice(1);
  const to = MOVED_ANCHORS[hash] ?? hash;
  if (to !== 'faq' && !STOPS.some((st) => st.anchor === to)) return;
  if (to !== hash) window.history.replaceState(null, '', `#${to}`);
  const el = document.getElementById(to);
  if (!el) return;
  const offset = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, left: 0, behavior: 'instant' });
}

/**
 * The landing (`/`, outside the shell — DESIGN.md `## 랜딩`, PRD v2.1.0 §3.5): a pinned stage, one
 * screen high, the section names at the left edge. Six sections (decision 61, the story re-cut
 * 2026-11-14): 시작 (who it is for — small businesses in logistics, commerce and IT services — and the
 * promise: an AI team built for the company, the owner approving) · 왜 지금 (paying for AI without
 * putting it to work, and the gap to the competitors who do — a picture, no numbers) · AI 팀 (the
 * solution: a team shaped to the company, beside its people, who decide) · 워크플로우 (the old
 * 맡기기 folded in: one line to Chief → split → the agents → stops for approval; three examples, one
 * stop each, each tied to a domain) · 가격 (from ₩6,000,000 for a 3-month build, the call free, an
 * exact quote on request) · 문의 (the last card). Each section is the message on one side and, on
 * the other, one picture that carries its point with a few words; the 3D penguin walks to a spot by
 * it and acts on it (waves from behind the company card, points at the gap, peeks over the scroll,
 * types the workflow request in, points at the build price, waves from behind the last card). The
 * stage is pinned (2026-11-30 — like the reference's scale-up system): the screen holds still while
 * the page scrolls through a track, each stop owning its share of the scroll; reaching one swaps the
 * stage on time — the message leaves upward and the next rises in from below, the picture fades out
 * and the next fades in, and the penguin walks to that section's spot inside the same frame and plays
 * its act. Scrolling back plays it the other way (the message comes down from above). The workflows
 * are three stops. Phones keep the scroll track even if the GPU fails. Reduced motion
 * and very small viewports get stacked sections with a still from the production model. The landing is the marketing site's only (decision 62 — customer servers open
 * on their login): 데모 체험 (primary, `/demo`) and 로그인 (`/login`, the login router) in the top
 * bar (beside the language select, no label) and the last section (no longer the first — 2026-12-05); the price section's
 * button and the line under the last card open the request modal. No arrows. The site footer
 * (대표 · email · 개인정보처리방침, 2026-11-14) follows the last section.
 */
export function Landing() {
  const { t } = useI18n();
  const openInquiry = useInquiry();
  const openLogin = useLogin();
  const { theme } = useTheme();
  const [{ mobile, fits, reduced }, setViewport] = useState(viewport);
  const [graphics, setGraphics] = useState(() => SERVER || (!webglForcedOff() && hasWebGL()));
  const live = fits && !reduced && (mobile || graphics);
  const mode: LandingMode = live ? 'live' : 'static';
  const render3d = live && graphics;
  const [ready, setReady] = useState(false);
  const [touch] = useState(() => !SERVER && !!window.matchMedia?.('(hover: none)').matches);
  const acting = render3d && ready;
  const { step, inFaq } = useStep(live);
  const [contents, setContents] = useState(false);
  const stop = live ? STOPS[step] : STOPS[0];
  const active: SectionId = stop.section;
  // the section (and example) that arrives starts its act's clock (clock.ts) — on time, not by scroll
  useEffect(() => {
    if (live) startAct(stop.section, stop.sub);
  }, [live, stop.section, stop.sub]);
  const fail = useCallback(() => setGraphics(false), []);
  const onReady = useCallback(() => setReady(true), []);
  const smooth = useSmoothScroll(live);
  const team = useTeamModal();
  useEffect(restoreAnchor, []);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const update = () => {
      const next = viewport();
      setViewport((prev) =>
        prev.fits === next.fits && prev.mobile === next.mobile && prev.reduced === next.reduced ? prev : next,
      );
    };
    mq?.addEventListener?.('change', update);
    window.addEventListener('resize', update);
    return () => {
      mq?.removeEventListener?.('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  useEffect(() => {
    if (!render3d) setReady(false);
  }, [render3d]);

  const pointer = useRef<Pointer | null>(null);
  useEffect(() => {
    if (!live) return;
    const on = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      // client px — the canvas measures it from wherever the penguin's head is
      pointer.current = { x: e.clientX, y: e.clientY };
    };
    const reset = () => (pointer.current = null);
    window.addEventListener('pointermove', on, { passive: true });
    document.addEventListener('pointerleave', reset);
    return () => {
      window.removeEventListener('pointermove', on);
      document.removeEventListener('pointerleave', reset);
    };
  }, [live]);

  const stage = useRef<HTMLDivElement>(null);

  /** Glide to stop `i` (the section names, the workflow tabs) — the hash stays for the back button. */
  const goTo = useCallback(
    (i: number, preview = false) => {
      const s = smooth.current;
      const el = document.getElementById(STOPS[i].anchor);
      if (!s || !el) return;
      const hash = `#${STOPS[i].anchor}`;
      if (preview) window.history.replaceState(window.history.state, '', hash);
      else if (window.location.hash !== hash) window.history.pushState(null, '', hash);
      s.to(el.getBoundingClientRect().top + window.scrollY);
    },
    [smooth],
  );
  const onProgress = (i: number) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (!smooth.current || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    goTo(i);
  };
  const workflowsAt = firstStop('workflows');

  // the two buttons (PRD §3.5.2 rev10; 2026-12-07 — 상담/데모 문의 opens the request modal, 로그인 the
  // login modal with its 서비스 · 데모 tabs), in the top bar and the last section
  const demo = (cls: string) => (
    <button type="button" className={cls} onClick={() => openInquiry({ source: 'landing_start' })}>
      {t('landing.cta.demo')}
    </button>
  );
  const login = (cls: string) => (
    <button type="button" className={cls} onClick={() => openLogin()}>
      {t('landing.cta.login')}
    </button>
  );

  const slide = (id: SectionId, copy: ReactNode, act: ReactNode) => {
    const on = !live || active === id;
    // live: every slide sits in the one pinned stage; the ones passed wait above (their message left
    // upward), the ones ahead below (theirs rises in from there) — landing.css
    const passed = live && SECTIONS.findIndex((s) => s.id === id) < SECTIONS.findIndex((s) => s.id === active);
    const section = SECTIONS.find((s) => s.id === id)!;
    return (
      <section
        key={id}
        id={live ? undefined : sectionAnchor(id)}
        data-slide={id}
        data-act={section.act}
        className={`landing-slide is-${id} ${on ? 'is-on' : ''} ${passed ? 'is-passed' : ''}`}
        aria-labelledby={`landing-${id}-title`}
      >
        <div className="landing-copy">{copy}</div>
        <div className="landing-scene" data-testid={`landing-scene-${id}`}>
          {id === 'contact' && (
            <div className="contact-orbit" aria-hidden="true">
              <i />
              <i />
              <i />
              <ICON.report size={20} />
              <ICON.commerce size={20} />
              <ICON.draft size={20} />
            </div>
          )}
          {act}
        </div>
      </section>
    );
  };

  // keyboard (2026-11-30): a slide that is not up is see-through but still in the page — tabbing into
  // it scrolls the track to its stop, so the stage shows what has the focus
  const onFocus = (e: FocusEvent<HTMLDivElement>) => {
    const sl = (e.target as Element).closest?.('[data-slide]') as HTMLElement | null;
    const id = sl?.dataset.slide as SectionId | undefined;
    if (!id || id === active) return;
    const el = document.getElementById(STOPS[firstStop(id)].anchor);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, left: 0, behavior: 'instant' });
  };

  const isOn = (id: SectionId) => live && active === id;
  const slides = [
    slide(
      'hero',
      <>
        <p className="landing-mono landing-eyebrow">{t('landing.hero.eyebrow')}</p>
        <h1 id="landing-hero-title" className="landing-display">
          {t('landing.hero.title')}
        </h1>
        {/* no buttons here since 2026-12-05 (user: "hero 섹션에서 cta 버튼 제거") — the top bar has both */}
        <p className="landing-lead">{t('landing.hero.lead')}</p>
      </>,
      render3d ? (
        <StandAct on={isOn('hero')} acting={acting} />
      ) : (
        <div className="landing-static-mascot" aria-hidden="true" data-testid="landing-static-mascot">
          <img src={penguinStill} alt="" height={240} />
        </div>
      ),
    ),
    slide(
      'problem',
      <>
        <h2 id="landing-problem-title" className="landing-title">
          {t('landing.problem.title')}
        </h2>
        <p className="landing-lead">{t('landing.problem.lead')}</p>
        <Points points={PROBLEM_POINTS} />
      </>,
      <AskAct on={isOn('problem')} acting={acting} />,
    ),
    slide(
      'now',
      <>
        <h2 id="landing-now-title" className="landing-title">
          {t('landing.now.title')}
        </h2>
        <p className="landing-lead">{t('landing.now.lead')}</p>
        <Points points={NOW_POINTS} />
      </>,
      <GapAct on={isOn('now')} acting={acting} />,
    ),
    slide(
      'org',
      <>
        <h2 id="landing-org-title" className="landing-title">
          {t('landing.org.title')}
        </h2>
        <p className="landing-lead">{t('landing.org.lead')}</p>
        {/* the team shaped to the business (2026-11-14 — "업종은 AI 팀 섹션에서 다뤄"): what each kind hands over */}
        <ul className="landing-points landing-domain-lines" data-testid="landing-domain-lines">
          {DOMAINS.map((d) => {
            const Icon = ICON[DOMAIN_ICON[d]];
            return (
              <li key={d} data-domain={d}>
                <Icon />
                <span>
                  <b>{t(`landing.domain.${d}`)}</b>
                  {t(`landing.org.domain.${d}`)}
                </span>
              </li>
            );
          })}
        </ul>
        <button type="button" className="btn landing-org-all" onClick={() => team.open(null)}>
          <ICON.team />
          {t('landing.team.all')}
        </button>
      </>,
      <ScrollAct on={isOn('org')} acting={acting} onOpen={team.open} />,
    ),
    slide(
      'workflows',
      <>
        <h2 id="landing-workflows-title" className="landing-title">
          {t('landing.workflows.title')}
        </h2>
        <p className="landing-lead">{t('landing.workflows.lead')}</p>
        <p className="landing-aside">
          {t('landing.workflows.examples')} {t('landing.workflows.note')}
        </p>
      </>,
      <WorkflowAct
        on={isOn('workflows')}
        acting={acting}
        stacked={!live}
        onPick={(i, preview) => goTo(workflowsAt + i, preview)}
      />,
    ),
    slide(
      'pricing',
      <>
        <h2 id="landing-pricing-title" className="landing-title">
          {t('landing.pricing.title')}
        </h2>
        <p className="landing-lead">{t('landing.pricing.lead')}</p>
        <div className="landing-ctas">
          <button
            type="button"
            className="btn is-primary landing-cta"
            onClick={() => openInquiry({ source: 'pricing' })}
          >
            {t('landing.pricing.cta')}
          </button>
        </div>
      </>,
      <PricingAct on={isOn('pricing')} acting={acting} />,
    ),
    slide(
      'contact',
      <>
        <h2 id="landing-contact-title" className="landing-title">
          {t('landing.start.title')}
        </h2>
        <p className="landing-lead">{t('landing.start.lead')}</p>
      </>,
      <SignAct
        on={isOn('contact')}
        acting={acting}
        cta={
          <div className="landing-final">
            <div className="landing-final-actions">
              {demo('btn is-primary is-large landing-final-cta')}
              {login('btn is-large landing-final-login')}
            </div>
            <button
              type="button"
              className="landing-apply-link"
              onClick={() => openInquiry({ source: 'landing_start' })}
            >
              {t('landing.apply.open')}
            </button>
          </div>
        }
      />,
    ),
  ];

  return (
    <main className="landing" data-mode={mode} data-section={inFaq ? 'faq' : active}>
      <SiteHeader />

      <nav
        className="landing-progress home-progress"
        aria-label={t('landing.nav')}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setContents(false);
            e.currentTarget.querySelector('button')?.focus();
          }
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setContents(false);
        }}
      >
        <button
          type="button"
          className="home-index-toggle"
          aria-controls="home-index"
          aria-expanded={contents}
          onClick={() => setContents(!contents)}
        >
          <ICON.tasks size={19} />
          <span>{t('landing.nav')}</span>
        </button>
        <ol id="home-index" onClick={() => setContents(false)}>
          {SECTIONS.map((s) => {
            const i = firstStop(s.id);
            const on = !inFaq && live && active === s.id;
            return (
              <li key={s.id}>
                <a
                  href={`#${STOPS[i].anchor}`}
                  onClick={onProgress(i)}
                  aria-current={on ? 'step' : undefined}
                  className={on ? 'is-on' : ''}
                >
                  <span className="landing-progress-mark" aria-hidden="true" />
                  <span className="landing-progress-label">{t(s.label)}</span>
                </a>
                {s.id === 'workflows' && (
                  <ol className="landing-progress-stops">
                    {WORKFLOW_EXAMPLES.map((w, sub) => {
                      const here = on && stop.sub === sub;
                      return (
                        <li key={w.id}>
                          <a
                            href={`#${STOPS[i + sub].anchor}`}
                            onClick={onProgress(i + sub)}
                            aria-label={t(w.name)}
                            aria-current={here ? 'step' : undefined}
                            className={here ? 'is-on' : ''}
                          >
                            <span className="landing-progress-dot" aria-hidden="true" />
                          </a>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </li>
            );
          })}
          <li>
            <a
              href="#faq"
              aria-current={inFaq ? 'step' : undefined}
              className={inFaq ? 'is-on' : ''}
              onClick={(e) => {
                const faq = document.getElementById('faq');
                if (!faq || !smooth.current || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
                  return;
                e.preventDefault();
                window.history.pushState(null, '', '#faq');
                smooth.current.to(
                  faq.getBoundingClientRect().top +
                    window.scrollY -
                    (parseFloat(getComputedStyle(faq).scrollMarginTop) || 0),
                );
              }}
            >
              <span className="landing-progress-mark" aria-hidden="true" />
              <span className="landing-progress-label">{t('landing.faq.title')}</span>
            </a>
          </li>
        </ol>
      </nav>

      {live ? (
        // the pinned stage (2026-11-30): a track `TRACK_LEN` screens of scroll long, the stage sticky at
        // its top; each stop's anchor sits where its share of the scroll starts (scene.ts STEP_STARTS)
        <div
          className={`landing-flow ${acting ? 'is-acting' : ''}`}
          style={{ '--track': TRACK_LEN } as CSSProperties}
          data-testid="landing-track"
        >
          {STOPS.map((st, i) => (
            <span
              key={st.anchor}
              id={st.anchor}
              className="landing-stop"
              style={{ top: `${(STEP_STARTS[i] * 100).toFixed(2)}svh` }}
              aria-hidden="true"
            />
          ))}
          <div className="landing-pin" ref={stage} onFocus={onFocus}>
            <div className="landing-grid" aria-hidden="true">
              <span />
              <span />
            </div>
            {render3d && (
              <MascotStage
                section={active}
                acting={acting}
                theme={theme}
                mobile={mobile}
                pointer={pointer}
                touch={touch}
                pin={stage}
                onReady={onReady}
                onFail={fail}
              />
            )}
            {slides}
          </div>
        </div>
      ) : (
        <div className="landing-stack">{slides}</div>
      )}
      <Faq />
      <SiteFooter className="landing-footer" />
      {team.modal}
    </main>
  );
}
