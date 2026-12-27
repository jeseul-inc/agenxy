# agenxy.app marketing operations

[Worker source](../../marketing/) · [SEO and GEO baseline](../reports/seo-geo/baseline_261227.md)

Run commands from the repository root when they start with `cd marketing`. Otherwise run Worker commands from `marketing/`.

> **Public brand: agenxy** (decided 2026-11-27). The product is SoloSquad internally (the app, the
> engine, the CLI, the demo app under `/demo/app`); the marketing site the public sees — the landing,
> the login router, the demo login, the request modal, `/privacy`, the page title and Open Graph
> tags — says **agenxy**, always lower case. One constant: `web/src/marketing/messages/site.ts`
> `SITE.brand`, drawn by `web/src/marketing/BrandMark.tsx` — the agenxy logo (2026-11-30, the open x in the
> design system's pink `--cheek`; kit in `identity/logo/agenxy/`) as an inline SVG named "agenxy". The
> marketing build's head carries the logo's favicon and apple-touch icon (`web/src/marketing/brand/`)
> instead of the product's; the customer build keeps SoloSquad's.

The outward-facing site (decision 62, PRD v2.1.0 §3.6): the landing, the login router, the demo
login, **the demo itself** and the demo account request. Company servers never serve these. A
company server's `/` is its own login, and the customer web build carries none of this code, copy
or example data (C62).

- **Static pages**: the marketing build of `web/` (`npm --prefix ../web run build:marketing` →
  `marketing/public/`), served by Workers Static Assets. `/login`, `/login/help`, `/demo`,
  `/privacy` (the privacy policy), `/docs/<chapter>` (the product manual, read from `docs/manual/` at build time) and `/changelog` (`CHANGELOG.md`, 2026-12-20) are one HTML file each, per language (below); `/demo/app/…` is one page with its own router. Any other address is a real 404. `/policy`
  gets a **301 to `/privacy`** from the Worker (it runs first for that path).
- **The demo** (`/demo/app/…`, 2026-11-13): the customer web's own screens running in the
  browser against an in-memory engine (`web/src/demo/`) — the example company 모아 리빙 and its
  three scripted workflows (재무 · 소싱 · SNS) with their approval points, in ko · en · zh-CN.
  **No demo server, no engine, nothing saved**: a reload starts over. One demo for everyone; a demo
  account only adds its company's name (settings → company) and its end date (the demo band).
  It loads as its own chunk, so the landing never downloads it.
- **Worker** (`src/index.ts`, Cloudflare Workers + D1):

| Route | What it does |
|---|---|
| `POST /api/login/route` | A **plain form post** `{code, id}`, so it works without JS, always answered with a **303**. A known active company code → `https://<company server>/login?u=<id>` (the ID is passed through as typed: no code prefix, never stored or checked beyond length and characters). The reserved code `demo` → `/demo?u=<id>`. Unknown, suspended, malformed or over the limit → `/login/help`. Every answer runs the same D1 lookup and is padded to the same time (`ROUTE_PAD_MS`, 250 ms). Limit per hashed IP: 10 a minute and 60 an hour. No password ever reaches this route |
| `POST /api/inquiry` | A demo account request (JSON from the modal) → D1 `inquiries` (status `new`) plus one `inquiry_log` row (`created`). No registration number since 2026-12-07 (a `company_no` sent by an older page is dropped; older rows keep theirs); a required `phone` when a demo account is asked for. Since 2026-12-07 the modal is **상담 문의**: every request asks for both (`requests` = demo + consult), and it also carries `purposes` (diagnosis · ax_grant · partnership, one or more), `markets` (kr · cn · us · jp · vn · other, one or more; `markets_other` text with other — migration `0006`) and a required `message`; the company's country is no longer asked — `country` comes from the phone's code (82 → kr, 86 → cn, else other). **A request that asks for a demo account gets it at once** (2026-11-13 — no review step; below): the answer is `{ok, demo: {id, password, company_name, expires, reused}}`, the request becomes `issued` and logs `issued`. Spam protection: a honeypot field (`website`, answered as received and dropped), the 3-second rule (a signed token from `GET /api/form-token`), a per-IP limit (5 an hour), 3 per email a day, and **3 new demo accounts per IP a day** (`DEMO_ISSUE_LIMIT_PER_IP_DAY` — past it the request is kept as `new` without an account, for the agency). Turnstile only runs if `TURNSTILE_ENABLED = "true"`; it is off by default because it is blocked in mainland China. Neither the IP nor the user-agent is stored |
| `POST /api/demo/login` | The demo login: a **plain form post** `{username, password}` from `/demo` (works without JS), same-origin only. The username is the request's email (or an internal ID like `solosquad`), any case. No registration number since 2026-12-07 (one sent by an older page is ignored). The password is checked against its PBKDF2 hash, the account must be neither expired nor revoked (an internal account may have no end). Success → **303 `/demo/app`** with the session cookie. Every failure (wrong ID or password, expired, revoked, cross-site, over a limit) is the same **303 `/demo?error=1`**, padded to the same time. Limits: the router's per hashed IP (10 a minute, 60 an hour) plus 20 an hour per demo ID |
| `GET /api/demo/me` | `{demo_id, company_name, owner_name, locale, expires}` for the signed-in demo account (`expires` null = no end; `owner_name` — 2026-12-07 — the owner the demo shows, set only on internal accounts with `demo create --name`, null = the demo ID), or 401 |
| `POST /api/demo/event` | One usage event `{kind: view \| action, detail}` (JSON, same-origin, signed in; detail = 1–80 of `A-Z a-z 0-9 _ . : / -`, e.g. `/o/moa/w/hq/office`, `run:finance-monthly`, `approve:pay`). Under the `workflow_` prefix only the KPI's names are taken, as `action`s: `workflow_started:<finance\|sourcing\|sns>` and `workflow_done:<finance\|sourcing\|sns>:<approved\|declined>` (once per run — below). 30 a minute and 300 an hour per account |
| `POST /api/demo/logout` | Forgets the cookie, records `logout` |
| `/demo/app`, `/demo/app/*` | Let through only with a demo session (the Worker runs first for these paths); without one → 303 `/demo` |
| `GET /api/config` · `GET /api/form-token` | What the pages need (the consent version, Turnstile on/off) and the form-opened token |
| cron (daily 03:17 UTC) | Deletes inquiries past `retain_until` with their log, demo usage events older than `RETAIN_DAYS`, and demo accounts that ended (expired or revoked) that long ago, with their events (`RETAIN_DAYS`, 365) |

There is **no admin HTTP API**. The agency works through `wrangler d1 execute` (below), so nothing
on the internet needs guarding.

The demo login (`/demo`) is a plain form posted to this Worker (`POST /api/demo/login`) with two
fields (2026-12-07): `username` (labelled 이메일 — the request's email, or an internal ID) and
`password`. The session is an **HMAC-signed cookie** (`ss_demo`, secret `DEMO_SECRET`;
HttpOnly, Secure, SameSite=Lax, Path=/) carrying the demo ID, the company name, the locale and the
session's end (12 hours, or the account's end when sooner). It is checked against D1 on every use,
so `revoke` or an expiry ends a session at once. Passwords are PBKDF2-SHA256 with a per-account
16-byte salt at **100 000 iterations — the most Workers allow**. One WebCrypto file,
`scripts/lib/password.mjs`, serves the Worker and the CLI. The customer demo password follows an
easy rule (below) by the owner's choice, so it is guessable from the email and the phone: what
keeps a stranger out is the limits (20 tries an hour per
ID, 10 a minute per IP) and that the demo holds only example data.

**Usage data** (`demo_events`): login, logout, a screen viewed (its address without ids) and a
button pressed (run · approve · decline · a scripted chat intent · review · start over · a locked
setting · 상담 요청). Never what was typed, no IP, no user-agent — the same stance as the inquiries,
and the same retention (`RETAIN_DAYS`).

**The company registration number** is no longer asked (2026-12-07 — user: "사업자 번호 받는거 빼자").
The `company_no` · `company_no_kind` columns stay for older rows (new inquiries store NULL, new demo
accounts `''`). `scripts/lib/company-no.mjs` is kept only to show an older row's number in the CLI.

**The phone** (`phone`, 2026-11-13) is required when a demo account is asked for, stored as digits
(`scripts/lib/phone.mjs`). Korean numbers get their hyphens as typed (`010-1234-5678`,
`02-123-4567`, `031-123-4567`, `1588-1234`) and must be 02 + 7–8 digits, 0X(X) + 8–9, or 15xx–19xx
+ 4; other countries' are 6–15 digits (a country code is just leading digits).
Since 2026-11-14 the request has a **country-code select** beside the number (`phone_dial`: `82`
(default) · `86` · `81` · `1` · `84` · `852` · `886` · `65`, or `other` = the whole international
number, country code first) and the phone is **stored in E.164** (`+821012345678` — the national
number's leading 0 dropped; a Korean number may be typed with or without it; a Chinese one is an
11-digit mobile). `checkDialPhone` · `formatDialPhone` in `phone.mjs`; a request without
`phone_dial` (an older page) uses the country it sent (kr → 82, cn → 86, else `other`). The demo
password still takes the last four digits. **The messenger field is gone** — `reach_kind` ·
`reach_value` are no longer read or stored (the columns stay, NULL, for older rows).

**The demo account on the request** (2026-11-13, `src/demo.ts` `issueDemo`):
- **ID** = the request's email, lower case.
- **Password** = the word for the email's first letter + the **last four digits of the phone**
  (`abc123@gmail.com` + `010-1234-5678` → `apple5678`). No leading letter → the first a–z letter in
  the email; none at all → `squad`. The words (`scripts/lib/demo-password.mjs`):

  | a apple | b banana | c cat | d dog | e egg | f fish | g grape | h house | i ice |
  |---|---|---|---|---|---|---|---|---|
  | **j** juice | **k** kite | **l** lemon | **m** moon | **n** nest | **o** orange | **p** penguin | **q** queen | **r** river |
  | **s** squad | **t** tiger | **u** umbrella | **v** violin | **w** water | **x** xray | **y** yellow | **z** zebra | |

- **End** = `DEMO_DAYS` (14) days.
- Only the PBKDF2 hash is stored; the plain password is in the submit's answer, to that browser
  only, and the modal's completion screen shows it with the number, ID and end and a button to
  `/demo` that fills the number and the ID (never the password, never in the address).
- **The same email again** keeps its one account: the password follows the new phone, the number,
  company and language follow the new request, the end moves out (never in), and the new request is
  linked (`inquiries.demo_account`, `demo_accounts.inquiry_id`).
- Not issued (the request is kept as `new`): the account was revoked, the ID belongs to an internal
  account, or the IP has had its 3 new accounts today.
- `src/mail.ts` `sendDemoMail` is the hook for mailing the account later — it sends nothing yet, so
  the completion screen promises no mail.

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

## D1 schema (`migrations/0001_init.sql` · `0002_company_no.sql` · `0003_demo_accounts.sql` · `0004_demo_auto_issue.sql`, PRD §3.6.3)

- `inquiries`:
  - id (ULID), created_at, updated_at
  - the form: company, company_no (digits; `0002`, NULL only on older rows — which may hold
    letters), company_no_kind (`business` · `corporate` · `foreign`; `0004`), business_type,
    country, contact_name, email, phone (E.164 since 2026-11-14, digits before; `0004`), reach_kind, reach_value (NULL since 2026-11-14 — no messenger field), wants, requests
    (`demo` · `consult`), message
  - consent: consent_required, consent_demo (DM6 ⓑ), consent_version, consent_news
  - locale, source (`landing_hero` · `landing_start` · `pricing` · `demo_login`), opened_at
  - handling: status (`new` · `reviewed` · `issued` · `rejected`), reviewed_at, reviewed_by,
    review_note, demo_account (the account it was answered with — several requests from one email
    share one; `0004`), demo_id (unique, from before `0004`, no longer written), demo_issued_at,
    demo_expires_at, retain_until
- `inquiry_log`: inquiry_id, ts, actor, action (`created` · `reviewed` · `issued` · `rejected` ·
  `extended` · `revoked`), detail (JSON, no personal data)
- `login_routes`: code (a-z and 0-9, 3–20 characters), kind (`customer` · `demo`), server_url,
  status (`active` · `suspended`), note, updated_at, updated_by. The migration seeds the reserved
  `demo` row. `demo` and codes ending in `demo` can't be given to a company
- `demo_accounts` (`0003`, remade by `0004`): id (the request's email · an internal ID like
  `solosquad` · older `samsungDemo`), id_lower (unique — logins ignore case), inquiry_id (the latest
  request), company_no (digits), company_no_kind, company_name, locale, password_hash
  (`pbkdf2-sha256$<iterations>$<salt>$<hash>`), created_at, created_by (`system` when issued on a
  request), updated_at, expires_at (NULL = no end), revoked_at, internal (the agency's own)
- `demo_events` (`0003`): demo_id, at, kind (`login` · `logout` · `view` · `action`), detail (≤ 80)
- `rate_limits`: fixed windows per hashed IP (and per demo ID / account for the demo), kept for at
  most a day

## Run it locally (no Cloudflare account needed)

```bash
cd marketing
npm ci
cp .dev.vars.example .dev.vars          # FORM_SECRET · IP_SALT · DEMO_SECRET for local use
npm run build:web                        # web/ marketing build (with the demo) → marketing/public
npm run migrate:local                    # the local D1 in .wrangler/
npx wrangler dev --port 8796 --ip 127.0.0.1
node scripts/route.mjs add moa http://127.0.0.1:8792     # local D1: http://127.0.0.1 is allowed
# a demo account: send a request with 데모 계정 from the landing (or /demo → 데모 계정 신청하기);
# the completion screen shows the number, ID and password → 데모 시작하기
# an internal account with no end (the password from stdin, never an argument):
node scripts/inquiry.mjs demo create --id <email> --company-name jeseul --name 정승원 --phone <number> --no-expiry   # --phone: the request rule (word + last four), printed once; without it the password is asked twice (no echo) or piped (one line)
# → http://127.0.0.1:8796/demo (Chrome keeps the Secure cookie on http://127.0.0.1)
```

Tests run the Worker in Miniflare with an in-memory D1 and need no credentials:

```bash
npm test           # vitest: the worker project (workerd + D1) and the scripts project (Node)
npm run typecheck
```

## Agency CLI (`wrangler d1 execute`)

Add `--remote` to work on the deployed D1; without it, the scripts use the local D1. The handle
recorded on every change is `$SOLOSQUAD_HANDLE` (else `$USER`).

```bash
# login routes (the last step of setting up a customer, I28)
node scripts/route.mjs list
node scripts/route.mjs add <code> [https://office.<customer>.com] [--note …]   # no server = https://<code>.agenxy.app
node scripts/route.mjs suspend <code>          # → the neutral page
node scripts/route.mjs resume <code>

# demo account requests
node scripts/inquiry.mjs list [--status new|reviewed|issued|rejected]
node scripts/inquiry.mjs show <id>
node scripts/inquiry.mjs review <id> [--note …]
node scripts/inquiry.mjs reject <id> --note …
node scripts/inquiry.mjs issue <id> [--days 14] [--phone <digits>]
node scripts/inquiry.mjs extend <id> --days 7          # the inquiry's demo account
node scripts/inquiry.mjs revoke <id>                   # the inquiry's demo account

# demo accounts
node scripts/inquiry.mjs demo list                     # id (email) · status · end (or "no end") · internal/customer · number · locale · logins · last login · inquiry · company
node scripts/inquiry.mjs demo create --id <id> [--company-name …] [--no-expiry | --days N] [--locale ko|en|zh-CN]
                                                       # an internal account; the password from stdin (piped, or typed twice without echo)
node scripts/inquiry.mjs demo extend <demo id> --days 7  # from its end, or from now when it has ended
node scripts/inquiry.mjs demo revoke <demo id>         # its session ends at once
node scripts/inquiry.mjs demo delete <demo id>         # the account and its usage (test data)
node scripts/inquiry.mjs demo usage <demo id>          # workflow runs started/finished, logins, screens viewed, buttons pressed
```

Demo accounts are issued by the Worker when the request comes in, so `issue` is for the rest —
a lost password, a fixed number, a request kept without an account (its IP was over the daily cap,
or it came before 2026-11-13):
- the ID is the request's email; an existing account keeps its ID, gets the new password and
  number, and its end moves out (never in). A revoked account is not re-issued — `demo delete` it
  first; an internal one is refused;
- the password follows the rule (word + the phone's last four — `--phone` stands in for an older
  request without one); with no phone at all a 16-character random password is made. It is printed
  **once**, in your terminal; only its hash is stored;
- the request gets `issued`, `demo_account` and `demo_expires_at` and a log row, and a mail draft
  in the request's language is printed for you to send from the agency mailbox (DM4) — the ID (the
  email) and the password.

`demo create` makes the agency's own account (`internal`): any ID (an email, or 3–40 letters,
digits, `. _ -`), no registration number (2026-12-07), `--no-expiry` for no end. The password is
read from stdin — never pass it as an argument (it would land in the shell history and the process
list). Requests never touch an internal account.

