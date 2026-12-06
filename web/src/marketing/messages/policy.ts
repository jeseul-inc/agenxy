// The privacy policy of the marketing site (`/privacy`, 2026-11-14). Korean is the authoritative text;
// en and zh-CN are translations (the page says the Korean version prevails). It lives here, under
// messages/, as structured content rather than flat i18n keys — it is long prose, read only by
// Policy.tsx.
//
// DRAFT — not yet reviewed by a lawyer (법률 검토 전 초안). Do not show that on the page; track it
// in marketing/README.md. The imweb policy was used only as a list of the sections a Korean SaaS
// policy covers; every sentence here describes what this site's code does:
//   - inquiries · inquiry_log: marketing/migrations/0001…0004, src/inquiry.ts (retain_until = sent +
//     RETAIN_DAYS 365; the daily sweep, cron "17 3 * * *" UTC = 12:17 KST)
//   - demo_accounts · demo_events: src/demo.ts (PBKDF2 hash; events login/logout/view/action, no IP,
//     UA or text; sweepDemo: events older than RETAIN_DAYS, accounts RETAIN_DAYS after they end)
//   - rate_limits: src/http.ts (salted SHA-256 of the IP, the demo ID for login attempts; rows older
//     than a day go on every check and in the sweep)
//   - the cookie ss_demo: HttpOnly · Secure · SameSite=Lax, ≤ 12 h (src/demo.ts SESSION_SECONDS)
//   - browser storage: solosquad.locale · solosquad.theme · solosquad.companyCode · the demo's view
//     settings; sessionStorage solosquad.demoPrefill (ID + number, removed when /demo opens)
//   - Cloudflare, Inc. (US) hosts the Worker and D1; the D1 location hint is `apac`
//     (marketing/README.md deploy step 3); D1 Time Travel keeps deleted rows restorable ≤ 30 days
//   - no mail provider yet (src/mail.ts is a no-op); no ad pixels, no external fonts
//   - analytics (2026-12-07 — user: "구글 태그 매니저(구글 애널리틱스, ms clarity, bigquery 쓸거임"): the marketing
//     build's <head> loads Google Tag Manager (GTM-WKVMJRKC, web/vite.config.ts), which
//     loads Google Analytics 4 and Microsoft Clarity; GA4 exports to BigQuery. The settings this text promises are
//     kept in marketing/README.md "Analytics" (GA4 retention 14 months · Google signals and ads personalisation
//     off · BigQuery tables expire after 14 months · Clarity masking strict)
// When any of these change, change this text, SITE.policyEffective and CONSENT_VERSION together.
import type { Locale } from '../../i18n';
import { SITE } from './site';

export type PolicyBlock = { p: string } | { ul: string[] } | { table: { head: string[]; rows: string[][] } };

export interface PolicySection {
  id: string;
  title: string;
  blocks: PolicyBlock[];
}

export interface PolicyDoc {
  intro: string;
  sections: PolicySection[];
}

/** The section ids, in order — the same in every language (anchors `#policy-<id>`). */
export const POLICY_SECTIONS = ['purpose', 'items', 'retention', 'destruction', 'third-party', 'transfer', 'rights', 'security', 'cookies', 'officer', 'remedies', 'changes'] as const;

const doc = (intro: string, titles: string[], bodies: PolicyBlock[][]): PolicyDoc => ({
  intro,
  sections: POLICY_SECTIONS.map((id, i) => ({ id, title: titles[i], blocks: bodies[i] })),
});

