// The one top bar of every marketing page (2026-12-05 — user: "gnb도 모든 페이지 통일"): the agenxy logo
// with the family sites (FamilyMenu), the demo and the login; the language floats in the right margin
// (LocaleFloat). Fixed, see-through, its
// hairline from the top of the page (landing.css `.landing-top`). The logo reloads `/` at its top.
// `SitePage` is the frame of every page but the landing: this bar, the page's two edge lines (the same
// `--landing-w` as the landing's grid — "레이아웃 나누는 선들도 모든 페이지 통일"; down to the footer, whose line
// runs the whole width), the page, the footer.
import type { MouseEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { BrandMark } from './BrandMark';
import { FamilyMenu } from './FamilyMenu';
import { LocaleFloat } from './LocaleFloat';
import { SiteFooter } from './SiteFooter';

const DEMO = '/demo';
const LOGIN = '/login';

/** The logo's click: reload `/` at its top (no hash, no restored scroll). */
export function toTop(e: MouseEvent<HTMLAnchorElement>) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // a new tab keeps the link's default
  e.preventDefault();
  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  if (window.location.pathname === '/' && !window.location.hash) window.location.reload();
  else window.location.assign('/');
}

export function SiteHeader() {
  const { t } = useI18n();
  return (
    <>
    <header className="landing-top" data-testid="site-header">
      <div className="landing-top-inner">
        <p className="landing-brand">
          {/* 2026-12-05 (user: "gnb에서 로고 클릭하면 새로고침해서 맨 위로 이동"): a real reload of `/`, landing at
              the top — the hash goes and the browser's scroll restore is switched off for it */}
          <FamilyMenu>
            <a href="/" onClick={toTop} data-testid="landing-home">
              <BrandMark />
            </a>
          </FamilyMenu>
        </p>
        <div className="landing-top-actions">
          <Link className="btn is-primary landing-top-cta" to={DEMO}>
            {t('landing.cta.demo')}
          </Link>
          <Link className="btn landing-top-cta" to={LOGIN}>
            {t('landing.cta.login')}
          </Link>
        </div>
      </div>
    </header>
    {/* the language: a floating button in the right margin (LocaleFloat.tsx) */}
    <LocaleFloat />
    </>
  );
}

/** A marketing page that is not the landing: the top bar, the edge lines, the page, the footer. */
export function SitePage({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`site-page ${className}`.trim()}>
      <SiteHeader />
      <div className="site-page-body">{children}</div>
      <SiteFooter />
    </div>
  );
}
