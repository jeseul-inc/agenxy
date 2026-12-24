import type { Locale } from '../../i18n';

type Copy = [name: string, summary: string, detail: string];
export const catalog = {
  '/products/office': {
    ko: ['웹 사무실', '오늘 진행 중인 일과 내 승인이 필요한 일을 한곳에서 확인하세요.', '담당 에이전트의 진행 상황을 보고, 보고서에서 검토 근거를 확인하세요. 예시 회사의 데모로 업무를 맡기고 승인하는 과정을 살펴볼 수 있어요.'],
    en: ['Web office', 'See work in progress and decisions waiting for you.', 'Check the assigned agent and review the evidence in its report. Explore assignments and approvals in a sample company.'],
    'zh-CN': ['网页办公室', '集中查看进行中的工作和待审批事项。', '查看负责的助手和报告中的依据。通过示例公司体验任务分配与审批。'],
  },
  '/products/agents': {
    ko: ['AI 에이전트 팀', '조사와 분석, 보고를 역할별 AI 에이전트에게 맡기세요.', '담당 에이전트가 다른 전문성이 필요할 때 업무 맥락과 함께 다음 담당자에게 넘깁니다. 조직별로 사용하는 자료와 업무 범위를 구축 단계에서 정합니다.'],
    en: ['AI agent team', 'Assign research, analysis and reporting to specialist agents.', 'Agents hand off work with its context. During setup we define which records and tasks belong to each team.'],
    'zh-CN': ['AI 助手团队', '让专业助手分别负责调研、分析和报告。', '助手在交接时保留任务上下文。部署时为每个团队确定可用资料和工作范围。'],
  },
  '/products/workflows': {
    ko: ['업무 규칙과 승인', '반복 업무에서 사람이 결정할 단계를 지정하세요.', '예를 들어 소싱 후보가 목표 마진에 못 미치면 재협상을 요청하고, 조건을 충족한 후보도 발주 전에 대표의 승인을 받도록 설계합니다.'],
    en: ['Workflows and approvals', 'Decide where your team needs human approval.', 'For example, flag low margins for renegotiation and require owner approval before placing an order, even for qualified suppliers.'],
    'zh-CN': ['工作流程与审批', '指定需要人工判断的步骤。', '例如，毛利不足时标记为需要重新议价，即使条件合格，下单前也要负责人批准。'],
  },
  '/solutions/implementation': {
    ko: ['AI 에이전트 구축', '3개월 동안 회사의 업무 기준을 정리하고 첫 업무를 연결합니다.', '대표와 실무자에게 실제 사례를 듣고 판단 기준과 예외를 정리합니다. 담당자가 확인한 규칙을 회사 서버에 적용하고, 실제 결과를 함께 검토하며 인계를 준비합니다.'],
    en: ['AI agent implementation', 'Turn business rules into a working process over three months.', 'We interview your team, document exceptions, connect the first workflow on your server and review results together before handoff.'],
    'zh-CN': ['AI 助手部署', '在三个月内梳理公司标准并接入首个流程。', '访谈负责人和助手，整理判断依据和例外，经确认后部署到公司服务器，交付前共同核对结果。'],
  },
  '/solutions/product-sourcing': {
    ko: ['상품 소싱·검토', '공급처의 견적과 회사의 마진 기준을 비교하세요.', '예시로 A는 발주 검토, 목표 마진에 못 미친 B는 재협상, 인증 자료가 빠진 C는 보류합니다. 구축할 때 회사의 평가표를 연결하고 최종 발주는 대표가 승인합니다.'],
    en: ['Product sourcing', 'Compare supplier quotes against your margin requirements.', 'Example: shortlist A, renegotiate B for low margins and hold C for missing certificates. We connect your scorecard during setup. You approve the order.'],
    'zh-CN': ['商品采购与评估', '按公司的毛利标准比较供应商报价。', '示例：A 进入采购审核，B 毛利不足需议价，C 缺少认证资料暂缓。部署时接入评分表，负责人最终批准订单。'],
  },
  '/solutions/customs': {
    ko: ['수출입 통관 사전 검토', '통관 전에 확인할 자료와 검토 근거를 정리합니다.', '품목의 재질과 용도, 과거 신고 이력을 대조하는 절차를 설계합니다. 자료가 불일치하면 관세사에게 확인할 항목을 표시합니다. 지원 품목은 상담에서 확인하세요.'],
    en: ['Customs pre-checks', 'Prepare evidence and questions for customs review.', 'We design checks against materials, intended use and previous declarations. Flag discrepancies for a customs broker. Ask about supported goods.'],
    'zh-CN': ['进出口通关预审', '整理通关前所需的资料和依据。', '按材质、用途和历史申报设计核对流程，标出需报关专业人员确认的差异。适用品类请先咨询。'],
  },
  '/solutions/financial-reporting': {
    ko: ['재무 관리', '한 달의 매출과 지출을 모아 손익표를 검토하세요.', '팀은 월별 집계와 빠진 내역을 확인합니다. 거래처 대금 지급은 대표 승인 단계로 분리합니다. 데모에서 예시 회사의 흐름을 살펴보세요.'],
    en: ['Financial reporting', 'Review monthly income and expenses together.', 'Your team checks the totals and missing entries. Supplier payments require a separate owner decision. See the example in the demo.'],
    'zh-CN': ['财务管理', '汇总收支并审核月度损益表。', '团队核对金额和遗漏项，供应商付款由负责人单独审批。可通过示例公司查看流程。'],
  },
  '/solutions/sns-marketing': {
    ko: ['SNS 마케팅', '한 주의 게시물 기획부터 광고비 승인까지 관리하세요.', '회사에서 쓰는 채널을 구축 단계에서 연결합니다. AI 팀이 주간 초안을 준비하면 담당자는 게시할 내용을 확인하고 대표는 광고비 결제를 승인합니다.'],
    en: ['Social media marketing', 'Plan weekly posts and approve ad spend.', 'We connect your channels during setup. Agents draft posts for team review, while the owner approves advertising expenses.'],
    'zh-CN': ['社交媒体营销', '管理每周发帖计划与广告费审批。', '部署时接入公司使用的平台，AI 团队准备草稿，助手审核发布内容，负责人批准广告支出。'],
  },
  '/pricing': {
    ko: ['가격', '맞춤 구축은 3개월 기준 600만원부터입니다. VAT는 별도입니다.', '무료 상담에서 업무 범위를 정합니다. 회사 서버 설정과 첫 업무 연결, 3개월간의 점검이 포함됩니다. AI와 서버 사용료는 회사 명의 계정으로 제공사에 직접 지불합니다.'],
    en: ['Pricing', 'A three-month implementation starts at ₩6,000,000 plus VAT.', 'A free consultation defines scope. Setup covers your server, the first workflow and three months of reviews. You pay AI and hosting providers directly.'],
    'zh-CN': ['价格', '三个月的定制部署从 600 万韩元起，增值税另计。', '免费咨询确定范围。费用包括服务器配置、首个流程接入及三个月的检查。AI 和服务器使用费通过公司账户直接支付给服务商。'],
  },
  '/manual': {
    ko: ['매뉴얼', '예시 회사에서 첫 업무를 확인하고 승인하는 방법입니다.', '데모 계정으로 로그인하세요. 사무실에서 담당자를 확인하고 과제에서 검토할 항목을 엽니다. 결과와 근거를 읽은 뒤 승인 여부를 결정하세요. 새로고침하면 예시 데이터가 초기화됩니다.'],
    en: ['Manual', 'Review your first task in a sample company.', 'Sign in to the demo. Find the agent in the office, open the task and check the supporting evidence before approving. Reload to reset the demo.'],
    'zh-CN': ['使用手册', '在示例公司审核第一项任务。', '登录演示账户，在办公室找到负责人，打开任务，查看结果和依据后决定是否批准。刷新页面会重置演示数据。'],
  },
  '/open-source': {
    ko: ['오픈소스', 'agenxy의 MIT 라이선스 코드와 Python 기반 Swarm 엔진을 살펴보세요.', 'v2 소스에서는 에이전트가 대화 맥락과 함께 작업을 인계합니다. npm v1.4.3은 기존 Discord 버전입니다. 직접 운영하려면 GitHub의 Python 설치 문서를 확인하세요.'],
    en: ['Open source', 'Explore the MIT-licensed code and Python swarm engine.', 'In v2, agents transfer control with shared context. npm v1.4.3 runs the earlier Discord bot. See the Python setup instructions on GitHub for self-hosting.'],
    'zh-CN': ['开源', '查看 MIT 许可的代码与 Python Swarm 引擎。', 'v2 助手通过共享上下文交接任务。npm v1.4.3 是早期 Discord 版本。自行部署请查看 GitHub 的 Python 安装说明。'],
  },
} satisfies Record<string, Record<Locale, Copy>>;

export type CatalogPath = keyof typeof catalog;
export const catalogPaths = Object.keys(catalog) as CatalogPath[];

export const analyticsLabels = {
  select_content: '콘텐츠 선택', click_nav: '외부 링크', click_cta: '상담 및 데모 문의',
  generate_lead: '상담 접수 완료', login: '로그인',
};
