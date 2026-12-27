# agenxy.app 검색과 AI 답변 노출

소규모 사업자가 AI 에이전트로 맡길 수 있는 업무를 검색했을 때 해당 솔루션과 도입 조건을 찾을 수 있게 한다. 브랜드 표기는 agenxy로 통일한다. 제품 설명과 실제 도입 비용이 검색 결과 및 AI 답변에서 정확히 인용되는지도 확인한다.

- [구현 범위](../product/prd/v2.1.2_seo-and-geo.md)와 [배포 절차](../operations/website-deployment.md)를 분리해 관리한다.
- [기준선과 고정 질문](../reports/seo-geo/baseline_261227.md)을 유지하고 같은 질문으로 비교한다. 제출 건수, 실제 색인 수, AI 언급과 공식 URL 인용을 각각 집계한다. 확인할 수 없는 값은 미확인으로 남긴다.
- 실측은 [주제별 보고서](../reports/seo-geo/)에 날짜를 붙여 기록한다. 아래 명령의 실행 위치는 저장소의 marketing/이다.

## Search engines and AI search (PRD v2.1.2)

`npm run build:web` ends with `web/scripts/prerender.mjs`, which draws every public page in every
language into `public/` — text, title, description, canonical, hreflang, link preview, JSON-LD — so a
crawler that runs no JavaScript reads the whole page.

- **Addresses**: ko has no prefix, `/en/…`, `/zh/…` (`web/src/marketing/routes.ts` — the one list the
  router, the pre-render, the sitemap and the tests read). Nobody is redirected by language; a strip
  offers the reader's own. `/docs` is a 301 to the first chapter.
- **Words**: titles and descriptions `web/src/marketing/messages/seo.ts` · the landing's questions
  `messages/faq.ts` (also the FAQPage data and `llms.txt`).
- **Files**: `robots.txt` · `sitemap.xml` · `llms.txt` · `llms-full.txt` (`.ko.txt`) ·
  `/docs/<chapter>.md` (ko, `/en/…`) · `_headers` — `web/src/marketing/seo/files.ts`. `lastmod` is the
  day of the last commit to the page's words, so build from a full clone (a shallow one leaves it out).
- **AI training crawlers**: `ALLOW_AI_TRAINING` in `seo/files.ts` (S3) — `false`: closed to them, open to
  search and answer crawlers. Cloudflare's dashboard must agree:
  - Security → Settings → *AI Crawler and Agent access policies*: Search and Agents **Allow**, Training
    **Disallow**. Never **Block**: since 2026-09-15 it also blocks Googlebot, Bingbot and Applebot, which
    crawl for search and training alike.
  - *Bot Preference Sync* (formerly managed robots.txt) **off** once the site serves its own
    `robots.txt`: it puts Cloudflare's list on top of ours, and that list closes the site to Baiduspider.
  - With the sync off, Disallow is only a request, so block the training-only crawlers one by one under
    AI Crawl Control → Security (Amazonbot, Bytespider, CCBot, ClaudeBot, GPTBot, Meta-ExternalAgent).
- **Not indexed**: `/login`, `/login/help`, `/demo` (each language), `/demo/app/…`, `/api/…`.
- **Preview images**: `web/src/marketing/brand/og/`, redrawn by hand with `web/scripts/og-images.mjs`.
