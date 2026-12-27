// The marketing build's entry (`vite build --mode marketing` → marketing/public, decision 62).
// /demo/app/… is the demo itself (src/demo, 2026-11-13): the customer web's screens under their own
// router (basename /demo/app), loaded on its own — the landing never downloads it.
import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { LucideProvider } from 'lucide-react';
import { BrowserRouter } from 'react-router-dom';
import { I18nProvider, rememberLocale } from '../i18n';
import { ICON_DEFAULTS } from '../icons';
import { LocaleHint } from './LocaleHint';
import { loadDevPages, MarketingApp } from './MarketingApp';
import { isPrivatePath, splitLocale } from './routes';
import { enableThemeTransitions } from '../theme';
import '../styles/tokens.css';
import '../styles/global.css';
import '../styles/Workspace.css';
import '../styles/views.css';
import '../styles/OfficeView.css';
import '../styles/app.css';
import '../styles/design.css';
import '../styles/site.css';

const DemoApp = lazy(() => import('../demo/DemoApp'));
const DEMO_APP = '/demo/app';
const inDemo = window.location.pathname === DEMO_APP || window.location.pathname.startsWith(`${DEMO_APP}/`);
document.body.classList.toggle('is-product-demo', inDemo);

// The address says the language (PRD v2.1.2 S2: `/en/…`, `/zh/…`, no prefix = ko), and the router's
// basename carries the prefix so every link keeps it. The login and the demo without a prefix — where
// the Worker's redirects land — and the demo app keep the language last chosen on this device.
const { locale, prefix, path } = splitLocale(window.location.pathname);
const isPrivate = isPrivatePath(path);
if (prefix && isPrivate) rememberLocale(locale); // the demo app opens in the same language
const fixed = inDemo || (isPrivate && !prefix) ? undefined : locale;

enableThemeTransitions();

// The public pages arrive already drawn (scripts/prerender.mjs). The first render replaces that HTML
// in one go rather than hydrating it: the landing's layout depends on the screen, WebGL and motion
// settings, which the build cannot know. The developer pages' chunk is loaded first, so their
// text stays up until the same text takes over.
if (!inDemo && /^\/(docs|changelog)(\/|$)/.test(path)) await loadDevPages();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider locale={fixed}>
      <LucideProvider {...ICON_DEFAULTS}>
        {inDemo ? (
          <BrowserRouter basename={DEMO_APP}>
            <Suspense fallback={<div className="splash" />}>
              <DemoApp />
            </Suspense>
          </BrowserRouter>
        ) : (
          <BrowserRouter basename={prefix || '/'}>
            <MarketingApp />
            <LocaleHint />
          </BrowserRouter>
        )}
      </LucideProvider>
    </I18nProvider>
  </StrictMode>,
);
