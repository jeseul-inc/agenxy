// Who runs the marketing site — the footer and the privacy policy read these, nothing else does.
// The legal name, address and representative in Korean and English (2026-12-20): change them here only.
// They live under messages/ because the Korean ones are Hangul (web/test/i18n.test.ts keeps Hangul out
// of components). No Chinese names are made up — zh-CN shows the English ones.
import type { Locale } from '../../i18n';

export const SITE = {
  /**
   * The public brand (2026-11-27 — user: "랜딩페이지에서 solosquad 이름을 agenxy로 바꿔줘"): the marketing site
   * says agenxy, always lower case (in every language, at a sentence start too); the product inside
   * (the app, the engine, the CLI) stays SoloSquad for now. Shown through BrandMark.
   */
  brand: 'agenxy',
  /**
   * 상호 (user, 2026-11-24) · English name (2026-12-20 — user: "영문 상호는 Jeseul"). zh-CN shows the
   * English one (no Chinese name is made up).
   */
  company: { ko: '주식회사 제슬', en: 'Jeseul', 'zh-CN': 'Jeseul' } as Record<Locale, string>,
  /** 사업자등록번호 (2026-12-20 — user: "푸터에 사업자등록번호 157-87-03658 기재"), the same in every language */
  registrationNo: '157-87-03658',
  /** 사업장 주소 (user, 2026-11-24) · English address (2026-12-20, the user's spelling) */
  address: {
    ko: '서울 강남구 언주로134길 18, 5층 라32호',
    en: 'Ra32-ho, 5F, 18 Eonju-ro 134-gil, Gangnam-gu, Seoul, 06061, Republic of Korea',
    'zh-CN': 'Ra32-ho, 5F, 18 Eonju-ro 134-gil, Gangnam-gu, Seoul, 06061, Republic of Korea',
  } as Record<Locale, string>,
  /** 대표자 = 개인정보 보호책임자 · English "Jung Seungwon" (2026-12-20, family name first — the user's order) */
  owner: { ko: '정승원', en: 'Jung Seungwon', 'zh-CN': 'Jung Seungwon' } as Record<Locale, string>,
  /** the public contact address (2026-12-20 — user: contact@agenxy.app) */
  email: 'contact@agenxy.app',
  /**
   * The company page's partners (2026-12-05 — user: "파트너는 클로베어, 부르르에이아이, Outstanding Pros 3곳"),
   * their names as they write them, in every language (no logos yet — names in text). Clients are on hold.
   */
  partners: ['클로베어', '부르르에이아이', 'Outstanding Pros'],
  /** the privacy policy's 시행일 — move it (and CONSENT_VERSION in marketing/wrangler.toml) when the text changes */
  policyEffective: '2026-12-07',
  /** the policy page — the user keeps /privacy (2026-11-14); `/policy` redirects here */
  policyPath: '/privacy',
  /** the terms of use (이용약관, 2026-12-05) — its 시행일; move it when the text in terms.ts changes */
  termsEffective: '2026-12-07',
  termsPath: '/terms',
  /** The company page (제슬) and the family site 토론철 (2026-12-05). */
  companyPath: '/company',
  toronchul: 'https://toronchul.app',
  /**
   * The footer's icons on the right (2026-12-20 — user: "푸터 오른쪽에 깃허브 아이콘 추가하고 링크 … 나중에 sns
   * 만들면 아이콘 추가할거임"): one entry per channel, in order. Add an SNS here and its mark in SiteFooter's MARKS.
   */
  socials: [{ id: 'github', href: 'https://github.com/jeseul-inc/agenxy' }],
  /** The developer pages (2026-12-20): the manual and the changelog */
  docsPath: '/docs',
  changelogPath: '/changelog',
} as const;
