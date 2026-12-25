// The one top bar of every marketing page (2026-12-05 — user: "gnb도 모든 페이지 통일"): the agenxy logo
// with the family sites (FamilyMenu), the 개발자 menu (DevMenu, 2026-12-20), 상담/데모 문의 (the request modal) and 로그인 (the login modal); the language floats in the right margin
// (LocaleFloat). Fixed, see-through, its
// hairline from the top of the page (landing.css `.landing-top`). The logo reloads `/` at its top.
// `SitePage` is the frame of every page but the landing: this bar, the page's two edge lines (the same
// `--landing-w` as the landing's grid — "레이아웃 나누는 선들도 모든 페이지 통일"; down to the footer, whose line
// runs the whole width), the page, the footer.
import { useState, type MouseEvent, type ReactNode } from 'react';
import { Link, useHref } from 'react-router-dom';
import { useI18n } from '../i18n';
import { BrandMark } from './BrandMark';
import { DevMenu, type MenuGroup } from './DevMenu';
import { FamilyMenu } from './FamilyMenu';
import { catalog } from './messages/catalog';
import { useInquiry } from './Inquiry';
import { useLogin } from './LoginModal';
import { LocaleFloat } from './LocaleFloat';
import { SiteFooter } from './SiteFooter';

/** The logo's click: reload `/` at its top (no hash, no restored scroll). */
export function toTop(e: MouseEvent<HTMLAnchorElement>) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // a new tab keeps the link's default
  e.preventDefault();
  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  // the link's own address: `/`, or the language's home (`/en`)
  const home = e.currentTarget.getAttribute('href') ?? '/';
  if (window.location.pathname === home && !window.location.hash) window.location.reload();
  else window.location.assign(home);
}

export function SiteHeader() {
  const { t, locale } = useI18n();
  const openInquiry = useInquiry();
  const openLogin = useLogin();
  const [menu, setMenu] = useState<MenuGroup | null>(null);
  const home = useHref('/');
  return (
    <>
    <header className="landing-top" data-testid="site-header">
      <div className="landing-top-inner">
        <div className="landing-brand">
          {/* 2026-12-05 (user: "gnb에서 로고 클릭하면 새로고침해서 맨 위로 이동"): a real reload of `/`, landing at
              the top — the hash goes and the browser's scroll restore is switched off for it */}
          <FamilyMenu>
            <a href={home} onClick={toTop} data-testid="landing-home">
              <BrandMark />
            </a>
          </FamilyMenu>
        </div>
        {/* 2026-12-20 (user: "로고 오른쪽에 개발자/Developers 메뉴"): the docs and the changelog */}
        <nav className="landing-nav" aria-label={t('dev.nav')}>
          <DevMenu group="products" active={menu} setActive={setMenu} />
          <DevMenu group="solutions" active={menu} setActive={setMenu} />
          <Link reloadDocument className="dev-menu-toggle" to="/pricing">{catalog['/pricing'][locale][0]}</Link>
          <DevMenu group="developers" active={menu} setActive={setMenu} />
        </nav>
        <div className="landing-top-actions">
          {/* 2026-12-07 (user: "데모 체험 버튼 라벨 '상담/데모 문의'로 바꾸고, 버튼 클릭하면 문의하기 모달 띄워. 로그인
              버튼 클릭하면 로그인 모달"): both open a modal over the page */}
          <button type="button" className="btn is-primary landing-top-cta" onClick={() => openInquiry({ source: 'site_header' })} data-testid="header-inquiry">
            {t('landing.cta.demo')}
          </button>
          <button type="button" className="btn landing-top-cta" onClick={() => openLogin()} data-testid="header-login">
            {t('landing.cta.login')}
          </button>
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
