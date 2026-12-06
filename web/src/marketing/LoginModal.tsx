// The login modal (2026-12-07 — user: "로그인 버튼 클릭하면 로그인 모달 띄우고, 탭으로 서비스/데모 로그인 구분"):
// the top bar's and the last section's 로그인 open it over the page. Two tabs — 서비스 (the company
// code + ID → that company's server, RouterForm) and 데모 (email + password — 2026-12-07,
// DemoLoginForm) — the same plain forms as the `/login` and `/demo` pages, so a wrong code or a failed
// demo login still lands on those pages with their messages. The pages stay for links and for that.
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { Mascot } from '../characters/PenguinIcon';
import { Modal } from '../components/Modal';
import { useI18n } from '../i18n';
import { DemoLoginForm } from './DemoLogin';
import { RouterForm } from './LoginRouter';

export type LoginTab = 'service' | 'demo';

function LoginModal({ tab: first, onClose }: { tab: LoginTab; onClose: () => void }) {
  const { t } = useI18n();
  const [tab, setTab] = useState<LoginTab>(first);
  return (
    <Modal label={t('landing.cta.login')} onClose={onClose} className="site-login-modal" focusFirstField>
      <div className="auth-brand">
        <Mascot size={48} />
        <div>
          <h1>{t('landing.cta.login')}</h1>
        </div>
      </div>
      <div className="segmented site-login-tabs" role="tablist" aria-label={t('landing.cta.login')}>
        {(['service', 'demo'] as const).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            id={`login-tab-${k}`}
            aria-selected={tab === k}
            aria-controls={`login-panel-${k}`}
            className={tab === k ? 'is-active' : ''}
            onClick={() => setTab(k)}
            data-testid={`login-tab-${k}`}
          >
            {t(k === 'service' ? 'login.tab.service' : 'login.tab.demo')}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`login-panel-${tab}`} aria-labelledby={`login-tab-${tab}`}>
        {tab === 'service' ? <RouterForm inModal /> : <DemoLoginForm inModal prefill={{}} />}
      </div>
    </Modal>
  );
}

const LoginContext = createContext<((tab?: LoginTab) => void) | null>(null);

/** One login modal for the marketing pages; `useLogin()(tab?)` opens it (서비스 first). */
export function LoginProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<LoginTab | null>(null);
  const show = useCallback((tab: LoginTab = 'service') => setOpen(tab), []);
  const close = useCallback(() => setOpen(null), []);
  return (
    <LoginContext.Provider value={show}>
      {children}
      {open && <LoginModal tab={open} onClose={close} />}
    </LoginContext.Provider>
  );
}

export function useLogin(): (tab?: LoginTab) => void {
  const open = useContext(LoginContext);
  if (!open) throw new Error('useLogin outside LoginProvider');
  return open;
}
