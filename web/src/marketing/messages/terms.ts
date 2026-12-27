// The terms of use of the marketing site (`/terms`, 2026-12-05 — user: "개인정보처리방침 앞에 이용약관도 넣고
// 이용약관 페이지 작성해줘. 내용은 아임웹의 내용 참고"). Korean is the authoritative text; en and zh-CN are
// translations (the page says the Korean version prevails). Same shape as policy.ts, read only by Terms.tsx.
//
// Legal review: provisionally passed (임시 통과, 2026-12-07 — 결정 70), no lawyer yet. Do not show that on the page; track it in
// docs/operations/website-deployment.md. imweb's terms (imweb.me/terms, effective 2026-12-01) were used only as a list of
// what a Korean SaaS's terms cover (purpose · definitions · posting and changing the terms · the
// account · duties · suspension · limits · IP · notices · liability · governing law); every sentence
// here is our own and describes this site: the landing, the demo account request (an agency checks it
// and issues the account by hand — marketing/scripts/inquiry.mjs), the demo (an example company, made-up
// data), the login router to a customer's own server. The build itself, its price and its support are
// agreed in a separate contract, which wins over these terms.
// When any of this changes, change this text and SITE.termsEffective together.
import type { Locale } from '../../i18n';
import type { PolicyBlock } from './policy';
import { SITE } from './site';

export interface TermsArticle {
  id: string;
  title: string;
  blocks: PolicyBlock[];
}

export interface TermsDoc {
  intro: string;
  articles: TermsArticle[];
  /** 부칙 */
  closing: string;
}

/** The article ids, in order — the same in every language (anchors `#terms-<id>`). */
export const TERMS_ARTICLES = [
  'purpose',
  'definitions',
  'posting',
  'other-rules',
  'demo-account',
  'account-care',
  'demo',
  'build',
  'our-duties',
  'your-duties',
  'changes',
  'limits',
  'ip',
  'notices',
  'liability',
  'law',
] as const;

const doc = (intro: string, titles: string[], bodies: PolicyBlock[][], closing: string): TermsDoc => ({
  intro,
  articles: TERMS_ARTICLES.map((id, i) => ({ id, title: titles[i], blocks: bodies[i] })),
  closing,
});

