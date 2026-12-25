import { inquiryEvent } from '../marketing/analytics';
// The demo account request (decision 62, PRD §3.5.2 ⑥ + §3.6.3): a modal on the shared Modal
// frame, opened from the top bar, the landing, the login modal and the demo login, each with its
// `source`. Two pages (2026-12-07): what the company wants (목적 · 업종 · 비즈니스 연관 국가 · 관심 업무 ·
// 상담 내용 · 추천인), then who it is (회사 이름 · 이름 · 이메일 · 전화번호) and the consents. No
// registration number since 2026-12-07 (user: "사업자 번호 받는거 빼자") — the demo login is the email and
// the password. The phone (required — its last four digits are in the password) is a digits-only
// field with a country-code select (+82 by default; 기타 = the whole number), sent with its code; the
// Worker stores E.164 and takes the inquiry's country from it. The page checks the fields for
// convenience, the marketing Worker decides (POST /api/inquiry). A demo account comes back with the
// answer, and the completion screen shows it at once (email · password · end) with a button to the
// demo login.
//
// Spam: a hidden honeypot field, a "form opened" token for the minimum fill time, and Turnstile
// only when the site turns it on.
import { createContext, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useHref, useNavigate } from 'react-router-dom';
import { checkDialPhone, dialMax, DIAL_CODES, DIAL_OTHER, formatDialPhone } from '../../../marketing/scripts/lib/phone.mjs';
import { Modal } from '../components/Modal';
import { useI18n, type MessageKey } from '../i18n';
import { ICON } from '../icons';
import { DigitsInput } from '../components/DigitsInput';
import { SITE } from './messages/site';
import { formToken, sendInquiry, siteConfig, type FieldError, type IssuedDemo } from './siteApi';

/** 업종 (2026-12-07; 건설 · 금융/보험 · 부동산 out the same day) — the same list as the Worker's BUSINESS_TYPES */
const KINDS = ['manufacturing', 'wholesale_retail', 'transport', 'lodging_food', 'ict', 'professional', 'other'] as const;
const WANTS = ['finance', 'sourcing', 'sns', 'other'] as const;
/** 2026-12-07: 목적 (무료 사전 진단 · AX 지원사업 컨설팅 · 제휴/파트너십) and 비즈니스 연관 국가 — one or more of each */
const PURPOSES = ['diagnosis', 'ax_grant', 'partnership'] as const;
const MARKETS = ['kr', 'cn', 'us', 'jp', 'vn', 'other'] as const;
/** the phone's country codes: the listed ones, then 기타 (the whole number) */
const DIALS = [...DIAL_CODES, DIAL_OTHER];
const MAX = { company: 80, contact_name: 40, email: 254, message: 1000, markets_other: 60, referrer: 80 };
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

type Want = (typeof WANTS)[number];
type Purpose = (typeof PURPOSES)[number];
type Market = (typeof MARKETS)[number];
export type Request = 'demo' | 'consult';
export type Source = 'landing_hero' | 'landing_start' | 'pricing' | 'demo_login' | 'demo_app' | 'site_header';

export interface Form {
  company: string;
  business_type: string;
  contact_name: string;
  email: string;
  /** digits */
  phone: string;
  /** the phone's country code — 82 · 86 · … or `other` */
  phone_dial: string;
  wants: Want[];
  purposes: Purpose[];
  markets: Market[];
  /** the countries typed when 기타 is picked */
  markets_other: string;
  /** 추천인 — a company or a person (optional) */
  referrer: string;
  requests: Request[];
  message: string;
  consent_required: boolean;
  consent_demo: boolean;
  consent_news: boolean;
  website: string;
}

const blank = (requests: Request[]): Form => ({
  company: '',
  business_type: '',
  contact_name: '',
  email: '',
  phone: '',
  phone_dial: '82',
  wants: [],
  purposes: [],
  markets: [],
  markets_other: '',
  referrer: '',
  requests,
  message: '',
  consent_required: false,
  consent_demo: false,
  consent_news: false,
  website: '',
});

