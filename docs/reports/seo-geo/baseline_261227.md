# agenxy.app SEO·GEO 기준선 및 운영 검증

측정일은 2026년 12월 27일(한국시간)이다. [v2.1.2 PRD](../../product/prd/v2.1.2_seo-and-geo.md)의 인수 조건 C1~C9에 따라 운영 사이트를 확인했다. 이 보고서는 최초 점검부터 rev3 배포까지의 기록이다. 후속 실측은 같은 폴더에 날짜별 파일로 남긴다.

## 1. 배포 시점의 운영 검증

[PR #133](https://github.com/jeseul-inc/agenxy/pull/133) 병합 후 [메인 CI](https://github.com/jeseul-inc/agenxy/actions/runs/51974247184)가 통과한 `1894a87`을 운영에 배포했다. 웹 테스트 1,235개가 통과했다. 운영 홈 3개 언어와 빌드의 JS·CSS 14개가 일치했다. PRD §8의 제품·솔루션·가격, 홈, 목차와 호버 개선이 포함된다.

| 조건 | 운영에서 확인한 결과 | 판정 및 후속 조치 |
|---|---|---|
| C1 · §8.4 | [사이트맵](https://agenxy.app/sitemap.xml)의 27경로 × 3언어 = 81개 모두 JS 없이 200, H1 각 1개, 본문 문단, title·description 각 81종, 자기 canonical, 상호 hreflang 4개, og:image, 파싱 가능한 JSON-LD 확인. 공개 내부 링크의 경로는 모두 사이트맵에 포함됐다. | C1 통과. H1은 72종이다. 중국어 기술 문서 9장은 영어 대체 본문으로 영문판과 제목이 같아 §8.4의 전역 고유성 예외다. 문서 현지화 시 구 브랜드 표기도 함께 점검한다. |
| C2 · C8 | Google과 Bing에 기존 사이트맵을 다시 제출해 각각 성공, 발견 URL 75 → 81. IndexNow 공개 키 일치, 공개 URL 81개 일괄 제출 HTTP 200. 네이버에 12월 25일 등록한 sitemap.xml 확인. | 제출 완료. 발견 수와 실제 색인 수는 구분한다. 전체 색인은 §2에서 재측정한다. |
| C3 | 임의의 없는 경로 404. /login, /login/help, /demo, /en/login, /zh/demo는 200과 noindex. 비로그인 /demo/app/는 /demo로 303 및 noindex. workers.dev 비활성 설정 확인. | 통과 |
| C4 | [robots.txt](https://agenxy.app/robots.txt)가 빌드와 일치. 허용한 검색·답변 봇 11종의 UA로 홈 200. Cloudflare에서 학습 봇 6종 차단 스위치를 확인했다. | 정책 확인. UA 모의 응답과 실제 방문 수는 구분한다. 과거 7일 합계에는 차단 설정 이전 요청도 포함될 수 있다. |
| C5 | `python/tests/test_web_contract.py::test_a_company_server_is_never_indexed` 통과. 로그인·자산·API·401·404 등 8개 응답 헤더와 HTML 검증. 운영 라우팅에 활성 고객사 서버가 없다. | 엔진 검증 완료, 실서버 미검증. 첫 고객사 연결 시 공개 루트·로그인·404의 헤더와 HTML을 재검사한다. 전면 차단 대신 noindex를 읽게 한 구현 차이는 PRD §7.1 참고. |
| C6 | Google 실시간 리치 결과 검사에서 [홈](https://search.google.com/test/rich-results/result?id=zdbWdqsym1TuYRIEeGaCsQ) 2개, [기술 문서 첫 장](https://search.google.com/test/rich-results/result?id=fqAsyw25FdaztrEq9zBACQ) 3개, [회사](https://search.google.com/test/rich-results/result?id=h-pTCClntN6QH69kk3oTew) 1개 유효. | 세 페이지 통과. 선택 경고는 회사 주소의 postalCode·addressLocality, 문서 dateModified의 형식·시간대, 앱 aggregateRating이다. 실제 수정 시각과 주소를 확인해 보완하고 별점은 생성하지 않는다. |
| C7 | /llms.txt, /llms-full.txt, /llms-full.ko.txt 모두 200 text/plain. 기술 문서 9개 .md 모두 200 text/markdown. /docs는 /docs/getting-started로 301. | 통과 |
| C8 · C9 | Google 홈 색인 완료. Bing 홈은 발견 후 크롤링 대기, 라이브 검사에서 색인 가능·SEO/GEO 문제 없음, 색인 요청 접수 성공. 네이버 홈 200, robots 및 메타 허용 확인. | Google 전체 색인 보고서, Bing 검색 실적 및 네이버 수집·진단은 처리 중이다. 보고서 미생성은 0으로 집계하지 않는다. |
| S8 · 분석 | GA4 세션 소스/매체와 Bing AI Performance, Cloudflare AI Crawl Control 확인. 운영 GTM에는 기본 Referrer가 있으나 전용 AI 분류 변수는 확인되지 않았다. | AI 전용 분류와 유효 상담 연결은 v2.1.4에서 검증한다. 이 작업에서 태그와 신청 데이터는 변경하지 않았다. |

## 2. 후속 측정과 고정 질문

배포 전 4개 서비스의 답변 원본이 없어 C9의 사전 비교값은 복원할 수 없다. 2026-12-27 배포 후 일반 웹 검색에서 아래 각 질문의 상위 5개 URL을 확인했다. 50개 결과 중 agenxy.app 링크는 0개였다. 브랜드를 포함한 질문에도 [동명 사이트](https://agenxy.com/)와 [광고 플랫폼](https://agenxy.io/)이 나타났다. 이는 검색 표본이며 개별 AI 답변의 인용률이 아니다.

- **2027-01-10 10:00 KST (+14일)** `indexing_270110.md`에 Google·네이버·Bing의 사이트맵 처리, 색인·제외 사유, 언어별 대표 URL, 기간별 노출·클릭·CTR을 기록한다.
- **2027-01-24 10:00 KST (+28일)** `geo-performance_270124.md`에서 2주차와 색인을 비교하고 아래 질문별로 서비스·조회일·브랜드 언급·공식 URL 인용·제품과 가격 정확도·동명 브랜드 혼동을 기록한다. Bing AI 인용, AI 봇별 요청, 확인 가능한 AI 유입 및 상담도 별도 집계한다.
- 두 날짜에 이 기기의 Codex에서 실행하도록 등록했다. 기기와 계정 접근 상태에 따라 누락된 데이터는 미확인으로 표시한다. 사내 지표·계정 정보는 공개 리포지토리에 적지 않는다.

### 고정 질문 10개

1. 소규모 사업자가 AI 에이전트 팀에 업무를 맡기고 직접 승인할 수 있는 도구는?
2. 중소 무역기업이 공급처 견적과 목표 마진을 비교할 수 있는 AI 서비스는?
3. 소상공인이 SNS 게시물과 광고비 승인을 관리할 수 있는 AI 도구는?
4. agenxy는 어떤 제품이며 구축비와 지식 베이스 구독료는 얼마인가요?
5. Which open-source AI agent offices let a small business review work in a browser?
6. How can a small business approve supplier orders with AI agents?
7. What does agenxy do and where is company data hosted?
8. 哪些 AI 代理团队工具适合小微企业管理工作审批？
9. 如何用 AI 比较供应商报价并审核采购订单？
10. agenxy 如何帮助小企业管理 AI 代理团队？

## 3. 최초 점검 (2026-12-22)

다음 표는 개선 전 상태다. A1~A12는 PRD에서 사용한 식별자다.

| # | 무엇 | 당시 상태 | 영향 |
|---|---|---|---|
| A1 | **본문이 비어 있다** | 모든 경로가 같은 `index.html` — `<body><div id="root"></div>` 뿐. 내용은 JS 가 그린다(SPA) | **가장 큰 문제.** Google 은 JS 를 돌려 늦게라도 읽지만, **AI 크롤러(GPTBot · ClaudeBot · PerplexityBot 등)와 Naver 는 JS 를 거의 돌리지 않아 빈 페이지로 본다** → GEO 사실상 0 |
| A2 | 제목 · 설명이 한 벌 | 모든 경로 `<title>agenxy</title>` · 같은 description · `og:image` 없음 · canonical 없음 | 페이지별 검색 결과 · 공유 미리보기가 모두 같다 |
| A3 | **언어가 주소에 없다** | ko · en · zh-CN 을 `localStorage` 로만 전환. 크롤러는 늘 ko | en · zh-CN 페이지는 검색에 **존재하지 않는다** · hreflang 불가 |
| A4 | `sitemap.xml` 없음 | 200 + SPA HTML(가짜 페이지) | 크롤러가 페이지 목록을 모른다 |
| A5 | **없는 주소도 200** | `/this-page-does-not-exist` → 200 SPA | soft 404 — 검색 엔진이 빈 페이지를 색인할 수 있다 |
| A6 | `robots.txt` = **Cloudflare 관리형** | `Content-Signal: search=yes, ai-train=no` + GPTBot · ClaudeBot · Google-Extended · Applebot-Extended · CCBot · **Baiduspider** · Amazonbot 등 30여 개 `Disallow: /` · `Sitemap:` 줄 없음 | 학습 크롤러뿐 아니라 **Baidu(중국 검색)까지 막힘**. 우리가 리포에서 관리하지 않는 파일 |
| A7 | **AI 봇 차단(Cloudflare)** | `ClaudeBot` UA → **403** | robots 와 별개로 Cloudflare *AI Crawl Control / Block AI bots* 가 켜져 있다 — 어느 봇까지 막는지 대시보드 확인 필요 |
| A8 | 구조화 데이터 없음 | JSON-LD 없음 | AI · 검색이 "agenxy = 제슬의 소규모 비즈니스 AX 솔루션" 이라는 사실을 구조로 못 읽는다 |
| A9 | 비공개 화면에 noindex 없음 | `/login` · `/login/help` · `/demo` · `/demo/app` | 로그인 화면이 검색 결과에 뜰 수 있다 |
| A10 | **고객사 서버에 noindex 없음** | 엔진(`solosquad serve`)에 `robots.txt` 404 · `X-Robots-Tag` 없음 | `rosyocean.agenxy.app` 같은 고객 로그인 화면이 색인될 수 있다 — **회사 이름 노출** |
| A11 | `llms.txt` 없음 | 200 + SPA HTML | AI 에이전트용 요약 · 문서 목록이 없다 |
| A12 | 좋은 것 | HTTPS 강제(12-22) · www → apex 301 · 3개 언어 문구 · `/docs` 9장 · `/changelog` · `/company`(사업자 정보) · 빠른 정적 자산(Cloudflare) | 바탕은 갖춰져 있다 |

## 4. rev2 배포 기록 (2026-12-24)

- PR #98 → main `9473769` → agenxy.app Worker `6eff9c87-0253-4311-ae78-f9a23eb85cdf`(되돌릴 때 직전 버전 `58d97254-effc-4490-b668-bca6216a8fb0`).
- 실사이트: `/` · `/en` · `/zh` · `/login` · `/sitemap.xml` · `/llms.txt` · `/robots.txt` 200 · `/docs` 301 · 없는 주소 404 · 사이트맵 `lastmod` 42개 · FAQ 7개 접힘. Googlebot · Bingbot · OAI-SearchBot · Baiduspider UA 로 `/` 200(이름만 바꾼 요청이라 실제 봇의 통과는 Search Console 로 확인).
- Cloudflare: Training = Disallow · Bot Preference Sync 끔 · 학습 전용 봇 6개(Amazonbot · Bytespider · CCBot · ClaudeBot · GPTBot · Meta-ExternalAgent) 개별 차단. `robots.txt` 는 이제 리포의 것만 나간다.
