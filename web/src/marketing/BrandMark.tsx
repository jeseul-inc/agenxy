// The public brand's mark on the marketing site (2026-11-27 — user: "랜딩페이지에서 solosquad 이름을 agenxy로
// 바꿔줘"): the product is SoloSquad inside (the app, the engine, the CLI); the site the public sees is
// agenxy, always lower case. The logo (2026-11-30, direction A "열린 x" — identity/logo/agenxy/) is drawn
// inline so it follows the theme: the letters in the text colour, the open x in --cheek, the design
// system's pink (a logo-only exception — UI elements still do not use --cheek). One place for the
// landing's top bar, the footer and the privacy page.
import { SITE } from './messages/site';
import { BRAND_BODY, BRAND_POINT, BRAND_VIEWBOX } from './brand/paths';

export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`brand-mark ${className}`.trim()}
      data-testid="brand-mark"
      viewBox={BRAND_VIEWBOX}
      role="img"
      aria-label={SITE.brand}
      focusable="false"
    >
      <title>{SITE.brand}</title>
      <path fill="currentColor" d={BRAND_BODY} />
      <path className="brand-mark-point" d={BRAND_POINT} />
    </svg>
  );
}
