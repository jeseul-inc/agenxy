// The demo account request (PRD §3.5.2 ⑥ + §3.6.3, decision 62). The modal checks the same rules
// for convenience; this is the one that counts. The registration number and the phone follow
// scripts/lib/company-no.mjs and phone.mjs — the modal imports the same files. Since 2026-11-14 the
// phone comes with its country calling code (`phone_dial` — +82 · +86 · … or `other`) and is stored
// in E.164; the messenger field is gone (a `reach_kind` · `reach_value` from an older page is ignored).
import { checkDialPhone, dialForCountry, DIAL_OTHER, isDial } from '../scripts/lib/phone.mjs';

// 2026-12-07 (later the same day: 건설 · 금융/보험 · 부동산 out — "업종 드롭다운에서 건설, 금융/보험, 부동산 제거")
// 2026-12-07 (user: "업종에서 파트너 제거하고, 제조, 건설, 도소매, 운수/창고, 숙박/음식점, 정보통신, 금융/보험, 부동산, 전문/과학기술, 기타");
// older rows keep their old values (retail · online · maker · service · partner)
export const BUSINESS_TYPES = ['manufacturing', 'wholesale_retail', 'transport', 'lodging_food', 'ict', 'professional', 'other'] as const;
export const COUNTRIES = ['kr', 'cn', 'other'] as const;
export const WANTS = ['finance', 'sourcing', 'sns', 'other'] as const;
/** 2026-12-07: what the request is for (무료 사전 진단 · AX 지원사업 컨설팅 · 제휴/파트너십), one or more */
export const PURPOSES = ['diagnosis', 'ax_grant', 'partnership'] as const;
/** 2026-12-07: the countries the business deals with (비즈니스 연관 국가), one or more; `other` comes with a text */
export const MARKETS = ['kr', 'cn', 'us', 'jp', 'vn', 'other'] as const;
export const REQUESTS = ['demo', 'consult'] as const;
export const LOCALES = ['ko', 'en', 'zh-CN'] as const;
// site_header (2026-12-07): the top bar's 상담/데모 문의 on every page
export const SOURCES = ['landing_hero', 'landing_start', 'pricing', 'demo_login', 'demo_app', 'site_header'] as const;

export const MAX = { company: 80, contact_name: 40, email: 254, message: 1000, phone: 30, markets_other: 60, referrer: 80 } as const;

export type FieldError = 'required' | 'too_long' | 'invalid';

export interface Inquiry {
  company: string;
  /** digits only */
  /** no longer asked (2026-12-07 — user: "사업자 번호 받는거 빼자"): null; older rows keep theirs */
  company_no: null;
  company_no_kind: null;
  business_type: (typeof BUSINESS_TYPES)[number];
  /** the phone's country since 2026-12-07 (kr · cn · other) — the request no longer asks for one */
  country: (typeof COUNTRIES)[number];
  contact_name: string;
  email: string;
  /** E.164 (`+821012345678`); required with a demo account (its last four digits are in the password) */
  phone: string | null;
  wants: (typeof WANTS)[number][];
  purposes: (typeof PURPOSES)[number][];
  markets: (typeof MARKETS)[number][];
  /** the countries typed for `other` — only when `markets` has it */
  markets_other: string | null;
  /** who sent them to us — a company or a person (optional, 2026-12-07) */
  referrer: string | null;
  requests: (typeof REQUESTS)[number][];
  message: string | null;
  consent_demo: boolean;
  consent_news: boolean;
  locale: (typeof LOCALES)[number];
  source: (typeof SOURCES)[number];
}

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

const text = (v: unknown) => (typeof v === 'string' ? v.normalize('NFC').trim() : '');
const oneOf = <T extends readonly string[]>(list: T, v: unknown): T[number] | null => (typeof v === 'string' && (list as readonly string[]).includes(v) ? (v as T[number]) : null);