`--remote` works on the deployed D1 the same way. `extend` and `revoke` keep the request's
`demo_expires_at` and log in step with the account.

## The phone by country (2026-11-14)

The phone's country-code select picks its format (`scripts/lib/phone.mjs`, shared by the Worker, the
CLI and the web): 한국 — Korean rules, hyphens as typed; 중국 — a mobile, 11 digits from 1,
`1XX-XXXX-XXXX`, `+86` / `0086` taken off; 기타 — the whole number, 6–15 digits. The registration
number by country (사업자등록번호 · 법인등록번호 · 统一社会信用代码) was asked until 2026-12-07; older rows
keep it, and `company-no.mjs` still shows it in `list`.

## Demo KPI — accounts that ran a workflow to the end (2026-11-14)

The demo app sends `workflow_started:<id>` when a run starts and, once per run, `workflow_done:<id>:<approved|declined>`
when it reaches its end (`web/src/demo/engine.ts`; the seeded history sends none). The share of
logged-in demo accounts with at least one finished run in a period:

```sql
-- npx wrangler d1 execute agenxy-site --remote --command "…" (dates in ISO, UTC)
SELECT count(DISTINCT l.demo_id)                                               AS logged_in,
       count(DISTINCT d.demo_id)                                               AS finished_one,
       round(100.0 * count(DISTINCT d.demo_id) / max(count(DISTINCT l.demo_id), 1), 1) AS pct
FROM demo_events l
LEFT JOIN demo_events d
  ON d.demo_id = l.demo_id AND d.kind = 'action' AND d.detail LIKE 'workflow_done:%'
 AND d.at >= '2026-11-01' AND d.at < '2026-12-01'
WHERE l.kind = 'login' AND l.at >= '2026-11-01' AND l.at < '2026-12-01';
```