function ko(): PolicyDoc {
  const owner = SITE.owner.ko;
  const email = SITE.email;
  const [y, m, d] = SITE.policyEffective.split('-').map(Number);
  return doc(
    `${SITE.company}(이하 ‘저희’)은 ${SITE.brand} 사이트(첫 화면 · 데모 계정 신청 · 데모 로그인 · 데모)에서 받는 개인정보를 「개인정보 보호법」에 따라 처리해요. 이 방침은 어떤 정보를 왜 받고, 얼마 동안 두었다가 어떻게 지우는지, 그리고 정보주체가 어떤 권리를 어떻게 쓸 수 있는지 알려 드려요. 회사 서버에 설치한 ${SITE.brand}는 그 회사가 직접 운영하므로, 그 안의 정보는 이 방침이 아니라 그 회사의 방침을 따라요.`,
    [
      '1. 개인정보의 처리 목적',
      '2. 처리하는 개인정보의 항목',
      '3. 보유 · 이용 기간',
      '4. 파기 절차와 방법',
      '5. 제3자 제공',
      '6. 처리 위탁과 국외 이전',
      '7. 정보주체의 권리와 행사 방법',
      '8. 안전성 확보 조치',
      '9. 쿠키 등 자동 수집 장치',
      '10. 개인정보 보호책임자',
      '11. 권익침해 구제 방법',
      '12. 방침의 변경과 시행일',
    ],
    [
      [
        { p: '받은 개인정보는 아래 목적에만 써요. 목적이 바뀌면 미리 알리고, 필요하면 다시 동의를 받아요.' },
        {
          ul: [
            '데모 계정 발급과 데모 로그인 확인 — 신청한 이메일이 데모 아이디가 되고, 비밀번호로 로그인하는 사람을 확인해요.',
            '상담 연락 — 신청 내용을 확인하고 이메일 · 전화로 연락해요.',
            '상담 준비 — 데모 계정을 신청하며 동의한 분의 데모 사용 기록(본 화면 · 누른 버튼)을 상담할 때 참고해요.',
            '새 소식 안내 — ‘새 소식 받기’에 따로 동의한 분에게만 보내요.',
            '부정 이용 방지 — 같은 곳에서 지나치게 많은 신청 · 로그인 시도가 들어오는 것을 막아요.',
            '사이트 이용 분석 · 개선 — 어떤 화면을 많이 보고 어디서 신청을 그만두는지 같은 방문 기록을 통계로 보고 사이트를 고쳐요. 맞춤형 광고에는 쓰지 않아요.',
          ],
        },
      ],
      [
        {
          table: {
            head: ['언제', '항목', '필수 · 선택'],
            rows: [
              ['데모 계정 · 상담 신청', '목적(무료 사전 진단 · AX 지원사업 컨설팅 · 제휴/파트너십), 업종, 비즈니스 연관 국가, 관심 업무, 상담 내용, 추천인(선택), 회사 이름, 이름, 이메일, 동의 여부와 동의 문구의 버전', '필수'],
              ['데모 계정을 원할 때', '전화번호와 국가 번호(+82 등) — 중국은 휴대전화 번호(뒤 4자리가 데모 비밀번호에 들어가요)', '필수'],
              ['신청할 때 고를 수 있는 것', '전화번호와 국가 번호(상담만 원할 때), 더 알려 주실 것(직접 쓰는 글), 새 소식 받기 동의', '선택'],
              ['신청과 함께 저절로', '화면 언어, 신청한 자리(첫 화면 · 가격 · 데모 로그인 등), 양식을 연 시각과 보낸 시각, 신청의 처리 기록(접수 · 발급 시각)', '—'],
              ['데모 계정', '아이디(신청한 이메일), 회사 이름, 화면 언어, 비밀번호의 해시값(원래 비밀번호는 저장하지 않아요), 만든 · 바뀐 · 끝나는 시각', '—'],
              ['데모를 쓸 때(데모 계정 신청 시 동의)', '로그인 · 로그아웃 · 본 화면 · 누른 버튼(예: 예시 워크플로우 실행, 승인), 예시 워크플로우를 시작하고 끝까지 마쳤는지(승인 · 거절)와 그 시각. IP 주소 · 브라우저 정보 · 직접 쓴 글은 기록하지 않아요.', '데모 계정 신청 시 필수'],
              ['신청 · 로그인을 보낼 때', '접속 IP 주소를 비밀값과 섞어 바꾼 해시값(원래 IP 는 저장하지 않아요), 로그인을 시도한 아이디 — 시도 횟수를 세는 데만 써요.', '—'],
              ['사이트를 볼 때(자동 수집 — 9번)', '방문한 페이지 · 머문 시간 · 누른 곳 · 스크롤 · 마우스 움직임 같은 이용 기록, 들어온 경로(검색 · 링크), 기기 · 운영체제 · 브라우저 · 화면 크기 · 언어, IP 주소로 추정한 대략적 위치(나라 · 도시), 분석 쿠키의 식별자. 입력 칸에 적은 글은 가려서 수집하지 않아요.', '—'],
            ],
          },
        },
        { p: '이 사이트는 회원 가입을 받지 않고, 위에 적지 않은 정보는 받지 않아요.' },
      ],
      [
        {
          table: {
            head: ['정보', '보유 기간'],
            rows: [
              ['신청 내용과 그 처리 기록', '신청한 날부터 1년(365일)'],
              ['데모 계정', '사용 기간(기본 14일)이 끝나거나 중지된 날부터 1년 — 같은 이메일로 다시 신청하면 이어 쓰려고 둬요.'],
              ['데모 사용 기록', '기록된 날부터 1년. 데모 계정이 지워지면 함께 지워요.'],
              ['시도 횟수 기록(해시값 · 아이디)', '횟수를 세는 기간(1분 · 1시간 · 하루)이 지난 뒤 길어도 이틀 안'],
              ['데모 로그인 쿠키(브라우저)', '로그인부터 최대 12시간, 데모 계정이 그보다 먼저 끝나면 그때까지. 로그아웃하면 바로 지워요.'],
              ['방문 기록 — Google Analytics', '수집한 날부터 14개월'],
              ['방문 기록 — Google BigQuery 로 옮긴 원자료', '수집한 날부터 14개월(기간이 지난 표는 자동으로 지워져요)'],
              ['방문 기록 — Microsoft Clarity', '화면 기록(재생)은 30일, 집계(히트맵 등)는 13개월'],
              ['분석 쿠키(브라우저)', '9번에 적은 기간'],
            ],
          },
        },
        { p: '요청하면 이 기간 전에도 지워요(7번). 법령이 따로 보관을 요구하는 경우가 생기면 그 기간 동안 다른 정보와 나눠 보관해요.' },
      ],
      [
        {
          ul: [
            '절차 — 매일 한 번(한국 시각 낮 12시 17분) 자동 작업이 보유 기간이 지난 신청 내용 · 처리 기록 · 데모 계정 · 데모 사용 기록 · 시도 횟수 기록을 데이터베이스에서 지워요. 사람이 따로 고르지 않아요.',
            '방법 — 데이터베이스에서 행을 삭제해요. 다만 저장소인 Cloudflare D1 의 복구 기능(Time Travel) 때문에 지운 뒤 최대 30일 동안은 Cloudflare 의 복구용 기록에 남을 수 있고, 그 뒤 사라져요. 저희는 이 기능으로 지운 개인정보를 되살리지 않아요.',
            '요청으로 지울 때 — 7번의 방법으로 요청을 받으면 해당 정보를 데이터베이스에서 바로 지워요.',
            '데모 계정 안내는 신청 완료 화면에 한 번 보여 줄 뿐, 비밀번호를 따로 적어 두거나 출력하지 않아요.',
            '방문 기록 — Google Analytics · BigQuery · Microsoft Clarity 의 보존 기간 설정(3번)에 따라 기간이 지나면 자동으로 지워져요.',
          ],
        },
      ],
      [
        { p: '받은 개인정보를 다른 회사나 사람에게 제공하지 않아요. 법령에 정해진 절차(영장 등)에 따라 요구가 있을 때만 예외로 해요.' },
      ],
      [
        { p: '이 사이트는 Cloudflare 의 서버에서 돌아가고, 신청 내용과 데모 계정은 Cloudflare 의 데이터베이스(D1)에 저장돼요. 이를 위해 아래와 같이 처리를 맡기며, 이는 개인정보의 국외 이전에 해당해요.' },
        {
          table: {
            head: ['항목', '내용'],
            rows: [
              ['받는 자', 'Cloudflare, Inc. (미국 회사) — 101 Townsend St., San Francisco, CA 94107, USA · privacyquestions@cloudflare.com'],
              ['맡기는 일', '사이트 호스팅, 데이터베이스(D1) 보관, 네트워크 전송, 보안(봇 확인 기능을 켜면 그 확인 포함)'],
              ['이전 국가와 위치', '미국 회사가 운영하는 서비스예요. 데이터베이스는 아시아 · 태평양(APAC) 위치 힌트로 만들어요 — 위치 힌트는 Cloudflare 가 그 지역 안에서 데이터센터를 고르는 데 쓰는 값이라 특정 나라를 보장하지 않아요. 요청은 가까운 Cloudflare 데이터센터를 거치며, 한국 밖일 수 있어요.'],
              ['이전 시기와 방법', '신청을 보내거나 데모에 로그인 · 데모를 쓸 때마다 암호화된 연결(HTTPS)로 전송돼 저장돼요.'],
              ['이전하는 항목', '2번의 모든 항목'],
              ['보유 기간', '3번과 같아요. 위탁 계약이 끝나면 지워요.'],
              ['거부 방법과 그 결과', `국외 이전을 원하지 않으면 신청 양식의 동의를 하지 않으면 돼요. 그러면 이 사이트로 데모 계정 · 상담 신청을 받을 수 없고, 대신 ${email} 로 직접 연락할 수 있어요.`],
            ],
          },
        },
        { p: '사이트 이용 분석을 위해 아래 서비스도 써요. 이것도 개인정보의 국외 이전에 해당해요. 사이트의 페이지를 열 때마다 방문 기록(2번)이 암호화된 연결(HTTPS)로 전송되고, 보유 기간은 3번과 같아요. 원하지 않으면 9번의 방법으로 분석 쿠키를 막으면 되고, 막아도 사이트와 데모는 그대로 쓸 수 있어요.' },
        {
          table: {
            head: ['받는 자', '맡기는 일', '이전 국가'],
            rows: [
              ['Google LLC (미국 회사) — 1600 Amphitheatre Parkway, Mountain View, CA 94043, USA', 'Google 태그 관리자(Google Tag Manager)로 분석 도구 불러오기, Google Analytics 로 방문 통계 내기, Google BigQuery 에 방문 기록 원자료 보관 · 분석', '미국 등 Google 데이터센터가 있는 나라'],
              ['Microsoft Corporation (미국 회사) — One Microsoft Way, Redmond, WA 98052, USA', 'Microsoft Clarity 로 화면 이용 기록(히트맵 · 화면 기록 재생) 분석', '미국 등 Microsoft 데이터센터가 있는 나라'],
            ],
          },
        },
        { p: '지금은 메일 자동 발송 서비스를 쓰지 않아요. 데모 계정 안내 메일을 자동으로 보내게 되면 그 업체를 이 표에 더하고 이 방침을 바꿔 알려 드려요.' },
      ],
      [
        {
          ul: [
            '정보주체는 언제든 자기 개인정보의 열람, 정정, 삭제, 처리 정지, 동의 철회를 요구할 수 있어요. 새 소식 받기 동의만 따로 철회할 수도 있어요.',
            `요구는 ${email} 로 이메일을 보내 주세요. 본인 확인을 위해 신청할 때 쓴 이메일 주소에서 보내 주시고, 확인이 더 필요하면 신청한 회사 이름을 여쭤볼 수 있어요.`,
            '법정대리인이나 위임을 받은 사람도 요구할 수 있어요. 이때는 위임장을 함께 보내 주세요.',
            '요구를 받으면 10일 안에 처리하고 결과를 알려 드려요. 법령에 따라 거절해야 하는 경우에는 그 이유를 알려 드려요.',
            '데모 계정 삭제를 요구하면 그 계정과 데모 사용 기록을 함께 지워요.',
          ],
        },
      ],
      [
        {
          ul: [
            '전송 구간 암호화 — 사이트는 HTTPS(암호화된 연결)로 제공돼요. 데모 로그인 쿠키는 HTTPS 로만 보내져요.',
            '비밀번호 — 원래 값을 저장하지 않고 PBKDF2-SHA256 해시값만 저장해요. 비밀번호는 신청 완료 화면에 한 번만 보여요.',
            'IP 주소 — 원래 값을 저장하지 않고, 비밀값을 섞은 SHA-256 해시값으로 시도 횟수를 세는 데만 써요.',
            '데모 로그인 — 쿠키는 서명돼 있고 스크립트로 읽을 수 없게(HttpOnly) HTTPS 로만(Secure) 보내져요. 쓸 때마다 데이터베이스에서 다시 확인하므로 데모 계정이 끝나거나 중지되면 바로 쓸 수 없어요.',
            '접근 제한 — 저장된 정보를 보는 웹 관리 화면이 없어요. Cloudflare 계정 권한을 받은 운영 담당자만 명령줄 도구로 데이터베이스에 접근해요.',
            '적게 남기기 — 데모 사용 기록에는 IP · 브라우저 정보 · 직접 쓴 글을 남기지 않고, 새 신청이 들어왔다는 내부 알림에는 회사 이름과 요청 종류만 담아요(연락처 없음).',
            '부정 이용 방지 — 신청 · 로그인 시도 횟수를 제한하고, 자동 입력을 걸러 내요.',
            '자동 파기 — 보유 기간이 지난 정보는 매일 자동으로 지워요(4번).',
          ],
        },
      ],
      [
        {
          ul: [
            '데모 로그인 쿠키 — ss_demo: 데모에 로그인했을 때만 생기고, 로그인 상태를 지키는 데만 써요(3번의 기간).',
            '분석 쿠키 — Google 태그 관리자로 불러오는 Google Analytics(_ga · _ga_로 시작하는 쿠키, 최대 2년)와 Microsoft Clarity(_clck 1년 · _clsk 1일 · CLID 1년)가 방문을 구분하는 식별자를 남겨요. 사이트 이용 통계와 개선에만 쓰고, 광고 기능(Google 신호 · 광고 개인화)은 켜지 않으며 행태정보로 맞춤형 광고를 하지 않아요. 광고 픽셀은 쓰지 않아요.',
            '브라우저 저장소(이 기기에만 남고 서버로 보내지 않아요) — 화면 언어, 테마(라이트 · 다크), 로그인 화면의 회사 코드, 데모 화면의 보기 설정(사이드바 · 사무실 보기 · 확대 정도).',
            '데모 계정 완료 화면에서 데모 로그인으로 넘어갈 때, 아이디를 이 탭의 임시 저장소(sessionStorage)에 잠깐 두고 로그인 화면이 열리면 바로 지워요. 비밀번호는 넣지 않아요.',
            '거부 방법 — 브라우저 설정에서 쿠키를 막거나 사이트 데이터를 지울 수 있어요. 분석만 막으려면 이 사이트의 분석 쿠키(_ga · _clck 등)를 막거나 Google Analytics 차단 부가 기능(tools.google.com/dlpage/gaoptout)을 쓰면 되고, 그래도 사이트와 데모는 그대로 쓸 수 있어요. 쿠키를 모두 막으면 데모에 로그인할 수 없어요.',
          ],
        },
      ],
      [
        { p: '개인정보 처리에 관한 업무를 총괄하고, 관련 문의 · 불만 · 피해 구제와 열람 요구를 받아요.' },
        {
          table: {
            head: ['구분', '내용'],
            rows: [
              ['개인정보 보호책임자', `${owner} (대표)`],
              ['연락처', email],
            ],
          },
        },
      ],
      [
        { p: '개인정보 침해로 상담이나 피해 구제가 필요하면 아래 기관에 문의할 수 있어요.' },
        {
          table: {
            head: ['기관', '연락처'],
            rows: [
              ['개인정보침해신고센터(한국인터넷진흥원)', '국번 없이 118 · privacy.kisa.or.kr'],
              ['개인정보분쟁조정위원회', '1833-6972 · www.kopico.go.kr'],
              ['대검찰청', '국번 없이 1301 · www.spo.go.kr'],
              ['경찰청', '국번 없이 182 · ecrm.police.go.kr'],
            ],
          },
        },
      ],
      [
        { p: `이 방침은 ${y}년 ${m}월 ${d}일부터 시행해요.` },
        { p: '내용을 바꾸면 시행 7일 전에 이 페이지에 알리고, 받는 항목 · 목적 · 국외 이전처럼 정보주체의 권리에 중요한 변경은 30일 전에 알려요. 바뀐 내용이 동의 문구에 영향을 주면 다시 동의를 받아요.' },
      ],
    ],
  );
}

