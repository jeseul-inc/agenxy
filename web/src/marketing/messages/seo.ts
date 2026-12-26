// What a search result, a link preview and an AI answer show for each page (PRD v2.1.2 §3.1 ① ⑤):
// one title and one description per page and language. The description opens with one plain sentence
// that says what the page or product is — answers tend to quote the first defining sentence. Facts
// only, and only ones the site itself states (the landing's prices, the manual's data rules).
import type { Locale } from '../../i18n';
import type { ChapterSlug, MainPage } from '../routes';

import { catalog, catalogPaths, type CatalogPath } from './catalog';

const searchTitles: Partial<Record<CatalogPath, Record<Locale, string>>> = {
  '/products/office': { ko: 'AI 오피스에서 업무 진행 확인과 원격 승인', en: 'Track work and approve remotely in AI Office', 'zh-CN': '在 AI 办公室查看工作进度与远程审批' },
  '/solutions/implementation': { ko: '소규모 기업 맞춤형 AI 에이전트 구축 절차', en: 'Custom AI agent implementation for small businesses', 'zh-CN': '小微企业定制 AI 助手搭建流程' },
  '/solutions/product-sourcing': { ko: '상품 소싱 자동화와 발주 승인', en: 'Product sourcing automation and order approval', 'zh-CN': '商品采购自动化与订单审批' },
  '/solutions/sns-marketing': { ko: 'SNS 마케팅 게시물 기획과 광고비 승인', en: 'Social content planning and ad budget approval', 'zh-CN': '社交媒体内容策划与广告预算审批' },
  '/pricing': { ko: 'AI 에이전트 구축 가격과 운영 비용', en: 'AI agent setup pricing and running costs', 'zh-CN': 'AI 助手搭建价格与运营成本' },
};

function catalogWords(locale: Locale) {
  return Object.fromEntries(catalogPaths.map(path => {
    const [label, summary, detail] = catalog[path][locale];
    return [path, { title: (searchTitles[path]?.[locale] ?? label) + ' | agenxy', description: summary.length <= 20 ? summary + ' ' + detail : summary }];
  })) as Record<CatalogPath, PageWords>;
}

export interface PageWords {
  title: string;
  description: string;
}

export const PAGE_WORDS: Record<Locale, Record<MainPage, PageWords>> = {
  ko: {
    ...catalogWords('ko'),
    '/developers': {title: '개발자 기술 문서 | agenxy', description: 'Python 엔진을 로컬에서 실행하고 조직을 초기화하는 방법과 모델 연결, 테스트 명령을 확인하세요.'},
    '/': {
      title: '소규모 비즈니스를 위한 맞춤형 AI 에이전트 구축 | agenxy',
      description: '회사 업무에 맞춰 AI 팀을 구축합니다. 상품 소싱, 월 손익 정리, SNS 마케팅을 웹 사무실에서 관리하고 중요한 결정을 직접 승인하세요.',
    },
    '/company': {
      title: '제슬 회사 소개 · agenxy',
      description: '주식회사 제슬(Jeseul)은 소규모 비즈니스용 AX 솔루션 agenxy를 만드는 서울의 회사예요. 제슬의 핵심 가치와 파트너를 소개해요.',
    },
    '/changelog': {
      title: '변경 로그 | agenxy',
      description: 'agenxy 엔진의 버전별 변경사항이에요. 새로 생긴 기능과 고친 문제를 출시 날짜와 함께 최신순으로 볼 수 있어요. 내용은 영어로 제공돼요.',
    },
    '/privacy': {
      title: '개인정보처리방침 · agenxy',
      description: 'agenxy 웹사이트와 데모에서 어떤 개인정보를 왜 모으고, 얼마나 보관하고, 어떻게 지우는지 알려 드려요.',
    },
    '/terms': {
      title: '이용약관 · agenxy',
      description: 'agenxy 웹사이트와 데모 계정을 쓸 때 적용되는 이용약관이에요.',
    },
  },
  en: {
    ...catalogWords('en'),
    '/developers': {title: 'Developer documentation | agenxy', description: 'Set up the Python engine locally, initialize an organization, connect a model and run tests.'},
    '/': {
      title: 'Custom AI agents for small businesses | agenxy',
      description: 'Build an AI team for your small business. Manage sourcing, financial reporting and social media in a web office and approve key decisions.',
    },
    '/company': {
      title: 'About Jeseul · agenxy',
      description: 'Jeseul is the company in Seoul, Korea that makes agenxy, the AX solution for small businesses. Read about its values and partners.',
    },
    '/changelog': {
      title: 'Changelog · agenxy',
      description: 'Every release of the agenxy engine, newest first: what was added, changed and fixed, with release dates.',
    },
    '/privacy': {
      title: 'Privacy policy · agenxy',
      description: 'What personal information the agenxy website and demo collect, why, how long it is kept and how it is deleted.',
    },
    '/terms': {
      title: 'Terms of use · agenxy',
      description: 'The terms that apply when you use the agenxy website and a demo account.',
    },
  },
  'zh-CN': {
    ...catalogWords('zh-CN'),
    '/developers': {title: '开发者技术文档 | agenxy', description: '在本地运行 Python 引擎，初始化组织，连接模型并运行测试。'},
    '/': {
      title: '为小微企业定制 AI 智能体 | agenxy',
      description: '为小微企业定制 AI 团队。在网页办公室管理采购、月度损益和社交媒体营销，亲自审批关键决策。',
    },
    '/company': {
      title: 'Jeseul 公司介绍 · agenxy',
      description: 'Jeseul 是位于韩国首尔的公司，开发面向小企业的 AX 解决方案 agenxy。这里介绍公司的核心价值和合作伙伴。',
    },
    '/changelog': {
      title: '更新日志 · agenxy',
      description: 'agenxy 引擎各版本的更新内容，按时间从新到旧排列，附发布日期。内容为英文。',
    },
    '/privacy': {
      title: '隐私政策 · agenxy',
      description: '说明 agenxy 网站和演示收集哪些个人信息、为什么收集、保存多久以及如何删除。',
    },
    '/terms': {
      title: '使用条款 · agenxy',
      description: '使用 agenxy 网站和演示账户时适用的条款。',
    },
  },
};