/** The same rules as the marketing Worker (marketing/src/validate.ts), for the marks before sending. */
export function checkInquiry(f: Form): Record<string, FieldError> {
  const out: Record<string, FieldError> = {};
  const text = (k: keyof typeof MAX, required: boolean) => {
    const v = f[k].trim();
    if (!v && required) out[k] = 'required';
    else if (v.length > MAX[k]) out[k] = 'too_long';
  };
  text('company', true);
  text('contact_name', true);
  text('email', true);
  if (f.email.trim() && !out.email && !EMAIL.test(f.email.trim())) out.email = 'invalid';
  if (f.phone) {
    if (!checkDialPhone(f.phone, f.phone_dial).ok) out.phone = 'invalid';
  } else if (f.requests.includes('demo')) out.phone = 'required';
  text('message', true);
  if (!f.purposes.length) out.purposes = 'required';
  if (!f.markets.length) out.markets = 'required';
  if (f.markets.includes('other')) text('markets_other', true);
  text('referrer', false);
  if (!f.business_type) out.business_type = 'required';
  if (!f.wants.length) out.wants = 'required';
  if (!f.requests.length) out.requests = 'required';
  if (!f.consent_required) out.consent_required = 'required';
  if (f.requests.includes('demo') && !f.consent_demo) out.consent_demo = 'required';
  return out;
}

const FIELD_MESSAGE: Record<string, Partial<Record<FieldError, MessageKey>>> = {
  email: { invalid: 'landing.contact.invalidEmail' },
  phone: { invalid: 'landing.contact.invalidPhone' },
  wants: { required: 'landing.contact.pickOne', invalid: 'landing.contact.pickOne' },
  purposes: { required: 'landing.contact.pickOne', invalid: 'landing.contact.pickOne' },
  markets: { required: 'landing.contact.pickOne', invalid: 'landing.contact.pickOne' },
  requests: { required: 'landing.contact.pickOne', invalid: 'landing.contact.pickOne' },
  consent_required: { required: 'landing.contact.needConsent' },
  consent_demo: { required: 'landing.contact.needConsent' },
  business_type: { required: 'landing.contact.choose', invalid: 'landing.contact.invalid' },
  phone_dial: { invalid: 'landing.contact.invalid' },
};
const fieldMessage = (name: string, e: FieldError): MessageKey =>
  FIELD_MESSAGE[name]?.[e] ?? (e === 'too_long' ? 'landing.contact.tooLong' : e === 'invalid' ? 'landing.contact.invalid' : 'landing.contact.required');

const PHONE_PLACEHOLDER: Record<string, string> = { 82: '010-1234-5678', 86: '138-0013-8000', other: '44 20 7946 0958' };

/** The phone field's label: a mobile for China. */
const phoneLabel = (dial: string): MessageKey => (dial === '86' ? 'landing.contact.phoneNumber.cn' : 'landing.contact.phoneNumber');
/** A code as the select shows it: "+82 한국", or 기타. */
const dialLabel = (dial: string, t: (k: MessageKey) => string) => (dial === DIAL_OTHER ? t('landing.contact.dial.other') : `+${dial} ${t(`landing.contact.dial.${dial}` as MessageKey)}`);

const PROBLEM: Record<string, MessageKey> = {
  too_fast: 'landing.contact.stale',
  expired: 'landing.contact.stale',
  rate_limited: 'landing.contact.throttled',
  bot_check: 'landing.contact.botCheck',
  failed: 'landing.contact.failed',
};

interface TurnstileApi {
  render: (el: HTMLElement, opts: { sitekey: string; callback: (token: string) => void; 'expired-callback'?: () => void }) => string;
  reset: (id?: string) => void;
}

/** Cloudflare Turnstile, only when the site turns it on (off by default — blocked in China). */
function Turnstile({ siteKey, onToken }: { siteKey: string; onToken: (t: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const w = window as unknown as { turnstile?: TurnstileApi };
    const draw = () => {
      if (box.current && w.turnstile) w.turnstile.render(box.current, { sitekey: siteKey, callback: onToken, 'expired-callback': () => onToken('') });
    };
    if (w.turnstile) return draw();
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = draw;
    document.head.appendChild(s);
  }, [siteKey, onToken]);
  return <div ref={box} className="inquiry-turnstile" />;
}