function many<T extends readonly string[]>(list: T, v: unknown, name: string, fields: Record<string, FieldError>): T[number][] {
  const raw = Array.isArray(v) ? v : [];
  const picked = [...new Set(raw.map((w) => oneOf(list, w)))];
  if (!raw.length) fields[name] = 'required';
  else if (picked.includes(null) || raw.length > list.length) fields[name] = 'invalid';
  return picked.filter((p): p is T[number] => p !== null);
}

export function validateInquiry(body: Record<string, unknown>): { ok: true; value: Inquiry } | { ok: false; fields: Record<string, FieldError> } {
  const fields: Record<string, FieldError> = {};
  const need = (name: keyof typeof MAX, required: boolean) => {
    const v = text(body[name]);
    if (!v) {
      if (required) fields[name] = 'required';
      return '';
    }
    if (v.length > MAX[name]) fields[name] = 'too_long';
    else if (name !== 'message' && CONTROL.test(v)) fields[name] = 'invalid';
    return v;
  };

  const company = need('company', true);
  const contactName = need('contact_name', true);
  const email = need('email', true);
  if (email && !fields.email && !EMAIL.test(email)) fields.email = 'invalid';
  // the call's subject: required since 2026-12-07 (user: "상담 내용 필수")
  const message = need('message', true);
  const phoneText = need('phone', false);

  const businessType = oneOf(BUSINESS_TYPES, body.business_type);
  if (!businessType) fields.business_type = body.business_type ? 'invalid' : 'required';
  // the registration number is not asked any more (2026-12-07); one sent by an older page is not kept

  const wants = many(WANTS, body.wants, 'wants', fields);
  const purposes = many(PURPOSES, body.purposes, 'purposes', fields);
  const markets = many(MARKETS, body.markets, 'markets', fields);
  const marketsOther = markets.includes('other') ? need('markets_other', true) : '';
  const referrer = need('referrer', false);
  const requests = many(REQUESTS, body.requests, 'requests', fields);

  // the phone: required with a demo account; its country code picked beside it (an older page sent
  // none — the company's country stands in, and any other country is a whole international number)
  const sentCountry = oneOf(COUNTRIES, body.country);
  const dial = body.phone_dial == null || body.phone_dial === '' ? (dialForCountry(sentCountry) ?? DIAL_OTHER) : body.phone_dial;
  // the country the row keeps: the phone's (an older page's own pick when it sent one)
  const country: (typeof COUNTRIES)[number] = sentCountry ?? (dial === '82' ? 'kr' : dial === '86' ? 'cn' : 'other');
  if (phoneText && !isDial(dial)) fields.phone_dial = 'invalid';
  const phone = phoneText && !fields.phone && !fields.phone_dial ? checkDialPhone(phoneText, dial) : null;
  if (phone && !phone.ok) fields.phone = 'invalid';
  else if (!phoneText && requests.includes('demo')) fields.phone = 'required';

  if (body.consent_required !== true) fields.consent_required = 'required';
  // DM6 ⓑ: asking for a demo account also needs the demo-usage consent
  if (requests.includes('demo') && body.consent_demo !== true) fields.consent_demo = 'required';

  const locale = oneOf(LOCALES, body.locale);
  if (!locale) fields.locale = 'invalid';
  const source = oneOf(SOURCES, body.source);
  if (!source) fields.source = 'invalid';

  if (Object.keys(fields).length) return { ok: false, fields };
  return {
    ok: true,
    value: {
      company,
      company_no: null,
      company_no_kind: null,
      business_type: businessType!,
      country,
      contact_name: contactName,
      email: email.toLowerCase(),
      phone: phone?.ok ? phone.e164 : null,
      wants,
      purposes,
      markets,
      markets_other: marketsOther || null,
      referrer: referrer || null,
      requests,
      message: message || null,
      consent_demo: requests.includes('demo'),
      consent_news: body.consent_news === true,
      locale: locale!,
      source: source!,
    },
  };
}