function en(): PolicyDoc {
  const owner = SITE.owner.en;
  const email = SITE.email;
  const date = new Date(`${SITE.policyEffective}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
  return doc(
    `${SITE.company} (“we”), which runs ${SITE.brand}, handles the personal information it receives on this site (the home page, the demo account request, the demo login and the demo) under Korea’s Personal Information Protection Act. This policy explains what we collect and why, how long we keep it and how we delete it, and what rights you have and how to use them. ${SITE.brand} installed on a company’s own server is run by that company, so the information there follows that company’s policy, not this one.`,
    [
      '1. Why we process personal information',
      '2. What we process',
      '3. How long we keep it',
      '4. How we delete it',
      '5. Giving it to third parties',
      '6. Processors and transfer abroad',
      '7. Your rights and how to use them',
      '8. How we keep it safe',
      '9. Cookies and other automatic collection',
      '10. Privacy officer',
      '11. Where to get help',
      '12. Changes and effective date',
    ],
    [
      [
        { p: 'We use what we receive only for the purposes below. If a purpose changes, we tell you first and ask for consent again where needed.' },
        {
          ul: [
            'Issuing demo accounts and checking demo logins — the email in your request becomes the demo ID, and the password confirms who signs in.',
            'Getting in touch — we read your request and contact you by email or phone.',
            'Preparing a consultation — if you agreed when asking for a demo account, we look at your demo usage (screens viewed, buttons pressed) before we talk.',
            'News — only for people who separately ticked “Get news”.',
            'Preventing abuse — stopping too many requests or login attempts from one place.',
            'Understanding and improving the site — statistics on visits, such as which pages are read most and where people stop filling in a request. Never for targeted advertising.',
          ],
        },
      ],
      [
        {
          table: {
            head: ['When', 'What', 'Required or optional'],
            rows: [
              ['Demo account or consultation request', 'Purpose (free pre-assessment, AX grant program consulting, partnership), industry, countries your business deals with, work you’re interested in, what you’d like to talk about, who referred you (optional), company name, name, email, your consents and the version of the consent text', 'Required'],
              ['When you ask for a demo account', 'Phone number and its country code (+82, …) — a mobile number in China (its last four digits go into the demo password)', 'Required'],
              ['Optional in the request', 'Phone number and its country code (consultation only), anything else you write, consent to news', 'Optional'],
              ['Recorded with the request', 'Screen language, where you sent it from (home page, pricing, demo login, …), when the form was opened and sent, the handling record (received, issued)', '—'],
              ['Demo account', 'ID (your request email), company name, screen language, a hash of the password (never the password itself), when it was made, changed and ends', '—'],
              ['Using the demo (agreed when requesting a demo account)', 'Login, logout, screens viewed and buttons pressed (e.g. running an example workflow, approving), whether an example workflow was started and run to its end (approved or declined), with their times. No IP address, browser details or anything you type.', 'Required for a demo account'],
              ['Sending a request or a login', 'A hash of your IP address mixed with a secret value (the IP itself is not stored) and the ID tried at login — used only to count attempts.', '—'],
              ['Viewing the site (collected automatically — section 9)', 'How you use it — pages visited, time spent, clicks, scrolling, mouse movement; where you came from (search, links); device, operating system, browser, screen size and language; approximate location (country, city) estimated from your IP address; the analytics cookies’ identifiers. Anything you type into a field is masked and not collected.', '—'],
            ],
          },
        },
        { p: 'This site has no sign-up and collects nothing not listed above.' },
      ],
      [
        {
          table: {
            head: ['Information', 'Kept for'],
            rows: [
              ['Requests and their handling record', '1 year (365 days) from the request'],
              ['Demo accounts', '1 year after the account ends (14 days by default) or is stopped — so a new request from the same email can continue it.'],
              ['Demo usage', '1 year from when it was recorded; deleted with the demo account.'],
              ['Attempt counters (hash, ID)', 'At most two days after their counting window (a minute, an hour or a day) ends'],
              ['Demo login cookie (browser)', 'Up to 12 hours from login, or until the demo account ends if sooner. Removed at once when you log out.'],
              ['Visit records — Google Analytics', '14 months from collection'],
              ['Visit records — raw data exported to Google BigQuery', '14 months from collection (expired tables are deleted automatically)'],
              ['Visit records — Microsoft Clarity', 'Session recordings 30 days; aggregates (heatmaps and the like) 13 months'],
              ['Analytics cookies (browser)', 'As listed in section 9'],
            ],
          },
        },
        { p: 'On request we delete earlier (section 7). If a law ever requires keeping something longer, we keep it apart from other information for that period.' },
      ],
      [
        {
          ul: [
            'Procedure — once a day (12:17 Korean time) an automatic process deletes requests, handling records, demo accounts, demo usage and attempt counters whose period has passed. Nobody picks them by hand.',
            'Method — rows are deleted from the database. Cloudflare D1’s recovery feature (Time Travel) may keep them in Cloudflare’s recovery history for up to 30 days, after which they are gone. We do not use it to bring deleted personal information back.',
            'On request — when we receive a request as in section 7, we delete the information from the database right away.',
            'Demo account details are shown once on the completion screen; we do not write down or print passwords.',
            'Visit records are deleted automatically when the retention set in Google Analytics, BigQuery and Microsoft Clarity (section 3) runs out.',
          ],
        },
      ],
      [
        { p: 'We do not give your personal information to other companies or people. The only exception is a demand made through a procedure set by law (such as a warrant).' },
      ],
      [
        { p: 'This site runs on Cloudflare’s servers, and requests and demo accounts are stored in Cloudflare’s database (D1). We entrust this processing as below, which is a transfer of personal information abroad.' },
        {
          table: {
            head: ['Item', 'Details'],
            rows: [
              ['Recipient', 'Cloudflare, Inc. (a US company) — 101 Townsend St., San Francisco, CA 94107, USA · privacyquestions@cloudflare.com'],
              ['What it does', 'Hosting the site, keeping the database (D1), network delivery, security (including the bot check, if it is turned on)'],
              ['Country and location', 'A service run by a US company. The database is created with the Asia-Pacific (APAC) location hint — a hint Cloudflare uses to choose a data centre in that region, not a promise of a particular country. Requests pass through a nearby Cloudflare data centre, which may be outside Korea.'],
              ['When and how', 'Each time you send a request, log in to or use the demo, over an encrypted connection (HTTPS).'],
              ['What is transferred', 'Everything in section 2'],
              ['Kept for', 'As in section 3; deleted when the contract ends.'],
              ['How to refuse, and what follows', `If you do not want the transfer, do not tick the consent in the request form. We then cannot take a demo account or consultation request through this site; you can write to ${email} instead.`],
            ],
          },
        },
        { p: 'To understand how the site is used we also use the services below; this too is a transfer abroad. Each time you open a page, the visit records (section 2) are sent over an encrypted connection (HTTPS), and they are kept as in section 3. If you do not want this, block the analytics cookies as in section 9 — the site and the demo keep working.' },
        {
          table: {
            head: ['Recipient', 'What it does', 'Country'],
            rows: [
              ['Google LLC (a US company) — 1600 Amphitheatre Parkway, Mountain View, CA 94043, USA', 'Google Tag Manager loads the analytics tools; Google Analytics produces visit statistics; Google BigQuery keeps and analyses the raw visit records', 'The United States and other countries with Google data centres'],
              ['Microsoft Corporation (a US company) — One Microsoft Way, Redmond, WA 98052, USA', 'Microsoft Clarity analyses how pages are used (heatmaps, session recordings)', 'The United States and other countries with Microsoft data centres'],
            ],
          },
        },
        { p: 'We do not use an automatic email service yet. If we start sending demo account emails automatically, we will add that provider to this table and announce the change.' },
      ],
      [
        {
          ul: [
            'You may at any time ask to see, correct or delete your personal information, to stop its processing, or to withdraw your consent. You can withdraw the news consent on its own.',
            `Send your request to ${email}, from the email address you used in your request so we can confirm it is you; we may ask for the company name if we need more.`,
            'A legal representative or someone you authorise may ask for you, with a letter of authorisation.',
            'We act within 10 days and tell you the result. If the law requires us to refuse, we tell you why.',
            'Deleting a demo account deletes its usage record with it.',
          ],
        },
      ],
      [
        {
          ul: [
            'Encryption in transit — the site is served over HTTPS (an encrypted connection), and the demo login cookie is only ever sent over HTTPS.',
            'Passwords — never stored; only a PBKDF2-SHA256 hash is. The password is shown once, on the completion screen.',
            'IP addresses — never stored as they are; a SHA-256 hash mixed with a secret value is used only to count attempts.',
            'Demo login — the cookie is signed, unreadable by scripts (HttpOnly) and sent only over HTTPS (Secure). It is checked against the database on every use, so an ended or stopped demo account stops working at once.',
            'Access control — there is no web admin screen for stored information. Only operators granted access to the Cloudflare account reach the database, with command-line tools.',
            'Keeping little — demo usage has no IP, browser details or typed text, and the internal notice of a new request carries only the company name and what was asked for (no contact details).',
            'Abuse prevention — request and login attempts are limited, and automated submissions are filtered out.',
            'Automatic deletion — information past its period is deleted every day (section 4).',
          ],
        },
      ],
      [
        {
          ul: [
            'Demo login cookie — ss_demo: set only when you log in to the demo, used only to keep you logged in (period in section 3).',
            'Analytics cookies — Google Analytics, loaded through Google Tag Manager (_ga and cookies starting _ga_, up to 2 years), and Microsoft Clarity (_clck 1 year, _clsk 1 day, CLID 1 year) leave identifiers that tell visits apart. They are used only for site statistics and improvement; advertising features (Google signals, ads personalisation) are off, there is no targeted advertising based on behaviour, and no ad pixels.',
            'Browser storage (kept on this device only, never sent to us) — screen language, theme (light or dark), the company code on the login page, the demo’s view settings (sidebar, office view, zoom).',
            'Going from the demo account completion screen to the demo login, the ID waits in this tab’s temporary storage (sessionStorage) and is removed as soon as the login page opens. The password is never put there.',
            'How to refuse — block cookies or clear site data in your browser settings. To refuse only analytics, block this site’s analytics cookies (_ga, _clck, …) or use the Google Analytics opt-out add-on (tools.google.com/dlpage/gaoptout); the site and the demo keep working. Without any cookies you cannot log in to the demo.',
          ],
        },
      ],
      [
        { p: 'The privacy officer is responsible for the handling of personal information and receives questions, complaints, requests for remedies and requests to see information.' },
        {
          table: {
            head: ['Item', 'Details'],
            rows: [
              ['Privacy officer', `${owner} (Representative)`],
              ['Contact', email],
            ],
          },
        },
      ],
      [
        { p: 'For advice or remedies about a privacy violation, you can contact these Korean bodies.' },
        {
          table: {
            head: ['Body', 'Contact'],
            rows: [
              ['Personal Information Infringement Report Center (KISA)', '118 (in Korea) · privacy.kisa.or.kr'],
              ['Personal Information Dispute Mediation Committee', '1833-6972 · www.kopico.go.kr'],
              ['Supreme Prosecutors’ Office', '1301 (in Korea) · www.spo.go.kr'],
              ['Korean National Police Agency', '182 (in Korea) · ecrm.police.go.kr'],
            ],
          },
        },
      ],
      [
        { p: `This policy takes effect on ${date}.` },
        { p: 'We announce changes on this page 7 days before they take effect, and 30 days before for changes that matter to your rights, such as the items collected, the purposes or the transfer abroad. If a change affects the consent text, we ask for consent again.' },
      ],
    ],
  );
}

function zhCN(): PolicyDoc {
  const owner = SITE.owner['zh-CN'];
  const email = SITE.email;
  const [y, m, d] = SITE.policyEffective.split('-').map(Number);
  return doc(
    `${SITE.company}（${SITE.brand} 运营方，以下简称“我们”）依照韩国《个人信息保护法》处理在本网站（首页、演示账号申请、演示登录及演示）收到的个人信息。本政策说明我们收集哪些信息、为何收集、保存多久、如何删除，以及您享有哪些权利、如何行使。安装在企业自有服务器上的 ${SITE.brand} 由该企业自行运营，其中的信息适用该企业的政策，而非本政策。`,
    [
      '1. 个人信息的处理目的',
      '2. 处理的个人信息项目',
      '3. 保存和使用期限',
      '4. 销毁程序和方法',
      '5. 向第三方提供',
      '6. 委托处理与跨境传输',
      '7. 信息主体的权利及行使方法',
      '8. 安全保障措施',
      '9. Cookie 等自动收集装置',
      '10. 个人信息保护负责人',
      '11. 权益受侵害时的救济途径',
      '12. 政策变更与施行日期',
    ],
    [
      [
        { p: '收到的个人信息仅用于以下目的。目的变更时，我们会事先告知，必要时重新征得同意。' },
        {
          ul: [
            '发放演示账号并核验演示登录——申请时填写的邮箱即演示账号 ID，并以密码确认登录者身份。',
            '联系沟通——查看申请内容，并通过邮件或电话与您联系。',
            '准备咨询——对申请演示账号时同意的用户，咨询时参考其演示使用记录（查看的页面、点击的按钮）。',
            '新消息通知——仅发送给另行勾选“接收新消息”的用户。',
            '防止滥用——阻止来自同一来源的过多申请或登录尝试。',
            '分析与改进网站——以统计方式查看访问记录（如哪些页面浏览最多、在哪一步放弃申请），据此改进网站。不用于定向广告。',
          ],
        },
      ],
      [
        {
          table: {
            head: ['场景', '项目', '必填或选填'],
            rows: [
              ['申请演示账号或咨询', '目的（免费预先诊断、AX 扶持项目咨询、合作/伙伴关系）、行业、业务相关国家、感兴趣的业务、咨询内容、推荐人（选填）、公司名称、姓名、邮箱、同意情况及同意文本的版本', '必填'],
              ['申请演示账号时', '电话号码及国家代码（+82 等）——中国为手机号（后 4 位用于演示密码）', '必填'],
              ['申请时可选', '电话号码及国家代码（仅申请咨询时）、补充说明（自行填写的内容）、接收新消息的同意', '选填'],
              ['随申请自动记录', '界面语言、申请入口（首页、价格、演示登录等）、打开和提交表单的时间、申请的处理记录（受理、发放时间）', '—'],
              ['演示账号', 'ID（申请邮箱）、公司名称、界面语言、密码的哈希值（不保存密码原文）、创建、修改和到期时间', '—'],
              ['使用演示时（申请演示账号时同意）', '登录、退出、查看的页面、点击的按钮（如运行示例工作流、审批）、示例工作流是否开始并运行到结束（批准或拒绝）及其时间。不记录 IP 地址、浏览器信息或您输入的文字。', '申请演示账号时必填'],
              ['提交申请或登录时', '将访问 IP 地址与密钥混合后的哈希值（不保存 IP 原文），以及登录时尝试的 ID——仅用于统计尝试次数。', '—'],
              ['浏览网站时（自动收集——第 9 条）', '使用记录（访问的页面、停留时间、点击位置、滚动、鼠标移动）、来源（搜索、链接）、设备、操作系统、浏览器、屏幕尺寸和语言、根据 IP 地址推测的大致位置（国家、城市）、分析 Cookie 的标识符。在输入框中填写的文字会被遮盖，不予收集。', '—'],
            ],
          },
        },
        { p: '本网站不提供会员注册，也不收集上表以外的信息。' },
      ],
      [
        {
          table: {
            head: ['信息', '保存期限'],
            rows: [
              ['申请内容及其处理记录', '自申请之日起 1 年（365 天）'],
              ['演示账号', '使用期限（默认 14 天）结束或被停用之日起 1 年——以便同一邮箱再次申请时继续使用。'],
              ['演示使用记录', '自记录之日起 1 年；演示账号删除时一并删除。'],
              ['尝试次数记录（哈希值、ID）', '计数周期（1 分钟、1 小时或 1 天）结束后最多两天内'],
              ['演示登录 Cookie（浏览器）', '自登录起最长 12 小时；若演示账号更早到期，则至到期为止。退出登录时立即删除。'],
              ['访问记录——Google Analytics', '自收集之日起 14 个月'],
              ['访问记录——导出至 Google BigQuery 的原始数据', '自收集之日起 14 个月（到期的数据表自动删除）'],
              ['访问记录——Microsoft Clarity', '会话录像 30 天，汇总数据（热图等）13 个月'],
              ['分析 Cookie（浏览器）', '见第 9 条所列期限'],
            ],
          },
        },
        { p: '应您的要求，我们可在期限届满前删除（第 7 条）。如法律要求另行保存，我们将在该期限内与其他信息分开保存。' },
      ],
      [
        {
          ul: [
            '程序——每天一次（韩国时间 12:17），自动任务从数据库中删除已过保存期限的申请内容、处理记录、演示账号、演示使用记录和尝试次数记录，无需人工挑选。',
            '方法——从数据库中删除相应数据行。但由于存储所用 Cloudflare D1 的恢复功能（Time Travel），删除后最多 30 天内这些数据可能仍保留在 Cloudflare 的恢复记录中，之后即消失。我们不会利用该功能恢复已删除的个人信息。',
            '应要求删除——按第 7 条的方式收到要求后，我们会立即从数据库中删除相应信息。',
            '演示账号信息只在申请完成页面显示一次，我们不会另行记录或打印密码。',
            '访问记录——按 Google Analytics、BigQuery 和 Microsoft Clarity 的保存期限设置（第 3 条）到期后自动删除。',
          ],
        },
      ],
      [
        { p: '我们不向其他公司或个人提供您的个人信息。仅在依照法律规定的程序（如搜查令）提出要求时例外。' },
      ],
      [
        { p: '本网站运行在 Cloudflare 的服务器上，申请内容和演示账号存储在 Cloudflare 的数据库（D1）中。为此我们按下表委托处理，这属于个人信息的跨境传输。' },
        {
          table: {
            head: ['项目', '内容'],
            rows: [
              ['接收方', 'Cloudflare, Inc.（美国公司）——101 Townsend St., San Francisco, CA 94107, USA · privacyquestions@cloudflare.com'],
              ['委托事项', '网站托管、数据库（D1）存储、网络传输、安全（如开启机器人验证，也包括该验证）'],
              ['传输国家与位置', '由美国公司运营的服务。数据库以亚太（APAC）位置提示创建——位置提示是 Cloudflare 在该区域内选择数据中心的参考值，并不保证位于特定国家。请求会经过就近的 Cloudflare 数据中心，可能位于韩国境外。'],
              ['传输时间与方式', '每次提交申请、登录或使用演示时，通过加密连接（HTTPS）传输并存储。'],
              ['传输项目', '第 2 条的全部项目'],
              ['保存期限', '与第 3 条相同；委托合同终止时删除。'],
              ['拒绝方法及后果', `如不希望跨境传输，请勿勾选申请表中的同意项。此时我们无法通过本网站受理演示账号或咨询申请，您可改为发送邮件至 ${email}。`],
            ],
          },
        },
        { p: '为分析网站的使用情况，我们还使用以下服务，这同样属于个人信息的跨境传输。每次打开网站页面时，访问记录（第 2 条）通过加密连接（HTTPS）传输，保存期限与第 3 条相同。如不希望如此，可按第 9 条的方法阻止分析 Cookie，网站和演示仍可正常使用。' },
        {
          table: {
            head: ['接收方', '委托事项', '传输国家'],
            rows: [
              ['Google LLC（美国公司）——1600 Amphitheatre Parkway, Mountain View, CA 94043, USA', '通过 Google 跟踪代码管理器（Google Tag Manager）加载分析工具，通过 Google Analytics 统计访问，在 Google BigQuery 中保存和分析访问记录原始数据', '美国及其他设有 Google 数据中心的国家'],
              ['Microsoft Corporation（美国公司）——One Microsoft Way, Redmond, WA 98052, USA', '通过 Microsoft Clarity 分析页面使用情况（热图、会话录像）', '美国及其他设有 Microsoft 数据中心的国家'],
            ],
          },
        },
        { p: '目前我们尚未使用自动邮件发送服务。若今后自动发送演示账号邮件，我们会将该服务商加入此表并更新本政策予以告知。' },
      ],
      [
        {
          ul: [
            '信息主体可随时要求查阅、更正、删除自己的个人信息，要求停止处理，或撤回同意。也可单独撤回接收新消息的同意。',
            `请发送邮件至 ${email}。为确认是您本人，请使用申请时填写的邮箱发送；如需进一步确认，我们可能会询问申请时的公司名称。`,
            '法定代理人或受托人也可代为提出，请一并附上委托书。',
            '收到要求后我们会在 10 天内处理并告知结果。如依法须拒绝，我们会告知理由。',
            '要求删除演示账号时，其演示使用记录将一并删除。',
          ],
        },
      ],
      [
        {
          ul: [
            '传输加密——本网站通过 HTTPS（加密连接）提供，演示登录 Cookie 仅通过 HTTPS 发送。',
            '密码——不保存原文，只保存 PBKDF2-SHA256 哈希值。密码仅在申请完成页面显示一次。',
            'IP 地址——不保存原文，只将其与密钥混合后的 SHA-256 哈希值用于统计尝试次数。',
            '演示登录——Cookie 经过签名，脚本无法读取（HttpOnly），且仅通过 HTTPS 发送（Secure）。每次使用都会与数据库核对，因此演示账号到期或被停用后立即失效。',
            '访问控制——没有查看已存信息的网页管理界面。只有获得 Cloudflare 账户权限的运营人员才能通过命令行工具访问数据库。',
            '尽量少留存——演示使用记录不含 IP、浏览器信息或输入的文字；新申请的内部通知只包含公司名称和申请内容（不含联系方式）。',
            '防止滥用——限制申请和登录的尝试次数，并过滤自动提交。',
            '自动销毁——超过保存期限的信息每天自动删除（第 4 条）。',
          ],
        },
      ],
      [
        {
          ul: [
            '演示登录 Cookie——ss_demo：仅在登录演示时设置，仅用于保持登录状态（期限见第 3 条）。',
            '分析 Cookie——通过 Google 跟踪代码管理器加载的 Google Analytics（_ga 及以 _ga_ 开头的 Cookie，最长 2 年）和 Microsoft Clarity（_clck 1 年、_clsk 1 天、CLID 1 年）会留下区分访问的标识符。仅用于网站统计和改进；不开启广告功能（Google 信号、广告个性化），不基于行为信息投放定向广告，也不使用广告像素。',
            '浏览器存储（仅保存在本设备，不会发送给我们）——界面语言、主题（浅色或深色）、登录页面的公司代码、演示界面的显示设置（侧边栏、办公室视图、缩放）。',
            '从演示账号完成页面转到演示登录时，ID 会暂存在当前标签页的临时存储（sessionStorage）中，登录页面打开后立即删除。密码从不存入其中。',
            '拒绝方法——可在浏览器设置中阻止 Cookie 或清除网站数据。如只想拒绝分析，可阻止本网站的分析 Cookie（_ga、_clck 等）或使用 Google Analytics 停用插件（tools.google.com/dlpage/gaoptout），网站和演示仍可正常使用。阻止全部 Cookie 后将无法登录演示。',
          ],
        },
      ],
      [
        { p: '个人信息保护负责人统筹个人信息处理事务，受理相关咨询、投诉、损害救济及查阅要求。' },
        {
          table: {
            head: ['项目', '内容'],
            rows: [
              ['个人信息保护负责人', `${owner}（代表）`],
              ['联系方式', email],
            ],
          },
        },
      ],
      [
        { p: '如因个人信息受侵害需要咨询或救济，可联系以下韩国机构。' },
        {
          table: {
            head: ['机构', '联系方式'],
            rows: [
              ['个人信息侵害举报中心（韩国互联网振兴院 KISA）', '118（韩国境内）· privacy.kisa.or.kr'],
              ['个人信息纠纷调解委员会', '1833-6972 · www.kopico.go.kr'],
              ['大检察厅', '1301（韩国境内）· www.spo.go.kr'],
              ['警察厅', '182（韩国境内）· ecrm.police.go.kr'],
            ],
          },
        },
      ],
      [
        { p: `本政策自 ${y} 年 ${m} 月 ${d} 日起施行。` },
        { p: '如有变更，我们会在施行 7 天前于本页面公告；涉及收集项目、目的、跨境传输等对您权利有重要影响的变更，将提前 30 天公告。如变更影响同意文本，我们会重新征得同意。' },
      ],
    ],
  );
}

const BUILD: Record<Locale, () => PolicyDoc> = { ko, en, 'zh-CN': zhCN };

export const policyFor = (locale: Locale): PolicyDoc => BUILD[locale]();