/** What the demo login fills in when the completion screen sends someone there — never the password. */
export interface DemoPrefill {
  id: string;
}
export const DEMO_PREFILL_KEY = 'solosquad.demoPrefill';

export interface OpenRequest {
  section?: 'detail' | 'pricing_table';
  source: Source;
}

/** 2026-12-07 (user: "문의는 상담 문의로 하고, 상담 문의하면 무조건 데모 계정 줄거야. 계정/상담 선택하는거 필요 없어"):
 * every request asks for both — a call and a demo account, issued at once. */
export const ALWAYS: Request[] = ['demo', 'consult'];

/** The two pages of the form (2026-12-07 — "업종, 업무, 상담 내용 쓰고, 모달의 2번째 페이지에서 정보 작성하고 수집 동의"):
 * what the company wants, then who it is and the consents. */
const STEP_FIELDS: readonly string[][] = [
  ['purposes', 'business_type', 'markets', 'markets_other', 'wants', 'message', 'referrer'],
  ['company', 'contact_name', 'email', 'phone', 'phone_dial', 'consent_required', 'consent_demo', 'requests'],
];
/** The page a field is on (a Worker answer may mark either). */
const stepOf = (name: string) => (STEP_FIELDS[0].includes(name) ? 0 : 1);

/**
 * 비즈니스 연관 국가 (2026-12-07 — user: "드롭다운에서 복수 체크하고 체크한 국가 칩(x 아이콘 포함) 같은 리스트로 표시"):
 * a button that opens a list of checkboxes; what is checked shows under it as chips, each with an ×
 * that takes it off. Esc or a press outside closes the list (Esc does not close the modal then).
 */
