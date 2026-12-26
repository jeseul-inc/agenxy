import type { Locale } from '../../i18n';

type Copy = [name: string, summary: string, detail: string];
export const catalog = {
  '/products/office': {
    ko: [
      '웹 사무실',
      '출장 중에도 회사 서버에 접속해 오늘 결정할 일을 확인하세요.',
      '허용된 접속 환경에서 웹 브라우저로 AI 팀의 진행 상황을 보고 검토할 과제를 엽니다.',
    ],
    en: [
      'Web office',
      'Check pending decisions from your browser, even while travelling.',
      'Access your company server through an approved network to review tasks.',
    ],
    'zh-CN': ['网页办公室', '出差时也能通过浏览器连接企业服务器，查看待审批事项。', '在获准的网络环境中查看团队进度。'],
  },

  '/products/agents': {
    ko: [
      'AI 에이전트 팀',
      '구매 담당은 견적을 모으고, 재무 담당은 마진을 계산하고, 마케팅 담당은 출시를 준비합니다.',
      '업무별 전문 역할과 자료 접근 범위, 인계 조건을 정합니다.',
    ],
    en: [
      'AI agent team',
      'A buyer collects quotes, a finance specialist checks margins and a marketer prepares the launch.',
      'Define a remit, source access and handoff for each role.',
    ],
    'zh-CN': ['AI 助手团队', '采购员收集报价，财务专员核算利润，营销专员筹备上市。', '按岗位明确职责、资料权限和交接条件。'],
  },

  '/products/knowledge': {
    ko: [
      '외부 지식 베이스',
      '통관 규정과 품목별 검토 기준을 구독해 AI 팀이 일하는 단계에 연결하세요.',
      '구독 전 적용 품목과 출처, 갱신 주기, 연결할 업무를 확인합니다.',
    ],
    en: [
      'External knowledge base',
      'Subscribe to domain knowledge and connect it to the steps where your agents check products and documents.',
      'Confirm sources, scope and update frequency before subscribing.',
    ],
    'zh-CN': [
      '外部知识库',
      '订阅通关规则和商品审核标准，让 AI 团队在核对资料时使用相关依据。',
      '订阅前确认适用品类、来源、更新周期和对接流程。',
    ],
  },
  '/products/workflows': {
    ko: [
      '업무 규칙과 승인',
      '반복 업무에서 사람이 결정할 단계를 지정하세요.',
      '예를 들어 소싱 후보가 목표 마진에 못 미치면 재협상을 요청하고, 조건을 충족한 후보도 발주 전에 대표의 승인을 받도록 설계합니다.',
    ],
    en: [
      'Workflows and approvals',
      'Decide where your team needs human approval.',
      'For example, flag low margins for renegotiation and require owner approval before placing an order, even for qualified suppliers.',
    ],
    'zh-CN': [
      '工作流程与审批',
      '指定需要人工判断的步骤。',
      '例如，毛利不足时标记为需要重新议价，即使条件合格，下单前也要负责人批准。',
    ],
  },
  '/solutions/implementation': {
    ko: [
      '맞춤형 AI 팀 구축',
      '우리 회사가 일하는 순서에 맞춰 AI 직원의 역할부터 시스템 연결까지 설계해 드립니다.',
      '3개월 동안 첫 업무를 선정하고 판단 기준과 예외를 시험한 뒤 운영을 인계합니다.',
    ],
    en: [
      'Custom AI team setup',
      'We build an AI team around your approvals, systems and day-to-day decisions.',
      'The three-month project covers design, testing and handover.',
    ],
    'zh-CN': [
      '定制 AI 团队搭建',
      '根据贵公司的工作流程，定制 AI 岗位、审批规则和系统连接。',
      '三个月内完成首个流程的设计、试运行和交接。',
    ],
  },

  '/solutions/product-sourcing': {
    ko: [
      '상품 소싱·검토',
      '공급처의 견적과 회사의 마진 기준을 비교하세요.',
      '예시로 A는 발주 검토, 목표 마진에 못 미친 B는 재협상, 인증 자료가 빠진 C는 보류합니다. 구축할 때 회사의 평가표를 연결하고 최종 발주는 대표가 승인합니다.',
    ],
    en: [
      'Product sourcing',
      'Compare supplier quotes against your margin requirements.',
      'Example: shortlist A, renegotiate B for low margins and hold C for missing certificates. We connect your scorecard during setup. You approve the order.',
    ],
    'zh-CN': [
      '商品采购与评估',
      '按公司的毛利标准比较供应商报价。',
      '示例：A 进入采购审核，B 毛利不足需议价，C 缺少认证资料暂缓。部署时接入评分表，负责人最终批准订单。',
    ],
  },
  '/solutions/customs': {
    ko: [
      '수출입 통관 사전 검토',
      '품목과 재질, 용도, 증빙의 관계를 따라 신고 전에 확인할 질문을 찾습니다.',
      '통관 온톨로지로 송장과 사양서의 차이를 확인하고 전문가에게 검토할 근거를 전달합니다.',
    ],
    en: [
      'Customs pre-check',
      'Connect product, material, use and evidence to identify questions before filing.',
      'Compare invoices and specifications with a customs ontology before professional review.',
    ],
    'zh-CN': [
      '进出口通关预审',
      '关联品类、材质、用途与凭证，在申报前找出待确认的问题。',
      '依据通关知识本体核对发票与规格书，供专业人员审核。',
    ],
  },

  '/solutions/financial-reporting': {
    ko: [
      '재무 관리',
      '한 달의 매출과 지출을 모아 손익표를 검토하세요.',
      '팀은 월별 집계와 빠진 내역을 확인합니다. 거래처 대금 지급은 대표 승인 단계로 분리합니다. 데모에서 예시 회사의 흐름을 살펴보세요.',
    ],
    en: [
      'Financial reporting',
      'Review monthly income and expenses together.',
      'Your team checks the totals and missing entries. Supplier payments require a separate owner decision. See the example in the demo.',
    ],
    'zh-CN': [
      '财务管理',
      '汇总收支并审核月度损益表。',
      '团队核对金额和遗漏项，供应商付款由负责人单独审批。可通过示例公司查看流程。',
    ],
  },
  '/solutions/sns-marketing': {
    ko: [
      'SNS 마케팅',
      '한 주의 게시물 기획부터 광고비 승인까지 관리하세요.',
      '회사에서 쓰는 채널을 구축 단계에서 연결합니다. AI 팀이 주간 초안을 준비하면 담당자는 게시할 내용을 확인하고 대표는 광고비 결제를 승인합니다.',
    ],
    en: [
      'Social media marketing',
      'Plan weekly posts and approve ad spend.',
      'We connect your channels during setup. Agents draft posts for team review, while the owner approves advertising expenses.',
    ],
    'zh-CN': [
      '社交媒体营销',
      '管理每周发帖计划与广告费审批。',
      '部署时接入公司使用的平台，AI 团队准备草稿，助手审核发布内容，负责人批准广告支出。',
    ],
  },
  '/pricing': {
    ko: [
      '가격',
      '맞춤 구축은 3개월 기준 600만원부터입니다. VAT는 별도입니다.',
      '무료 상담에서 업무 범위를 정합니다. 회사 서버 설정과 첫 업무 연결, 3개월간의 점검이 포함됩니다. AI와 서버 사용료는 회사 명의 계정으로 제공사에 직접 지불합니다.',
    ],
    en: [
      'Pricing',
      'A three-month implementation starts at ₩6,000,000 plus VAT.',
      'A free consultation defines scope. Setup covers your server, the first workflow and three months of reviews. You pay AI and hosting providers directly.',
    ],
    'zh-CN': [
      '价格',
      '三个月的定制部署从 600 万韩元起，增值税另计。',
      '免费咨询确定范围。费用包括服务器配置、首个流程接入及三个月的检查。AI 和服务器使用费通过公司账户直接支付给服务商。',
    ],
  },
  '/manual': {
    ko: [
      '매뉴얼',
      '예시 회사에서 첫 업무를 확인하고 승인하는 방법입니다.',
      '데모 계정으로 로그인하세요. 사무실에서 담당자를 확인하고 과제에서 검토할 항목을 엽니다. 결과와 근거를 읽은 뒤 승인 여부를 결정하세요. 새로고침하면 예시 데이터가 초기화됩니다.',
    ],
    en: [
      'Manual',
      'Review your first task in a sample company.',
      'Sign in to the demo. Find the agent in the office, open the task and check the supporting evidence before approving. Reload to reset the demo.',
    ],
    'zh-CN': [
      '使用手册',
      '在示例公司审核第一项任务。',
      '登录演示账户，在办公室找到负责人，打开任务，查看结果和依据后决定是否批准。刷新页面会重置演示数据。',
    ],
  },
  '/open-source': {
    ko: [
      '오픈소스',
      'agenxy의 MIT 라이선스 코드와 Python 기반 Swarm 엔진을 살펴보세요.',
      'v2 소스에서는 에이전트가 대화 맥락과 함께 작업을 인계합니다. npm v1.4.3은 기존 Discord 버전입니다. 직접 운영하려면 GitHub의 Python 설치 문서를 확인하세요.',
    ],
    en: [
      'Open source',
      'Explore the MIT-licensed code and Python swarm engine.',
      'In v2, agents transfer control with shared context. npm v1.4.3 runs the earlier Discord bot. See the Python setup instructions on GitHub for self-hosting.',
    ],
    'zh-CN': [
      '开源',
      '查看 MIT 许可的代码与 Python Swarm 引擎。',
      'v2 助手通过共享上下文交接任务。npm v1.4.3 是早期 Discord 版本。自行部署请查看 GitHub 的 Python 安装说明。',
    ],
  },
} satisfies Record<string, Record<Locale, Copy>>;

export type CatalogPath = keyof typeof catalog;
export const catalogPaths = Object.keys(catalog) as CatalogPath[];

export const analyticsLabels = {
  select_content: '콘텐츠 선택',
  click_nav: '외부 링크',
  click_cta: '상담 및 데모 문의',
  generate_lead: '상담 접수 완료',
  login: '로그인',
};
