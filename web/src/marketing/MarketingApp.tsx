import { observeNavigation } from '../marketing/analytics';
// The marketing site's pages (decision 62 — the landing and the logins are for outside visitors):
// `/` the landing · `/login` the login router (company code + ID → that company's server) ·
// `/login/help` its neutral page · `/demo` the demo login · `/company` the company page and `/terms` the terms of use (2026-12-05) · `/docs/<chapter>` the manual and `/changelog` (2026-12-20) · `/privacy` the privacy policy (`/policy`
// redirects there — the user keeps the address /privacy, 2026-11-14). No app shell, no engine API. Company servers do not serve
// these: their `/` is their own login (App.tsx, C62).
import { type ComponentType, lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n';
import { Landing } from '../landing/Landing';
import { catalogPaths } from './messages/catalog';
import { TechnicalDocs } from './TechnicalDocs';
import { CatalogPage } from './CatalogPage';
import { Company } from './Company';
import { DemoLogin } from './DemoLogin';
import { InquiryProvider } from './Inquiry';
import { LoginProvider } from './LoginModal';
import { LoginHelp, LoginRouter } from './LoginRouter';
import './messages';
import { PAGE_WORDS } from './messages/seo';
import { SITE } from './messages/site';
import { NotFound } from './NotFound';
import { Policy } from './Policy';
import { MAIN_PAGES } from './routes';
import { Terms } from './Terms';

// the developer pages carry the whole manual and changelog — their own chunk (2026-12-20)
type DevPages = typeof import('./dev/DevPages');
let loaded: DevPages | undefined;
/** Load that chunk ahead of the first render: the page is then drawn at once, with no empty splash in
 * between — in the pre-render (prerender.tsx) and over the pre-rendered page (main.tsx). */
export const loadDevPages = async () => (loaded = await import('./dev/DevPages'));
const later: Record<keyof DevPages, ComponentType> = {
  Docs: lazy(() => loadDevPages().then((m) => ({ default: m.Docs }))),
  Changelog: lazy(() => loadDevPages().then((m) => ({ default: m.Changelog }))),
};
function Dev({ page }: { page: keyof DevPages }) {
  const Page = loaded?.[page] ?? later[page];
  return (
    <Suspense fallback={<div className="splash" />}>
      <Page />
    </Suspense>
  );
}

/** The tab's title follows a move inside the site (the first page's is in its HTML; the developer
 * pages set their own). */
function PageTitle() {
  const { locale } = useI18n();
  const { pathname } = useLocation();
  useEffect(() => {
    const page = MAIN_PAGES.find((p) => p === pathname);
    if (page) document.title = PAGE_WORDS[locale][page].title;
    else if (!pathname.startsWith(SITE.docsPath)) document.title = SITE.brand;
  }, [locale, pathname]);
  return null;
}

export function MarketingApp() {
  useEffect(observeNavigation, []);
  return (
    <InquiryProvider>
      <LoginProvider>
      <PageTitle />
      <Routes>
        <Route index element={<Landing />} />
        {catalogPaths.map(path => <Route key={path} path={path.slice(1)} element={<CatalogPage path={path} />} />)}
        <Route path="login" element={<LoginRouter />} />
        <Route path="login/help" element={<LoginHelp />} />
        <Route path="demo" element={<DemoLogin />} />
        <Route path="company" element={<Company />} />
        <Route path="terms" element={<Terms />} />
        <Route path="privacy" element={<Policy />} />
        <Route path="developers" element={<TechnicalDocs />} />
        <Route path="docs" element={<Dev page="Docs" />} />
        <Route path="docs/:slug" element={<Dev page="Docs" />} />
        <Route path="changelog" element={<Dev page="Changelog" />} />
        <Route path="policy" element={<Navigate to={SITE.policyPath} replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </LoginProvider>
    </InquiryProvider>
  );
}