/** The manual's chapters: one description each (their titles are the manual's own). */
export const CHAPTER_WORDS: Record<Locale, Record<ChapterSlug, string>> = {
  ko: {
    'getting-started': 'agenxy 엔진 SoloSquad가 무엇인지, v1과 무엇이 다른지, 지금 어디까지 왔는지 설명해요. 소규모 비즈니스의 AI 에이전트 회사를 자기 서버에서 24시간 돌리는 엔진이에요.',
    'how-it-works': '요청 하나가 엔진의 층을 지나 처리되는 순서, 상태를 저장하고 멈춘 자리에서 이어서 하는 방식, 에이전트가 읽는 맥락을 설명해요.',
    concepts: '고객사 · 사업 · 사무실, 에이전트 · 팀 · 스킬, 대화 · 실행 · 예약 작업 · 워크플로우, 연결과 하네스 같은 기본 개념을 정리했어요.',
    install: 'Python 3.12와 uv로 엔진을 설치하고 첫 회사를 만드는 순서예요. 필요한 도구, 저장소 받기, init 명령, 사업과 사무실 추가까지 다뤄요.',
    connections: 'Claude 구독 로그인과 API 키로 AI 제공사를 연결하는 방법이에요. 연결 확인, 켜고 끄기, 배분 규칙과 한도 설정도 함께 다뤄요.',
    usage: '대화로 일을 맡기고, 승인하고, 예약 작업과 워크플로우를 돌리고, 웹에서 확인하는 방법을 명령어 예시와 함께 설명해요.',
    operations: '엔진을 24시간 켜 두는 운영 방법이에요. 서버 실행, OS 서비스 등록, 상태 확인, 백업과 스냅샷, 보관 기간, 보안 설정을 다뤄요.',
    glossary: '문서에 나오는 핵심 용어와 파일, 명령어를 한눈에 찾아볼 수 있게 모았어요.',
    troubleshooting: 'doctor와 validate로 먼저 점검하는 방법, 자주 겪는 문제와 해결법, v1에서 옮겨 올 때 알아 둘 점, 자주 묻는 질문을 모았어요.',
  },
  en: {
    'getting-started': 'What SoloSquad, the engine behind agenxy, is, how it differs from v1 and where it stands today: an AI agent company for small businesses that runs around the clock on your own server.',
    'how-it-works': 'How one request flows through the engine’s layers, how state is saved and work resumes where it stopped, and what context the agents read.',
    concepts: 'The basic ideas behind the engine: customers, orgs and workspaces; agents, teams and skills; threads, runs, crons and workflows; connections and harnesses.',
    install: 'Install the engine with Python 3.12 and uv and create your first customer: the tools you need, getting the repository, the init command, and adding orgs and workspaces.',
    connections: 'Connect AI providers with a Claude subscription login or API keys, check and switch connections, and set routing rules and budgets.',
    usage: 'Hand over work in a conversation, approve it, run crons and workflows, and follow it on the web, with command examples.',
    operations: 'Keep the engine running around the clock: the server, the OS service, monitoring, backups and snapshots, retention, customising and security.',
    glossary: 'The key terms, files and commands used in the documentation, in one place.',
    troubleshooting: 'Check with doctor and validate first, then find common problems and fixes, notes for coming from v1, and frequently asked questions.',
  },
  'zh-CN': {
    'getting-started': '介绍 agenxy 的引擎 SoloSquad 是什么、与 v1 有何不同以及目前的进展：在你自己的服务器上全天运行的小企业 AI 代理公司。文档为英文。',
    'how-it-works': '说明一个请求如何经过引擎的各层、状态如何保存并从中断处继续，以及代理读取哪些上下文。文档为英文。',
    concepts: '整理引擎的基本概念：客户、业务与工作区，代理、团队与技能，对话、运行与工作流，连接与运行框架。文档为英文。',
    install: '用 Python 3.12 和 uv 安装引擎并创建第一个公司：所需工具、获取代码库、init 命令以及添加业务和工作区。文档为英文。',
    connections: '用 Claude 订阅登录或 API 密钥连接 AI 服务商，检查和开关连接，并设置分配规则与上限。文档为英文。',
    usage: '介绍如何通过对话交办工作、审批、运行定时工作和工作流，并在网页上查看，附命令示例。文档为英文。',
    operations: '介绍如何让引擎全天运行：启动服务器、注册系统服务、查看状态、备份与快照、保留期限和安全设置。文档为英文。',
    glossary: '汇总文档中的关键术语、文件和命令，便于快速查找。文档为英文。',
    troubleshooting: '先用 doctor 和 validate 检查，再查看常见问题与解决方法、从 v1 迁移的注意事项和常见问答。文档为英文。',
  },
};
