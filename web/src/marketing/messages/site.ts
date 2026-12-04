// Who runs the marketing site — the footer and the privacy policy read these, nothing else does.
// The representative's name is not confirmed yet (user, 2026-11-14): change it here only. It lives
// under messages/ because the Korean name is Hangul (web/test/i18n.test.ts keeps Hangul out of
// components). No Chinese name is made up — zh-CN shows the romanized one.
import type { Locale } from '../../i18n';

export const SITE = {
  /**
   * The public brand (2026-11-27 — user: "랜딩페이지에서 solosquad 이름을 agenxy로 바꿔줘"): the marketing site
   * says agenxy, always lower case (in every language, at a sentence start too); the product inside
   * (the app, the engine, the CLI) stays SoloSquad for now. Shown through BrandMark.
   */
  brand: 'agenxy',
  /** 상호 (user, 2026-11-24) — the legal name, shown as is in every language */
  company: '주식회사 제슬',
  /** 사업장 주소 (user, 2026-11-24) — shown as is in every language */
  address: '서울 강남구 언주로134길 18, 5층 라32호',
  /** 대표자 = 개인정보 보호책임자 */
  owner: { ko: '정승원', en: 'Seungwon Jung', 'zh-CN': 'Seungwon Jung' } as Record<Locale, string>,
  email: 'contact@toronchul.app',
  /**
   * The company page's partners (2026-12-05 — user: "파트너는 클로베어, 부르르에이아이, Outstanding Pros 3곳"),
   * their names as they write them, in every language (no logos yet — names in text). Clients are on hold.
   */
  partners: ['클로베어', '부르르에이아이', 'Outstanding Pros'],
  /** the privacy policy's 시행일 — move it (and CONSENT_VERSION in marketing/wrangler.toml) when the text changes */
  policyEffective: '2026-11-14',
  /** the policy page — the user keeps /privacy (2026-11-14); `/policy` redirects here */
  policyPath: '/privacy',
  /** the terms of use (이용약관, 2026-12-05) — its 시행일; move it when the text in terms.ts changes */
  termsEffective: '2026-12-05',
  termsPath: '/terms',
  /** The company page (제슬) and the family site 토론철 (2026-12-05). */
  companyPath: '/company',
  toronchul: 'https://toronchul.app',
} as const;
