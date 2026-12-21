// The demo login (`/demo`, PRD §3.6 · decision 62 · 2026-11-13): one plain form — the email given in the
// request (or an internal ID) and the password — posted to this site's Worker (`POST /api/demo/login`,
// marketing/src/demo.ts), so it works without JavaScript. Success → the demo itself at /demo/app; any
// failure comes back as `?error=1`, one sentence for every kind. Since 2026-12-07 no registration number
// and no country (user: "사업자 번호 받는거 빼자. 데모 로그인에서도 국가 선택이랑 같이 빼. 데모 로그인 라벨에
// 아이디 말고 이메일이라고 하고 서브 텍스트 빼"). `?u=` fills the email (the login router sends the code
// `demo` here); the request modal's completion screen fills it too (router state, else sessionStorage —
// never the password, never in the address). The request line opens the request modal.
import { useEffect, useId, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Mascot } from '../characters/PenguinIcon';
import { useI18n } from '../i18n';
import { ICON } from '../icons';
import { SitePage } from './SiteHeader';
import { isPasswordShape } from '../../../marketing/scripts/lib/password.mjs';
import { DEMO_PREFILL_KEY, useInquiry, type DemoPrefill } from './Inquiry';

export const DEMO_LOGIN_ACTION = '/api/demo/login';
const MAX_ID = 254;

/** What the completion screen left for this page: router state first, else sessionStorage. */
function takePrefill(state: unknown): Partial<DemoPrefill> {
  let saved: unknown = null;
  try {
    const raw = sessionStorage.getItem(DEMO_PREFILL_KEY);
    saved = raw ? JSON.parse(raw) : null;
  } catch {
    saved = null;
  }
  const from = (state && typeof state === 'object' ? state : saved) as Partial<DemoPrefill> | null;
  return { id: typeof from?.id === 'string' ? from.id.slice(0, MAX_ID) : undefined };
}

/** The demo login form: the `/demo` page's card, or the 데모 tab of the login modal (`inModal`: no
 * heading and no line to the company login — the tabs do both). */
export function DemoLoginForm({ prefill, inModal = false }: { prefill: Partial<DemoPrefill>; inModal?: boolean }) {
  const { t } = useI18n();
  const openInquiry = useInquiry();
  const [params] = useSearchParams();
  const failed = params.get('error') === '1';
  const id = prefill.id ?? (params.get('u') ?? '').slice(0, MAX_ID);
  // English letters, digits and symbols only (2026-12-21): Korean typed with the keyboard left on is said
  // at once and stops the form, instead of coming back as a wrong password
  const [notAscii, setNotAscii] = useState(false);
  const hintId = useId();
  const checkPassword = (input: HTMLInputElement) => {
    const bad = input.value.trim() !== '' && !isPasswordShape(input.value.trim());
    input.setCustomValidity(bad ? t('demo.login.passwordAscii') : '');
    setNotAscii(bad);
  };

  return (
    <form className={inModal ? 'site-login-form' : 'auth-card'} method="post" action={DEMO_LOGIN_ACTION} data-testid="demo-form">
      {!inModal && (
        <div className="auth-brand">
          <Mascot size={56} />
          <div>
            <h1>{t('demo.login.title')}</h1>
            <p>{t('demo.login.lead')}</p>
          </div>
        </div>
      )}
      {failed && (
        <p className="form-error" role="alert">
          {t('demo.login.failed')}
        </p>
      )}
      <label className="field">
        <span>{t('demo.login.email')}</span>
        <input name="username" type="text" inputMode="email" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="name@company.com" defaultValue={id} maxLength={MAX_ID} required autoFocus={!inModal && !id} />
      </label>
      <label className="field">
        <span>{t('auth.password')}</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          autoCapitalize="none"
          spellCheck={false}
          required
          autoFocus={!inModal && !!id}
          onChange={(e) => checkPassword(e.currentTarget)}
          aria-invalid={notAscii || undefined}
          aria-describedby={notAscii ? hintId : undefined}
        />
        {notAscii && (
          <small className="inquiry-error" id={hintId} role="alert" data-testid="demo-password-ascii">
            {t('demo.login.passwordAscii')}
          </small>
        )}
      </label>
      <button className="btn is-primary is-block">{t('demo.login.submit')}</button>
      {/* above the request line (2026-12-07 — user: "'데모는 예시 데이터로 움직여요.' 문의 신청 텍스트 위에") */}
      <p className="site-demo-note">
        <ICON.explore size={16} aria-hidden="true" />
        {t('demo.login.note')}
      </p>
      <button type="button" className="landing-apply-link site-apply" onClick={() => openInquiry({ source: 'demo_login' })} data-testid="demo-apply">
        {t('landing.apply.open')}
      </button>
      {!inModal && (
        <p className="auth-hint">
          <Link to="/login">{t('demo.login.customer')}</Link>
        </p>
      )}
    </form>
  );
}

export function DemoLogin() {
  const location = useLocation();
  // a new arrival (the completion screen's button while already here) starts the form again
  const prefill = useMemo(() => takePrefill(location.state), [location.key]); // eslint-disable-line react-hooks/exhaustive-deps
  // read once: a later visit starts empty
  useEffect(() => {
    try {
      sessionStorage.removeItem(DEMO_PREFILL_KEY);
    } catch {
      // nothing kept
    }
  }, [location.key]);
  return (
    <SitePage className="site-auth-page">
      <div className="auth-page site-auth">
        <DemoLoginForm key={location.key} prefill={prefill} />
      </div>
    </SitePage>
  );
}