function MarketPicker({ value, onToggle, invalid }: { value: readonly Market[]; onToggle: (m: Market) => void; invalid: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, [open]);
  const name = (m: Market) => t(`landing.contact.markets.${m}`);
  return (
    <div
      className="inquiry-picker"
      ref={box}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return;
        e.nativeEvent.stopImmediatePropagation();
        e.stopPropagation();
        setOpen(false);
        box.current?.querySelector<HTMLButtonElement>('.inquiry-picker-button')?.focus();
      }}
    >
      <button
        type="button"
        className="inquiry-picker-button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-labelledby="inquiry-markets-label"
        {...(invalid ? { 'aria-invalid': true as const, 'aria-describedby': 'inquiry-markets-error' } : {})}
        onClick={() => setOpen((o) => !o)}
        data-testid="inquiry-markets"
      >
        <span>{t('landing.contact.markets.pick')}</span>
        <ICON.expand size={16} aria-hidden="true" />
      </button>
      {open && (
        <div className="inquiry-picker-menu" role="group" aria-labelledby="inquiry-markets-label">
          {MARKETS.map((m) => (
            <label key={m} className="inquiry-check">
              <input type="checkbox" checked={value.includes(m)} onChange={() => onToggle(m)} />
              <span>{name(m)}</span>
            </label>
          ))}
        </div>
      )}
      {value.length > 0 && (
        <ul className="inquiry-picked" aria-label={t('landing.contact.markets')}>
          {value.map((m) => (
            <li key={m} className="inquiry-picked-chip">
              <span>{name(m)}</span>
              <button type="button" className="icon-btn" aria-label={t('landing.contact.markets.remove', { name: name(m) })} title={t('landing.contact.markets.remove', { name: name(m) })} onClick={() => onToggle(m)}>
                <ICON.close size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** The completion screen with the account just issued: shown once, the password only here. */
function Issued({ demo, form, onClose }: { demo: IssuedDemo; form: Form; onClose: () => void }) {
  const { t, fmt } = useI18n();
  const navigate = useNavigate();
  const root = useHref('/');
  const start = () => {
    const prefill: DemoPrefill = { id: demo.id };
    try {
      sessionStorage.setItem(DEMO_PREFILL_KEY, JSON.stringify(prefill));
    } catch {
      // private mode: the login just starts empty
    }
    onClose();
    // the marketing pages share one router; the demo app (/demo/app) has its own
    if (!root.startsWith('/demo/app')) navigate('/demo', { state: prefill });
    else window.location.assign('/demo');
  };
  return (
    <div className="inquiry-done" role="status">
      <ICON.done size={28} className="inquiry-done-icon" />
      <h2>{t('landing.apply.done.demoTitle')}</h2>
      <p>{t(demo.reused ? 'landing.apply.done.demoAgain' : 'landing.apply.done.demoBody')}</p>
      <dl className="inquiry-summary inquiry-account" data-testid="inquiry-account">
        <dt>{t('demo.login.email')}</dt>
        <dd className="inquiry-mono">{demo.id}</dd>
        <dt>{t('auth.password')}</dt>
        <dd className="inquiry-mono">{demo.password}</dd>
        <dt>{t('landing.apply.done.until')}</dt>
        <dd>{t('landing.apply.done.untilValue', { date: fmt.date(Date.parse(demo.expires) / 1000) })}</dd>
      </dl>
      {form.requests.includes('consult') && <p>{t('landing.apply.done.consult')}</p>}
      <div className="inquiry-done-actions">
        <button type="button" className="btn is-primary" onClick={start} data-testid="inquiry-start-demo">
          {t('demo.login.submit')}
        </button>
        <button type="button" className="btn" onClick={onClose}>
          {t('common.close')}
        </button>
      </div>
    </div>
  );
}

function InquiryModal({ onClose, request }: { onClose: () => void; request: OpenRequest }) {
  const { source } = request;
  const { t, locale } = useI18n();
  const [form, setForm] = useState<Form>(() => blank(ALWAYS));
  const [step, setStep] = useState<0 | 1>(0);
  const [marks, setMarks] = useState<Record<string, FieldError>>({});
  const [problem, setProblem] = useState<MessageKey | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ form: Form; demo: IssuedDemo | null } | null>(null);
  const [turnstile, setTurnstile] = useState<{ siteKey: string } | null>(null);
  const [botToken, setBotToken] = useState('');
  // asked once when the form opens (not on every render — a keystroke re-renders)
  const token = useRef<Promise<string | null> | null>(null);
  token.current ??= formToken();

  useEffect(() => {
    siteConfig()
      .then((c) => c.turnstile.enabled && c.turnstile.site_key && setTurnstile({ siteKey: c.turnstile.site_key }))
      .catch(() => undefined);
  }, []);

  const unmark = (...names: string[]) =>
    setMarks((m) => {
      if (!names.some((n) => n in m)) return m;
      const next = { ...m };
      for (const n of names) delete next[n];
      return next;
    });
  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    unmark(k);
  };
  const toggle = <K extends 'wants' | 'purposes' | 'markets'>(k: K, v: Form[K][number]) => {
    const list = form[k] as string[];
    set(k, (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]) as Form[K]);
    if (k === 'markets') unmark('markets_other');
  };
  const setDial = (dial: string) => {
    setForm((f) => ({ ...f, phone_dial: dial, phone: f.phone.slice(0, dialMax(dial)) }));
    unmark('phone', 'phone_dial');
  };

  // page 1 → 2: only that page's fields are checked
  const next = () => {
    setProblem(null);
    const local = Object.fromEntries(Object.entries(checkInquiry(form)).filter(([k]) => stepOf(k) === 0));
    setMarks(local);
    if (Object.keys(local).length) {
      setProblem('landing.contact.fix');
      return;
    }
    setStep(1);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (step === 0) return next();
    setProblem(null);
    const local = checkInquiry(form);
    setMarks(local);
    if (Object.keys(local).length) {
      setStep(Object.keys(local).some((k) => stepOf(k) === 0) ? 0 : 1);
      setProblem('landing.contact.fix');
      return;
    }
    setBusy(true);
    const res = await sendInquiry({
      company: form.company.trim(),
      business_type: form.business_type,
      contact_name: form.contact_name.trim(),
      email: form.email.trim(),
      phone: form.phone || undefined,
      phone_dial: form.phone ? form.phone_dial : undefined,
      wants: form.wants,
      purposes: form.purposes,
      markets: form.markets,
      markets_other: form.markets.includes('other') ? form.markets_other.trim() : undefined,
      referrer: form.referrer.trim() || undefined,
      requests: form.requests,
      message: form.message.trim() || undefined,
      consent_required: form.consent_required,
      consent_demo: form.requests.includes('demo') && form.consent_demo,
      consent_news: form.consent_news,
      website: form.website,
      locale,
      source,
      form_token: await token.current,
      turnstile_token: botToken || undefined,
    });
    setBusy(false);
    if (res.ok) {
      setDone({ form, demo: res.demo });
      if (!form.website.trim()) inquiryEvent(request, true);
      return;
    }
    if (res.error === 'invalid') {
      setMarks(res.fields);
      if (Object.keys(res.fields).some((k) => stepOf(k) === 0)) setStep(0);
      setProblem('landing.contact.fix');
      return;
    }
    // a stale or too-early form gets a fresh token; the person sends again
    if (res.error === 'expired' || res.error === 'too_fast') token.current = formToken();
    setProblem(PROBLEM[res.error]);
  };

  const err = (name: string, message?: MessageKey) =>
    marks[name] ? (
      <small className="inquiry-error" id={`inquiry-${name}-error`}>
        {t(message ?? fieldMessage(name, marks[name]))}
      </small>
    ) : null;
  const invalid = (name: string) => (marks[name] ? { 'aria-invalid': true as const, 'aria-describedby': `inquiry-${name}-error` } : {});

  if (done) {
    return (
      <Modal label={t(done.demo ? 'landing.apply.done.demoTitle' : 'landing.apply.done.title')} onClose={onClose} className="inquiry-modal">
        {done.demo ? (
          <Issued demo={done.demo} form={done.form} onClose={onClose} />
        ) : (
          <div className="inquiry-done" role="status">
            <ICON.done size={28} className="inquiry-done-icon" />
            <h2>{t('landing.apply.done.title')}</h2>
            <p>{t('landing.apply.done.body')}</p>
            <dl className="inquiry-summary">
              <dt>{t('landing.contact.company')}</dt>
              <dd>{done.form.company.trim()}</dd>
              <dt>{t('landing.apply.requests')}</dt>
              <dd>{done.form.requests.map((r) => t(`landing.apply.requests.${r}`)).join(' · ')}</dd>
              <dt>{t('landing.contact.wants')}</dt>
              <dd>{done.form.wants.map((w) => t(`landing.contact.wants.${w}`)).join(' · ')}</dd>
            </dl>
            <button type="button" className="btn" onClick={onClose}>
              {t('common.close')}
            </button>
          </div>
        )}
      </Modal>
    );
  }

  const chips = <K extends 'wants' | 'purposes'>(k: K, list: readonly Form[K][number][], label: (v: Form[K][number]) => MessageKey, legend: MessageKey) => (
    <fieldset className="field inquiry-wants" {...(marks[k] ? { 'aria-describedby': `inquiry-${k}-error` } : {})}>
      <legend>{t(legend)}</legend>
      <div className="inquiry-chips">
        {list.map((v) => {
          const on = (form[k] as string[]).includes(v);
          return (
            <label key={v} className={`inquiry-chip ${on ? 'is-on' : ''}`.trim()}>
              <input type="checkbox" checked={on} onChange={() => toggle(k, v)} />
              {t(label(v))}
            </label>
          );
        })}
      </div>
      {err(k)}
    </fieldset>
  );

  return (
    <Modal label={t('landing.apply.title')} onClose={onClose} className="inquiry-modal">
      <form className="inquiry-form" onSubmit={(e) => void submit(e)} noValidate>
        <header className="inquiry-head">
          <h2>{t('landing.apply.title')}</h2>
          <p>{t(step === 0 ? 'landing.apply.lead' : 'landing.apply.lead2')}</p>
        </header>
        {/* page 1: what the company wants (the business, the work, the call's subject) */}
        <div className="inquiry-page" hidden={step !== 0} data-testid="inquiry-step-1">
          {chips('purposes', PURPOSES, (v) => `landing.contact.purposes.${v}`, 'landing.contact.purposes')}
          <label className="field">
            <span>{t('landing.contact.kind')}</span>
            <select name="business_type" value={form.business_type} onChange={(e) => set('business_type', e.target.value)} {...invalid('business_type')}>
              <option value="" disabled>
                —
              </option>
              {KINDS.map((k) => (
                <option key={k} value={k}>
                  {t(`landing.contact.business.${k}`)}
                </option>
              ))}
            </select>
            {err('business_type')}
          </label>
          <div className="field">
            <span id="inquiry-markets-label">{t('landing.contact.markets')}</span>
            <MarketPicker value={form.markets} onToggle={(m) => toggle('markets', m)} invalid={!!marks.markets} />
            {err('markets')}
          </div>
          {form.markets.includes('other') && (
            <label className="field">
              <span>{t('landing.contact.markets.otherLabel')}</span>
              <input name="markets_other" maxLength={MAX.markets_other} placeholder={t('landing.contact.markets.otherHint')} value={form.markets_other} onChange={(e) => set('markets_other', e.target.value)} {...invalid('markets_other')} />
              {err('markets_other')}
            </label>
          )}
          {chips('wants', WANTS, (v) => `landing.contact.wants.${v}`, 'landing.contact.wants')}
          <label className="field">
            <span>
              {t('landing.contact.message')}
            </span>
            <textarea name="message" rows={3} maxLength={MAX.message} placeholder={t('landing.contact.messageHint')} value={form.message} onChange={(e) => set('message', e.target.value)} {...invalid('message')} />
            {err('message')}
          </label>
          {/* 추천인 (2026-12-07 — user: "추천인 회사 이름이나 이름 적는 칸") — optional */}
          <label className="field">
            <span>{t('landing.contact.referrer')}</span>
            <small>{t('landing.contact.referrerHint')}</small>
            <input name="referrer" maxLength={MAX.referrer} value={form.referrer} onChange={(e) => set('referrer', e.target.value)} {...invalid('referrer')} />
            {err('referrer')}
          </label>
        </div>
        {/* page 2: who it is, and the consents */}
        <div className="inquiry-page" hidden={step !== 1} data-testid="inquiry-step-2">
          {/* 회사 이름 · 신청자 이름 side by side (2026-12-07 — user: "회사 이름이랑 신청자 이름 가로 2열로") */}
          <div className="inquiry-pair">
            <label className="field">
              <span>{t('landing.contact.company')}</span>
              <input name="company" autoComplete="organization" maxLength={MAX.company} value={form.company} onChange={(e) => set('company', e.target.value)} {...invalid('company')} />
              {err('company')}
            </label>
            <label className="field">
              <span>{t('landing.contact.contact')}</span>
              <input name="contact_name" autoComplete="name" maxLength={MAX.contact_name} value={form.contact_name} onChange={(e) => set('contact_name', e.target.value)} {...invalid('contact_name')} />
              {err('contact_name')}
            </label>
          </div>
          <label className="field">
            <span>{t('landing.contact.email')}</span>
            <small>{t('landing.contact.emailHint')}</small>
            <input name="email" type="email" autoComplete="email" maxLength={MAX.email} value={form.email} onChange={(e) => set('email', e.target.value)} {...invalid('email')} />
            {err('email')}
          </label>
          <div className="field inquiry-phone-field">
            <label htmlFor="inquiry-phone">
              {t(phoneLabel(form.phone_dial))}
            </label>
            <small id="inquiry-phone-hint">{t(form.phone_dial === DIAL_OTHER ? 'landing.contact.phoneHint.other' : 'landing.contact.phoneHint')}</small>
            <div className="inquiry-phone">
              <select aria-label={t('landing.contact.dial')} name="phone_dial" value={form.phone_dial} onChange={(e) => setDial(e.target.value)} data-testid="inquiry-dial">
                {DIALS.map((d) => (
                  <option key={d} value={d}>
                    {dialLabel(d, t)}
                  </option>
                ))}
              </select>
              <DigitsInput
                id="inquiry-phone"
                name="phone"
                autoComplete="tel-national"
                value={form.phone}
                onDigits={(d) => set('phone', d)}
                format={(d) => formatDialPhone(d, form.phone_dial)}
                max={dialMax(form.phone_dial)}
                placeholder={PHONE_PLACEHOLDER[form.phone_dial] ?? ''}
                aria-describedby={marks.phone ? 'inquiry-phone-error' : 'inquiry-phone-hint'}
                {...(marks.phone ? { 'aria-invalid': true as const } : {})}
              />
            </div>
            {err('phone')}
            {err('phone_dial')}
          </div>
        {/* the honeypot: people never see or reach it; a bot that fills every field does */}
        <div className="inquiry-trap" aria-hidden="true">
          <label>
            Website
            <input name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set('website', e.target.value)} />
          </label>
        </div>

        <div className="inquiry-consent">
          <label className="inquiry-check">
            <input type="checkbox" checked={form.consent_required} onChange={(e) => set('consent_required', e.target.checked)} {...invalid('consent_required')} />
            <span>{t('landing.contact.consent')}</span>
          </label>
          <details>
            <summary>{t('landing.contact.consentMore')}</summary>
            <p>{t('landing.contact.consentText')}</p>
            <Link to={SITE.policyPath} target="_blank" rel="noopener">
              {t('landing.contact.privacyLink')}
            </Link>
          </details>
          {err('consent_required')}
          <label className="inquiry-check">
            <input type="checkbox" checked={form.consent_demo} onChange={(e) => set('consent_demo', e.target.checked)} {...invalid('consent_demo')} />
            <span>{t('landing.apply.consent.demo')}</span>
          </label>
          {err('consent_demo')}
          <label className="inquiry-check">
            <input type="checkbox" checked={form.consent_news} onChange={(e) => set('consent_news', e.target.checked)} />
            <span>{t('landing.contact.newsletter')}</span>
          </label>
        </div>

        {turnstile && <Turnstile siteKey={turnstile.siteKey} onToken={setBotToken} />}
        </div>

        {problem && (
          <p className="form-error" role="alert">
            {t(problem)}
          </p>
        )}
        <div className="inquiry-actions">
          {step === 1 && (
            <button type="button" className="btn" onClick={() => setStep(0)} data-testid="inquiry-back">
              {t('landing.apply.back')}
            </button>
          )}
          {step === 0 ? (
            // own keys: the click on 다음 must not land on the submit button React would otherwise reuse in its place
            <button key="next" type="button" className="btn is-primary" onClick={next} data-testid="inquiry-next">
              {t('landing.apply.next')}
            </button>
          ) : (
            <button key="submit" className="btn is-primary" disabled={busy}>
              {busy ? t('common.wait') : t('landing.apply.submit')}
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}

const InquiryContext = createContext<((how: OpenRequest) => void) | null>(null);

/** One request modal for the marketing pages; `useInquiry()(…)` opens it with its source. */
export function InquiryProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<OpenRequest | null>(null);
  const show = useCallback((how: OpenRequest) => { setOpen(how); inquiryEvent(how); }, []);
  const close = useCallback(() => setOpen(null), []);
  return (
    <InquiryContext.Provider value={show}>
      {children}
      {open && <InquiryModal onClose={close} request={open} />}
    </InquiryContext.Provider>
  );
}

export function useInquiry(): (how: OpenRequest) => void {
  const open = useContext(InquiryContext);
  if (!open) throw new Error('useInquiry outside InquiryProvider');
  return open;
}