function ko(): TermsDoc {
  const [y, m, d] = SITE.termsEffective.split('-').map(Number);
  const site = `${SITE.brand} 사이트`;
  return doc(
    `${SITE.company.ko}(이하 ‘회사’)이 운영하는 ${site}(agenxy.app)를 이용할 때의 조건을 알려 드려요. 사이트를 이용하거나 데모 계정을 신청하면 이 약관에 동의한 것으로 봐요.`,
    [
      '제1조 (목적)',
      '제2조 (용어의 정의)',
      '제3조 (약관의 게시와 변경)',
      '제4조 (약관에서 정하지 않은 사항)',
      '제5조 (데모 계정의 신청과 발급)',
      '제6조 (계정의 관리)',
      '제7조 (데모의 성격)',
      '제8조 (도입 서비스와 요금)',
      '제9조 (회사의 의무)',
      '제10조 (이용자의 의무)',
      '제11조 (서비스의 변경과 중단)',
      '제12조 (이용 제한과 계정 해지)',
      '제13조 (지식재산권)',
      '제14조 (통지)',
      '제15조 (책임의 제한)',
      '제16조 (준거법과 재판 관할)',
    ],
    [
      [{ p: `이 약관은 회사가 제공하는 ${site}와 그 안의 서비스(소개 페이지, 데모 계정 신청, 데모, 회사 서버 로그인 안내)를 이용하는 데 필요한 회사와 이용자의 권리 · 의무 · 책임을 정해요.` }],
      [
        {
          ul: [
            `‘사이트’: 회사가 운영하는 ${site}(agenxy.app와 그 하위 주소)예요.`,
            '‘이용자’: 이 약관에 따라 사이트를 이용하는 사람이에요. 데모 계정을 받은 사람도 포함해요.',
            '‘데모 계정’: 상담 문의를 보내면 바로 기간을 정해 발급하는, 데모에 들어가는 아이디(신청한 이메일)와 비밀번호예요.',
            '‘데모’: 예시 회사와 만든 데이터로 AI 팀이 일하는 모습을 보여 주는 체험 화면이에요.',
            '‘도입 서비스’: 고객사에 AI 팀을 구축하고 운영을 돕는 서비스예요. 내용과 요금은 별도 계약으로 정해요.',
            '‘고객사 서버’: 도입 서비스로 고객사가 직접 운영하는 서버예요. 사이트의 로그인 안내는 이용자를 그 서버로 보내기만 해요.',
          ],
        },
      ],
      [
        { p: '회사는 이 약관을 사이트에 게시해요.' },
        { p: '약관을 바꿀 때는 시행일과 바꾸는 이유를 적어 시행일 7일 전부터 사이트에 공지해요. 이용자에게 불리하거나 중요한 내용을 바꿀 때는 30일 전부터 공지하고, 데모 계정을 가진 이용자에게는 신청 때 적은 이메일로도 알려요.' },
        { p: '바뀐 약관에 동의하지 않으면 사이트 이용을 멈추고 데모 계정 삭제를 요청할 수 있어요. 공지한 시행일 뒤에도 계속 이용하면 바뀐 약관에 동의한 것으로 봐요.' },
      ],
      [{ p: '이 약관에서 정하지 않은 사항은 관계 법령과 일반적인 상관례를 따라요. 회사와 고객사가 따로 맺은 계약이 있으면 그 계약이 이 약관보다 먼저 적용돼요.' }],
      [
        { p: '데모 계정은 사이트의 신청서를 작성해 신청하고, 회사가 내용을 확인한 뒤 발급해요. 사업자(법인 · 개인사업자)와 그 구성원만 신청할 수 있어요.' },
        { p: '다음의 경우 회사는 발급하지 않거나, 발급한 뒤에도 계정을 거둘 수 있어요.' },
        {
          ul: [
            '다른 사람이나 다른 회사의 이름 · 연락처로 신청한 경우',
            '사실과 다른 내용을 적은 경우',
            '서비스를 베끼거나 분석해 경쟁에 쓰려는 등 체험 외의 목적이 분명한 경우',
            '이 약관을 어겨 이용이 제한된 적이 있는 경우',
          ],
        },
        { p: '데모 계정에는 쓸 수 있는 기간이 있어요. 기간은 발급할 때 알려 드리며, 기간이 지나면 계정은 닫혀요. 회사는 요청을 받아 기간을 늘릴 수 있어요.' },
      ],
      [
        { p: '아이디와 비밀번호는 이용자가 관리해요. 다른 사람에게 알려 주거나 함께 쓰면 안 돼요.' },
        { p: `계정을 다른 사람이 쓰고 있다고 알게 되면 바로 ${SITE.email}로 알려 주세요. 알리지 않아 생긴 손해는 회사가 책임지지 않아요.` },
      ],
      [
        { p: '데모는 예시 회사와 만든 데이터로 움직이는 체험 화면이에요. 실제 업무 데이터나 개인정보를 넣지 마세요.' },
        { p: '데모에 나오는 대화 · 결과물 · 수치는 예시예요. 도입 뒤의 실제 성능이나 결과를 약속하지 않아요.' },
        { p: '데모 안에서 어떤 화면을 열고 무엇을 눌렀는지는 개인정보처리방침에 적은 대로 기록하고 보관해요.' },
      ],
      [
        { p: '도입 서비스의 범위 · 일정 · 요금 · 지원 · 환불은 회사와 고객사가 맺는 별도 계약(견적서 · 계약서)으로 정해요.' },
        { p: '사이트에 적힌 가격은 안내용이에요. 표시대로 부가가치세는 별도이며, 실제 금액은 계약에서 정해요.' },
      ],
      [
        { p: '회사는 관계 법령과 이 약관을 지키고, 사이트를 안정적으로 제공하려고 노력해요.' },
        { p: '회사는 개인정보처리방침에 따라 이용자의 개인정보를 보호해요.' },
        { p: `이용자의 문의와 불만은 ${SITE.email}로 받아 빠르게 답해요. 바로 처리하기 어려우면 이유와 일정을 알려 드려요.` },
      ],
      [
        { p: '이용자는 다음 행동을 하면 안 돼요.' },
        {
          ul: [
            '신청이나 이용 중에 사실과 다른 정보를 적는 일',
            '다른 사람의 정보나 계정을 쓰는 일',
            '권한이 없는 영역에 접근하거나, 취약점을 찾거나, 사이트에 지나친 부하를 주는 일',
            '자동화된 수단으로 사이트나 데모의 내용을 모으는 일',
            '사이트와 데모를 복제 · 수정 · 역설계하거나, 데모에서 본 자료를 회사 동의 없이 배포하는 일',
            '법령이나 공공질서에 어긋나는 일',
          ],
        },
      ],
      [
        { p: '회사는 운영상 · 기술상 필요에 따라 사이트와 데모의 내용을 바꿀 수 있어요. 이용자에게 영향이 큰 변경은 미리 사이트에 공지해요.' },
        { p: '점검 · 설비 장애 · 통신 장애 · 천재지변처럼 피할 수 없는 사유가 있으면 서비스를 잠시 멈출 수 있어요. 미리 알리기 어려운 경우에는 멈춘 뒤에 알려요.' },
        { p: '데모는 무료로 제공해요. 회사는 미리 알린 뒤 데모를 바꾸거나 끝낼 수 있어요.' },
      ],
      [
        { p: '이용자가 이 약관을 어기면 회사는 데모 계정을 멈추거나 닫을 수 있어요. 사이트나 다른 이용자에게 피해가 클 때는 미리 알리지 않고 바로 조치할 수 있어요.' },
        { p: `이용자는 언제든 ${SITE.email}로 데모 계정 삭제를 요청할 수 있어요. 회사는 확인한 뒤 바로 처리해요.` },
        { p: '조치에 이의가 있으면 이메일로 알려 주세요. 이의가 정당하면 바로 이용을 다시 열어 드려요.' },
      ],
      [
        { p: `사이트와 데모, 그 안의 글 · 그림 · 캐릭터 · 로고(${SITE.brand} 포함)와 소프트웨어의 권리는 회사(또는 정당한 권리자)에게 있어요.` },
        { p: '이용자는 체험과 도입 검토에 필요한 범위에서만 사이트와 데모를 쓸 수 있어요. 이 권리는 다른 사람에게 넘기거나 팔 수 없어요.' },
      ],
      [{ p: '회사는 이용자에게 신청 때 적은 이메일로 알려요. 모든 이용자에게 알릴 일은 7일 이상 사이트에 공지하는 것으로 대신할 수 있어요.' }],
      [
        { p: '천재지변 · 전쟁 · 통신 사업자의 장애처럼 회사가 막을 수 없는 사유로 생긴 손해에는 책임지지 않아요.' },
        { p: '이용자의 잘못으로 생긴 손해, 그리고 이용자가 데모에 넣은 정보로 생긴 문제에는 책임지지 않아요.' },
        { p: '데모는 무료 체험이므로, 회사에 고의나 중대한 과실이 없는 한 데모 이용으로 생긴 손해에는 책임지지 않아요.' },
        { p: 'AI가 만든 결과물은 틀릴 수 있어요. 회사는 데모 결과물의 정확성이나 특정 목적에 맞는지를 보증하지 않아요.' },
      ],
      [{ p: '이 약관은 대한민국 법을 따라요. 회사와 이용자 사이의 분쟁은 민사소송법에 따른 관할 법원에서 다뤄요.' }],
    ],
    `부칙 — 이 약관은 ${y}년 ${m}월 ${d}일부터 시행해요.`,
  );
}

