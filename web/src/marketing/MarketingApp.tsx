// The marketing site's pages (decision 62 — the landing and the logins are for outside visitors):
// `/` the landing · `/login` the login router (company code + ID → that company's server) ·
// `/login/help` its neutral page · `/demo` the demo login · `/company` the company page and `/terms` the terms of use (2026-12-05) · `/privacy` the privacy policy (`/policy`
// redirects there — the user keeps the address /privacy, 2026-11-14). No app shell, no engine API. Company servers do not serve
// these: their `/` is their own login (App.tsx, C62).
import { Navigate, Route, Routes } from 'react-router-dom';
import { Landing } from '../landing/Landing';
import { Company } from './Company';
import { DemoLogin } from './DemoLogin';
import { InquiryProvider } from './Inquiry';
import { LoginProvider } from './LoginModal';
import { LoginHelp, LoginRouter } from './LoginRouter';
import './messages';
import { SITE } from './messages/site';
import { Policy } from './Policy';
import { Terms } from './Terms';

export function MarketingApp() {
  return (
    <InquiryProvider>
      <LoginProvider>
      <Routes>
        <Route index element={<Landing />} />
        <Route path="login" element={<LoginRouter />} />
        <Route path="login/help" element={<LoginHelp />} />
        <Route path="demo" element={<DemoLogin />} />
        <Route path="company" element={<Company />} />
        <Route path="terms" element={<Terms />} />
        <Route path="privacy" element={<Policy />} />
        <Route path="policy" element={<Navigate to={SITE.policyPath} replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </LoginProvider>
    </InquiryProvider>
  );
}