Add `AND l.demo_id IN (SELECT id FROM demo_accounts WHERE internal = 0)` to leave the agency's own
accounts out. Per account, `node scripts/inquiry.mjs demo usage <demo id>` prints a line like
`workflow runs: started 3 · finished 2 (approved 1 · declined 1) · finance 2/1 · sourcing 0/0 · sns 1/1`.

## Terms of use (`/terms`, 2026-12-05 · updated 2026-12-07)

**법률 검토 전 초안** — like the privacy policy below: our own text, not reviewed by a lawyer yet, and
the page does not say so. imweb's terms (imweb.me/terms) were used only as the list of articles a
Korean SaaS's terms carry. Text: `web/src/marketing/messages/terms.ts` (16 articles + 부칙; ko is
authoritative). Effective date: `SITE.termsEffective` in `web/src/marketing/messages/site.ts`. The
build service, its price and refunds are left to the separate contract (제8조). The footer links it
before the privacy policy. The Worker needs nothing: `/terms` is a pre-rendered file.

## Privacy policy (`/privacy`, 2026-11-14)

**법률 검토 임시 통과**(2026-12-07, 결정 70 — user: *"법률 검토는 아임웹 참고했으니까 임시 통과"*) — the
text is written from what this code does, using the imweb policy only as the list of sections a
Korean SaaS policy covers; a lawyer has not reviewed it. The page itself does not say so; this note
does. The en and zh-CN texts had one review pass by Claude in place of a human review (결정 70). The Korean text is authoritative, en and zh-CN
are translations (the page says the Korean version prevails).