function en(): TermsDoc {
  const date = new Date(`${SITE.termsEffective}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
  const site = `the ${SITE.brand} site`;
  return doc(
    `These terms set out how you may use ${site} (agenxy.app), run by ${SITE.company.en} (“we”). By using the site or requesting a demo account, you agree to them.`,
    [
      'Article 1 (Purpose)',
      'Article 2 (Definitions)',
      'Article 3 (Posting and changing these terms)',
      'Article 4 (Matters not covered)',
      'Article 5 (Requesting and issuing demo accounts)',
      'Article 6 (Looking after your account)',
      'Article 7 (What the demo is)',
      'Article 8 (The build service and its price)',
      'Article 9 (Our duties)',
      'Article 10 (Your duties)',
      'Article 11 (Changing and pausing the service)',
      'Article 12 (Restricting use and closing accounts)',
      'Article 13 (Intellectual property)',
      'Article 14 (Notices)',
      'Article 15 (Limits of liability)',
      'Article 16 (Governing law and jurisdiction)',
    ],
    [
      [{ p: `These terms set out our and your rights, duties and responsibilities in using ${site} and what it offers: the introduction pages, the demo account request, the demo and the login guide to a company’s own server.` }],
      [
        {
          ul: [
            `“Site”: ${site} we run (agenxy.app and the addresses under it).`,
            '“User”: anyone who uses the site under these terms, including people given a demo account.',
            '“Demo account”: an ID and password to enter the demo, issued for a set period as soon as you send a consultation request (the ID is the email you gave).',
            '“Demo”: a trial screen that shows an AI team at work for an example company, on made-up data.',
            '“Build service”: our service of setting up an AI team for a customer and helping run it. Its scope and price are agreed in a separate contract.',
            '“Customer server”: the server a customer runs itself under the build service. The site’s login guide only sends you on to it.',
          ],
        },
      ],
      [
        { p: 'We post these terms on the site.' },
        { p: 'When we change them, we announce the change, its effective date and the reason on the site from 7 days before it takes effect. For changes that are against your interest or otherwise important, we announce them 30 days ahead and also email demo account holders at the address they gave.' },
        { p: 'If you do not agree to a change, you may stop using the site and ask us to delete your demo account. If you keep using the site after the effective date, you are taken to agree.' },
      ],
      [{ p: 'Anything these terms do not cover follows the relevant laws and common commercial practice. Where we have a separate contract with a customer, that contract applies before these terms.' }],
      [
        { p: 'You request a demo account with the form on the site; we check it and issue the account. Only businesses (corporations and sole proprietors) and people who work for them may request one.' },
        { p: 'We may decline a request, or take back an account already issued, where:' },
        {
          ul: [
            'the request uses another person’s or company’s name or contact details;',
            'it contains untrue information;',
            'its purpose is clearly something other than a trial, such as copying or analysing the service to compete with it;',
            'the requester has had their use restricted before for breaking these terms.',
          ],
        },
        { p: 'A demo account works for a set period, which we tell you when we issue it; after that it closes. We may extend it on request.' },
      ],
      [
        { p: 'You look after your ID and password. Do not share them or let anyone else use them.' },
        { p: `If you learn that someone else is using your account, tell us at once at ${SITE.email}. We are not responsible for losses caused by not telling us.` },
      ],
      [
        { p: 'The demo is a trial screen running on an example company and made-up data. Do not enter real business data or personal information.' },
        { p: 'Conversations, outputs and figures in the demo are examples. They do not promise how the service will perform after a build.' },
        { p: 'Which screens you open and what you press in the demo is recorded and kept as our privacy policy describes.' },
      ],
      [
        { p: 'The scope, schedule, price, support and refunds of the build service are set in a separate contract (quote and agreement) between us and the customer.' },
        { p: 'Prices on the site are a guide. VAT is extra where shown, and the actual amount is set in the contract.' },
      ],
      [
        { p: 'We follow the relevant laws and these terms, and work to keep the site running reliably.' },
        { p: 'We protect your personal information under our privacy policy.' },
        { p: `We take questions and complaints at ${SITE.email} and answer promptly. If we cannot deal with something straight away, we tell you why and when.` },
      ],
      [
        { p: 'You must not:' },
        {
          ul: [
            'give untrue information when requesting or using the service;',
            'use another person’s information or account;',
            'access areas you are not authorised for, probe for vulnerabilities, or put excessive load on the site;',
            'collect content from the site or demo by automated means;',
            'copy, modify or reverse-engineer the site or demo, or distribute material seen in the demo without our consent;',
            'break the law or public order.',
          ],
        },
      ],
      [
        { p: 'We may change the site and demo for operational or technical reasons. Changes that affect you significantly are announced on the site in advance.' },
        { p: 'We may pause the service for maintenance, equipment or network failures, natural disasters and similar unavoidable causes. Where we cannot tell you in advance, we tell you afterwards.' },
        { p: 'The demo is free. We may change or end it after notice.' },
      ],
      [
        { p: 'If you break these terms, we may suspend or close your demo account. Where the harm to the site or other users is serious, we may act at once without notice.' },
        { p: `You may ask us to delete your demo account at any time at ${SITE.email}. We do so promptly once we have confirmed the request.` },
        { p: 'If you disagree with an action we took, email us. If your objection is justified, we restore your access at once.' },
      ],
      [
        { p: `The rights in the site and demo — their text, images, characters, logos (including ${SITE.brand}) and software — belong to us or their rightful owners.` },
        { p: 'You may use the site and demo only as far as needed to try them out and consider a build. This right cannot be transferred or sold.' },
      ],
      [{ p: 'We contact you at the email you gave in your request. Notices for all users may instead be posted on the site for at least 7 days.' }],
      [
        { p: 'We are not responsible for losses from causes we cannot prevent, such as natural disasters, war or failures at network carriers.' },
        { p: 'We are not responsible for losses caused by your own fault, or for problems arising from information you entered into the demo.' },
        { p: 'The demo is a free trial; unless we acted intentionally or with gross negligence, we are not responsible for losses from using it.' },
        { p: 'AI output can be wrong. We do not warrant that the demo’s output is accurate or fit for any particular purpose.' },
      ],
      [{ p: 'These terms are governed by the laws of the Republic of Korea. Disputes between us and a user go to the court with jurisdiction under the Civil Procedure Act.' }],
    ],
    `Addendum — these terms take effect on ${date}.`,
  );
}

function zhCN(): TermsDoc {
  const [y, m, d] = SITE.termsEffective.split('-').map(Number);
  const site = `${SITE.brand} 网站`;
  return doc(
    `本条款说明使用${SITE.company['zh-CN']}（以下简称“公司”）运营的${site}（agenxy.app）时的条件。使用本网站或申请演示账号，即视为同意本条款。`,
    [
      '第1条（目的）',
      '第2条（用语定义）',
      '第3条（条款的公示与变更）',
      '第4条（本条款未规定的事项）',
      '第5条（演示账号的申请与发放）',
      '第6条（账号的管理）',
      '第7条（演示的性质）',
      '第8条（导入服务与费用）',
      '第9条（公司的义务）',
      '第10条（用户的义务）',
      '第11条（服务的变更与中断）',
      '第12条（使用限制与账号终止）',
      '第13条（知识产权）',
      '第14条（通知）',
      '第15条（责任限制）',
      '第16条（准据法与管辖）',
    ],
    [
      [{ p: `本条款规定公司与用户在使用${site}及其服务（介绍页面、演示账号申请、演示、企业服务器登录指引）时的权利、义务与责任。` }],
      [
        {
          ul: [
            `“网站”：公司运营的${site}（agenxy.app 及其下级地址）。`,
            '“用户”：依照本条款使用网站的人，包括获得演示账号的人。',
            '“演示账号”：提交咨询申请后即按规定期限发放的进入演示的账号（申请时填写的邮箱）与密码。',
            '“演示”：以示例公司和虚构数据展示 AI 团队工作情况的体验画面。',
            '“导入服务”：为客户企业搭建 AI 团队并协助运营的服务，其内容与费用由另行签订的合同约定。',
            '“客户服务器”：客户企业通过导入服务自行运营的服务器。网站的登录指引仅将用户引导至该服务器。',
          ],
        },
      ],
      [
        { p: '公司在网站上公示本条款。' },
        { p: '变更条款时，公司自施行日 7 日前起在网站公告施行日期及变更理由。对用户不利或重要的变更，自 30 日前起公告，并通过申请时填写的电子邮箱另行通知持有演示账号的用户。' },
        { p: '不同意变更后条款的，用户可停止使用网站并要求删除演示账号。公告的施行日之后仍继续使用的，视为同意变更后的条款。' },
      ],
      [{ p: '本条款未规定的事项，依照相关法律及一般商业惯例处理。公司与客户企业另行签订合同的，该合同优先于本条款适用。' }],
      [
        { p: '用户通过网站的申请表申请演示账号，公司确认内容后发放。仅限企业（法人、个体工商户）及其成员申请。' },
        { p: '有下列情形之一的，公司可不予发放，或在发放后收回账号：' },
        {
          ul: [
            '以他人或其他公司的名义或联系方式申请的；',
            '填写不实内容的；',
            '明显出于体验以外的目的，例如为竞争而复制或分析本服务的；',
            '曾因违反本条款而被限制使用的。',
          ],
        },
        { p: '演示账号有使用期限，公司在发放时告知，期满后账号关闭。公司可应请求延长期限。' },
      ],
      [
        { p: '账号与密码由用户自行管理，不得告知他人或与他人共用。' },
        { p: `发现他人使用自己的账号时，请立即通过 ${SITE.email} 告知公司。因未告知而产生的损失，公司不承担责任。` },
      ],
      [
        { p: '演示是以示例公司和虚构数据运行的体验画面。请勿输入真实业务数据或个人信息。' },
        { p: '演示中的对话、工作成果和数值均为示例，不代表导入后的实际性能或结果。' },
        { p: '用户在演示中打开了哪些画面、点击了什么，将按照隐私政策的说明记录和保存。' },
      ],
      [
        { p: '导入服务的范围、日程、费用、支持及退款，由公司与客户企业另行签订的合同（报价单、合同书）约定。' },
        { p: '网站上标示的价格仅供参考。如标示，增值税另计，实际金额以合同为准。' },
      ],
      [
        { p: '公司遵守相关法律及本条款，努力稳定地提供网站服务。' },
        { p: '公司依照隐私政策保护用户的个人信息。' },
        { p: `公司通过 ${SITE.email} 受理用户的咨询与投诉并尽快答复。难以立即处理的，告知理由及处理日程。` },
      ],
      [
        { p: '用户不得有下列行为：' },
        {
          ul: [
            '申请或使用时填写不实信息；',
            '使用他人的信息或账号；',
            '访问无权限的区域、探测漏洞或对网站造成过度负载；',
            '以自动化手段收集网站或演示的内容；',
            '复制、修改、逆向工程网站和演示，或未经公司同意传播在演示中看到的资料；',
            '违反法律或公共秩序。',
          ],
        },
      ],
      [
        { p: '公司可因运营或技术需要变更网站和演示的内容。对用户影响较大的变更，将事先在网站公告。' },
        { p: '因维护、设备故障、通信故障、自然灾害等不可避免的原因，公司可暂停服务。难以事先告知的，事后告知。' },
        { p: '演示免费提供。公司可在事先告知后变更或终止演示。' },
      ],
      [
        { p: '用户违反本条款的，公司可暂停或关闭其演示账号。对网站或其他用户造成重大损害的，可不经事先通知立即采取措施。' },
        { p: `用户可随时通过 ${SITE.email} 要求删除演示账号，公司确认后立即处理。` },
        { p: '对处理措施有异议的，请发送电子邮件告知。异议正当的，公司将立即恢复使用。' },
      ],
      [
        { p: `网站与演示及其中的文字、图像、角色、标志（包括 ${SITE.brand}）和软件的权利归公司（或合法权利人）所有。` },
        { p: '用户仅可在体验及评估导入所需的范围内使用网站和演示，该权利不得转让或出售。' },
      ],
      [{ p: '公司通过用户申请时填写的电子邮箱进行通知。需通知全体用户的事项，可在网站公告 7 日以上代替。' }],
      [
        { p: '对于自然灾害、战争、通信运营商故障等公司无法防止的原因造成的损失，公司不承担责任。' },
        { p: '对于因用户自身过错造成的损失，以及因用户在演示中输入的信息而产生的问题，公司不承担责任。' },
        { p: '演示为免费体验，除公司存在故意或重大过失外，对因使用演示造成的损失不承担责任。' },
        { p: 'AI 生成的结果可能有误。公司不保证演示结果的准确性或其适用于特定目的。' },
      ],
      [{ p: '本条款适用大韩民国法律。公司与用户之间的纠纷，由依《民事诉讼法》具有管辖权的法院审理。' }],
    ],
    `附则 — 本条款自 ${y} 年 ${m} 月 ${d} 日起施行。`,
  );
}

const BUILD: Record<Locale, () => TermsDoc> = { ko, en, 'zh-CN': zhCN };

export const termsFor = (locale: Locale): TermsDoc => BUILD[locale]();