- Text: `web/src/marketing/messages/policy.ts` (12 sections: purpose, items, retention, deletion,
  third parties, processors and transfer abroad, rights, safety, cookies, officer, remedies,
  changes). Who and when: `web/src/marketing/messages/site.ts` (representative, contact email,
  effective date). The site footer (landing, `/privacy`, `/login`, `/login/help`, `/demo`) reads
  the same file.
- Keep in step: when what is collected, how long it is kept (`RETAIN_DAYS`, `DEMO_DAYS`, the
  cron), the cookie, the D1 location or the processors change, change the policy text,
  `policyEffective` and `CONSENT_VERSION` (and the request modal's consent text) together.
  `web/test/policy.test.tsx` checks the policy's numbers against this `wrangler.toml`.
- Not chosen yet: a mail provider (`src/mail.ts` sends nothing). When one is added, it goes into
  §6 as a processor.

### Analytics — the settings the policy promises (2026-12-07)

The marketing build's `<head>` loads **Google Tag Manager** `GTM-WKVMJRKC` (`web/vite.config.ts`),
which loads **Google Analytics 4** and **Microsoft Clarity**; GA4 exports its events to
**BigQuery**. The policy (§2 · §3 · §4 · §6 · §9, consent version `2026-12-07.1`) states what they
collect and for how long, so these settings must hold in the consoles (nothing in this repo sets
them):

| Where | Setting |
|---|---|
| GA4 › Data settings › Data retention | Event data **14 months** |
| GA4 › Data settings › Data collection | **Google signals off**, ads personalisation off; no Google Ads link |
| BigQuery (the GA4 export dataset) | Default table expiration **14 months** (≈ 426 days) |
| Clarity › Settings › Masking | **Strict** (nothing typed into a field is recorded) |
| GTM | Only GA4 and Clarity tags; any new tag, pixel or cookie → change the policy first |

Clarity keeps recordings 30 days and heatmaps 13 months (its own retention, as the policy says).


## Deploy

**agenxy.app goes out through GitHub Actions, after the owner approves** (PRD v2.1.3 D3, user
2026-12-27 — replaces the hand deploy delegated on 2026-12-20). `.github/workflows/deploy-site.yml`:

1. A merge to main with green CI starts `Deploy site`. It compares the commit with
   `agenxy.app/version.txt` and stops there when nothing the site is built from changed.
2. It builds the site without any secret, then waits. The owner opens the run, reads the list of
   changed files in its summary, and presses **Review deployments → production → Approve**. A newer
   merge replaces a run that is still waiting.
3. It deploys, then checks that the live site serves this commit and that the main pages answer.

- **D1 migrations are not run by the workflow.** When a merge adds a file to `marketing/migrations/`
  the summary says so: run `npm run migrate:remote` before approving.
- **Again by hand:** Actions → Deploy site → Run workflow (main only; same approval).
- **`www/`** is a Worker of its own and is not covered (step 8).
- **The token** (`CLOUDFLARE_API_TOKEN`) is a secret of the `production` environment, not of the
  repository, so no other workflow can read it — the engine release must never use this
  environment. Only the owner creates, enters and replaces it. `CLOUDFLARE_ACCOUNT_ID` sits
  beside it only to stay out of the public logs. Token permissions: Workers Scripts (edit) on the
  account and Workers Routes (edit) on the `agenxy.app` zone, nothing else.
- **When Actions is down:** `npm run deploy` in `marketing/` from an up-to-date, green main, with the
  owner's go-ahead. It leaves no `version.txt`, so the next workflow run deploys again.

### Rollback

1. Cloudflare dashboard → Workers → `agenxy-site` → Deployments → the last good version → Rollback
   (or `cd marketing && npx wrangler rollback`). Pages and Worker code go back together, at once.
2. D1 data and migrations do not go back. A migration must therefore work with the previous Worker.
3. Revert the commit on main. The next `Deploy site` run compares with the rolled-back version, so
   leave it unapproved until the revert is in.

The one-time setup below (Cloudflare login, D1, secrets, the domain) stays with the owner:

1. `cd marketing && npm ci`
2. `npx wrangler login`
3. Run `npx wrangler d1 create agenxy-site --location apac` and paste the printed
   `database_id` into `wrangler.toml`. The privacy policy (`/privacy` §6) states this APAC location
   hint — if you pick another, change `web/src/marketing/messages/policy.ts` too (DM6).
4. `npm run migrate:remote`
5. Set the secrets with `npx wrangler secret put FORM_SECRET`, `IP_SALT` and `DEMO_SECRET` (long
   random strings — without `DEMO_SECRET` nobody can sign in to the demo; changing it signs
   everyone out). Optional: `NOTIFY_WEBHOOK` (the new-request notice, which carries no contact
   details) and `TURNSTILE_SECRET` (only if Turnstile is turned on).
6. Bump `CONSENT_VERSION` in `wrangler.toml [vars]` whenever the consent text changes.
7. `npm run deploy` (the marketing build, then `wrangler deploy`). This also registers the daily
   cron trigger.
8. The domain is in `wrangler.toml` (`routes`, custom domain `agenxy.app` — the zone is on
   Cloudflare, 2026-12-03), so `npm run deploy` attaches it and makes its DNS record.
   `www.agenxy.app` is its own one-line Worker that answers every request with a 301 to the apex:
   `npx wrangler deploy -c www/wrangler.toml` (once; again only if `www/` changes).
9. For each customer: `node scripts/route.mjs add <code> https://office.<customer>.com --remote` — a customer without its own domain gets `https://<code>.agenxy.app` (leave the server out; the subdomain is always the company code)
