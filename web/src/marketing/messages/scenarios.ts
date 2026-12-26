import type { Locale } from '../../i18n';
import type { CatalogPath } from './catalog';

const words = (ko: string, en: string, zh: string) => ({ ko, en, 'zh-CN': zh });
type Text = Record<Locale, string>;
type Scenario = {
  heading: Text;
  rows: [Text, Text, Text];
  question: Text;
  answer: Text;
  next: CatalogPath | '/docs/getting-started';
};
export const subscription = words('전문 지식 베이스 구독', 'Subscribe to domain knowledge', '订阅行业知识库');
export const groups = [
  words('도입 방식', 'Adoption options', '引入方式'),
  words('업무별 워크플로우', 'Business workflows', '业务流程'),
];
export const scenarios: Record<CatalogPath, Scenario> = {
  '/products/office': {
    heading: words(
      '예시 업무 · 다음 달에 발주할 상품 고르기',
      'Example · Choosing next month’s order',
      '示例 · 挑选下月订购的商品',
    ),
    rows: [
      words(
        '지시 | 소싱 담당에게 견적 세 건과 목표 마진을 전달합니다.',
        'Assign | Give the sourcing agent three quotes and a target margin.',
        '分配 | 将三份报价和目标利润率交给采购助手。',
      ),
      words(
        '검토 | 비교 보고서에서 예상 마진과 인증 자료가 빠진 후보를 확인합니다.',
        'Review | Check projected margins and missing certificates in the comparison report.',
        '核对 | 在对比报告中查看预估利润率和缺少的认证文件。',
      ),
      words(
        '승인 | 발주 후보를 결정하고 보류한 상품은 추가 조사를 요청합니다.',
        'Decide | Approve a candidate and request more research on the others.',
        '审批 | 确定订购候选商品，其余商品退回补充调查。',
      ),
    ],
    question: words('승인하면 바로 주문되나요?', 'Does approval place an order?', '审批后会直接下单吗？'),
    answer: words(
      '예시에서는 발주 대상을 정합니다. 실제 주문 시스템 연결과 실행 권한은 구축할 때 별도로 정합니다.',
      'This example selects a supplier. Ordering integrations and permissions are agreed during setup.',
      '示例仅确定订购对象。下单系统的连接和执行权限在搭建时另行约定。',
    ),
    next: '/solutions/implementation',
  },
  '/products/agents': {
    heading: words(
      '예시 · 견적 세 건이 보고서가 되기까지',
      'Example · From three quotes to one report',
      '示例 · 从三份报价到一份报告',
    ),
    rows: [
      words(
        '조사 | 공급처별 견적과 납기 근거를 모읍니다.',
        'Research | Collect quotes and delivery dates by supplier.',
        '调查 | 汇总各供应商的报价和交期。',
      ),
      words(
        '분석 | 전달받은 단가에 운송비를 더해 비교합니다.',
        'Analysis | Compare unit costs including freight.',
        '分析 | 加上运费后对比单价。',
      ),
      words(
        '보고 | 추천 이유와 미확인 비용을 구분해 보고합니다.',
        'Report | Separate reasons for the recommendation from unconfirmed costs.',
        '报告 | 分列推荐理由和待确认费用。',
      ),
    ],
    question: words('누가 원가 자료를 볼 수 있나요?', 'Who can see cost data?', '谁可以查看成本资料？'),
    answer: words(
      '구축 단계에서 역할별로 필요한 자료와 접근 범위를 회사와 함께 정합니다.',
      'Your company defines which sources each role can use during setup.',
      '搭建时与企业共同确定各角色可访问的数据范围。',
    ),
    next: '/products/workflows',
  },

  '/products/knowledge': {
    heading: {
      ko: '통관 지식이 한 건의 검토에 쓰이는 과정',
      en: 'How a customs check uses subscribed knowledge',
      'zh-CN': '通关知识如何参与一次审核',
    },
    rows: [
      {
        ko: '품목 | 수입할 셔츠의 재질과 용도를 정리합니다.',
        en: 'Product | Record the shirt’s material and use.',
        'zh-CN': '商品 | 记录进口衬衫的材质和用途。',
      },
      {
        ko: '지식 | 해당 품목과 연결된 확인 항목에서 혼용률을 찾습니다.',
        en: 'Knowledge | Find the fiber composition check associated with this product.',
        'zh-CN': '知识 | 找到该品类对应的纤维含量核查项。',
      },
      {
        ko: '업무 | 사양서에 비율이 없다면 공급처에 보낼 질문을 만듭니다.',
        en: 'Action | Ask the supplier for percentages missing from the specification.',
        'zh-CN': '行动 | 规格书未列明比例时，整理需供应商答复的问题。',
      },
    ],
    question: {
      ko: '구독하면 사내 시스템까지 연결되나요?',
      en: 'Does a subscription include internal integration?',
      'zh-CN': '订阅包括内部系统对接吗？',
    },
    answer: {
      ko: '구독은 합의한 분야의 지식과 갱신 범위를 다룹니다. 사내 자료 연결과 승인 절차 설계는 별도 구축 범위입니다. 대상 품목과 이용 조건은 상담에서 확인하세요.',
      en: 'Subscriptions cover agreed sources and updates. Internal connections and approvals are scoped separately. Confirm product coverage and terms with us.',
      'zh-CN': '订阅涵盖约定的知识和更新范围。内部数据对接与审批设计另行商定，请咨询适用品类与使用条件。',
    },
    next: '/solutions/customs',
  },
  '/products/workflows': {
    heading: words('예시 · 발주 전 검토 규칙', 'Example · Pre-order checks', '示例 · 下单前的审核规则'),
    rows: [
      words(
        '자료 누락 | 인증서를 받을 때까지 검토를 보류합니다.',
        'Missing proof | Hold the review until the certificate arrives.',
        '文件缺失 | 收到证书后再审核。',
      ),
      words(
        '마진 미달 | 구매 담당자에게 단가 재협상을 요청합니다.',
        'Low margin | Ask purchasing to renegotiate the price.',
        '利润不足 | 请采购人员重新议价。',
      ),
      words(
        '조건 충족 | 비교 근거와 함께 대표에게 승인을 요청합니다.',
        'Eligible | Submit the comparison to the owner for approval.',
        '符合条件 | 将对比依据提交给负责人审批。',
      ),
    ],
    question: words('예외를 허용할 수 있나요?', 'How are exceptions handled?', '如何处理例外情况？'),
    answer: words(
      '예외를 허용할 조건과 결정권자를 정하고 실제 사례로 규칙을 점검합니다.',
      'Define who can authorize exceptions and test the criteria against past cases.',
      '指定例外条件和审批人，并用历史案例验证规则。',
    ),
    next: '/solutions/product-sourcing',
  },
  '/solutions/implementation': {
    heading: words('첫 업무를 연결하는 세 단계', 'Three steps to launch a workflow', '首个业务流程的搭建步骤'),
    rows: [
      words(
        '업무 진단 | 최근 승인한 견적과 반려한 견적을 비교해 판단 이유를 기록합니다.',
        'Discovery | Compare an accepted quote with a rejected one and capture the reasons.',
        '梳理 | 比较最近通过和退回的报价，记录判断理由。',
      ),
      words(
        '규칙 합의 | 필요한 자료, 예외 조건, 승인자를 정한 뒤 고객이 연결 범위를 확인합니다.',
        'Design | Agree on sources, exceptions and approvers before connecting systems.',
        '确认 | 明确资料、例外条件和审批人，由客户确认对接范围。',
      ),
      words(
        '시험 운영과 인계 | 과거 결과와 대조해 규칙을 보정하고 담당자와 운영 절차를 점검합니다.',
        'Handover | Check results against past decisions, adjust rules and rehearse operations with staff.',
        '试运行与交接 | 对照历史结果调整规则，与负责人演练操作流程。',
      ),
    ],
    question: words('상담 전에 어떤 자료가 필요한가요?', 'What should I prepare for a call?', '咨询前需要准备什么？'),
    answer: words(
      '자주 막히는 업무 한 가지와 승인·반려 이유를 정리해 주세요. 첫 상담은 민감한 원본 자료 없이도 가능합니다.',
      'Bring one recurring bottleneck and explain how you approve or reject work. Sensitive files can stay with you.',
      '说明一项经常卡住的工作和审批理由即可，初次咨询无需提供敏感原件。',
    ),
    next: '/pricing',
  },
  '/solutions/product-sourcing': {
    heading: words(
      '가상 사례 · 목표 마진 25%와 인증서 확인',
      'Example · 25% target margin and certificate check',
      '模拟案例 · 目标利润率 25% 和证书核验',
    ),
    rows: [
      words(
        '상품 A · 29% | 인증서가 있습니다. 대표에게 발주 승인을 요청합니다.',
        'Item A · 29% | Certificate on file. Request the owner’s approval.',
        '商品 A · 29% | 证书齐全，提交负责人审批。',
      ),
      words(
        '상품 B · 21% | 목표보다 4%p 낮습니다. 구매 담당자가 단가를 재협상합니다.',
        'Item B · 21% | Four points below target. Purchasing renegotiates the quote.',
        '商品 B · 21% | 低于目标四个百分点，采购人员重新议价。',
      ),
      words(
        '상품 C · 32% | 인증서가 빠졌습니다. 공급처에 자료를 요청하고 검토를 보류합니다.',
        'Item C · 32% | Missing certificate. Hold for documentation from the supplier.',
        '商品 C · 32% | 缺少证书，向供应商索取资料并暂缓审核。',
      ),
    ],
    question: words(
      '우리 회사의 마진 계산식을 쓸 수 있나요?',
      'Can we use our own margin formula?',
      '能使用本公司的利润率公式吗？',
    ),
    answer: words(
      '운송비와 환율을 반영하는 방법, 견적 자료를 불러올 수 있는 범위를 구축 상담에서 확인합니다.',
      'During scoping we review freight, exchange rates and access to your quote sources.',
      '咨询时确认运费、汇率的计算方法和报价数据的对接范围。',
    ),
    next: '/products/office',
  },
  '/solutions/customs': {
    heading: words('가상 사례 · 수입 서류 대조', 'Example · Import document review', '模拟案例 · 进口单据核对'),
    rows: [
      words(
        '입력 | 송장과 상품 사양서를 준비합니다.',
        'Input | Gather the invoice and product specification.',
        '输入 | 准备发票和产品规格书。',
      ),
      words(
        '불일치 | 두 문서에 적힌 재질이 다른 부분을 표시합니다.',
        'Mismatch | Flag conflicting material descriptions.',
        '差异 | 标记两份文件中不一致的材质描述。',
      ),
      words(
        '확인 | 담당자가 공급처에 확인한 뒤 관세사에게 전달합니다.',
        'Review | Confirm with the supplier and refer to a customs broker.',
        '复核 | 向供应商确认后交给报关专业人员。',
      ),
    ],
    question: words('품목 분류도 확정하나요?', 'Is tariff classification final?', '能直接确定商品归类吗？'),
    answer: words(
      '사전 검토 결과는 확인할 항목과 근거입니다. 최종 분류와 신고는 담당 전문가가 검토합니다.',
      'The output lists questions and evidence. A qualified professional reviews classification and filing.',
      '预审提供问题清单和依据，最终归类和申报由专业人员审核。',
    ),
    next: '/products/knowledge',
  },
  '/solutions/financial-reporting': {
    heading: words('가상 사례 · 월말 손익 검토', 'Example · Month-end review', '模拟案例 · 月末损益核对'),
    rows: [
      words(
        '집계 | 이번 달 매출과 비용을 항목별로 모읍니다.',
        'Summarize | Group monthly revenue and costs by category.',
        '汇总 | 按类别整理本月收入和成本。',
      ),
      words(
        '대조 | 운송비가 빠진 거래를 찾아 증빙을 요청합니다.',
        'Reconcile | Request receipts for missing freight costs.',
        '核对 | 找出缺少运费的交易并索取凭证。',
      ),
      words(
        '검토 | 담당자가 보완한 손익표와 지급 요청을 따로 확인합니다.',
        'Review | Check the updated statement separately from payment requests.',
        '审核 | 分别检查更新后的损益表和付款申请。',
      ),
    ],
    question: words('데모에서 실제 이체가 되나요?', 'Does the demo move money?', '演示中会实际转账吗？'),
    answer: words(
      '데모는 예시 자료로 검토 과정을 보여줍니다. 실제 회계 시스템 연동 범위는 상담에서 확인합니다.',
      'The demo uses sample records only. Accounting integrations are scoped separately.',
      '演示仅使用示例数据，财务系统对接范围另行确认。',
    ),
    next: '/products/office',
  },
  '/solutions/sns-marketing': {
    heading: words('가상 사례 · 신상품 출시 주간', 'Example · Product launch week', '模拟案例 · 新品上市周'),
    rows: [
      words(
        '월요일 | 상품 소개 자료로 채널별 게시물 초안을 만듭니다.',
        'Monday | Draft channel-specific posts from the product brief.',
        '周一 | 根据产品介绍起草各渠道的文案。',
      ),
      words(
        '수요일 | 담당자가 가격과 표현을 수정하고 게시를 승인합니다.',
        'Wednesday | The editor verifies pricing and copy before approving publication.',
        '周三 | 编辑核对价格、修改文案并批准发布。',
      ),
      words(
        '금요일 | 유료 홍보는 예산과 기간을 정해 대표에게 별도로 요청합니다.',
        'Friday | Submit the promotion budget and duration for separate approval.',
        '周五 | 单独提交推广预算和周期供负责人审批。',
      ),
    ],
    question: words('모든 채널에 자동으로 게시되나요?', 'Can every channel publish automatically?', '所有渠道都能自动发布吗？'),
    answer: words(
      '채널별 계정 권한과 연동 가능 여부를 확인합니다. 연결 전에는 초안을 담당자에게 전달하는 방식으로 설계할 수 있습니다.',
      'We check each channel’s permissions. Until connected, drafts can go to an editor for manual posting.',
      '需逐一确认渠道权限和接口。对接前可将草稿交给编辑手动发布。',
    ),
    next: '/products/office',
  },
  '/pricing': {
    heading: words('견적서를 받으면 확인할 항목', 'Three costs to check in your quote', '报价中的三项费用'),
    rows: [
      words(
        '무료 PoC | 어떤 자료로 어디까지 검증할지 합의합니다.',
        'Consultation · Free | Identify the first workflow and systems.',
        '咨询 · 免费 | 确定首个流程和对接系统。',
      ),
      words(
        '구축 · 600만원부터 | 추가 연동 비용과 3개월 유지보수 시작일을 확인합니다.',
        'Three-month setup · From KRW 6,000,000 | VAT excluded. Scope and integrations determine the quote.',
        '三个月搭建 · 600万韩元起 | 不含增值税，按业务和对接范围报价。',
      ),
      words(
        '운영 예산 | 전문 지식 베이스 구독료와 사용량에 따라 달라지는 AI·서버 비용을 나눠 봅니다.',
        'AI and hosting · Separate | Pay providers directly for usage on your account.',
        'AI 和服务器 · 另计 | 按客户账号用量直接向服务商付费。',
      ),
    ],
    question: words('월 600만원인가요?', 'Is KRW 6,000,000 a monthly fee?', '每月都要支付600万韩元吗？'),
    answer: words(
      '600만원은 3개월 구축 프로젝트 전체의 시작 금액이며 VAT는 별도입니다. 전문 지식 베이스 구독은 월 30만 원부터 선택할 수 있습니다. AI와 서버 사용료는 별도입니다.',
      'It is the starting price for the entire three-month project. VAT, AI and hosting are extra. Optional knowledge base subscriptions start at ₩300,000 per month.',
      '这是三个月搭建项目的总起价，增值税、AI 和服务器费用另计。可选的行业知识库订阅每月30万韩元起。',
    ),
    next: '/solutions/implementation',
  },
  '/manual': {
    heading: words('첫 과제 검토하기', 'Review your first task', '审核首个任务'),
    rows: [
      words(
        '사무실 | 데모 계정으로 들어가 업무를 맡은 에이전트를 찾습니다.',
        'Office | Sign in to the demo and locate the assigned agent.',
        '办公室 | 登录演示账号，找到负责该任务的助手。',
      ),
      words(
        '과제 | 검토할 항목을 열고 요청 내용과 결과를 비교합니다.',
        'Tasks | Open a pending item and compare the result with the request.',
        '任务 | 打开待审核项目，对照要求检查结果。',
      ),
      words(
        '보고서 | 근거 자료를 확인한 뒤 승인 여부를 결정합니다.',
        'Report | Check the supporting evidence before deciding.',
        '报告 | 核对依据后决定是否批准。',
      ),
    ],
    question: words('데모에서 변경한 내용은 남나요?', 'Are demo changes saved?', '演示中的修改会保留吗？'),
    answer: words(
      '새로고침하면 예시 데이터가 초기화됩니다. 실제 고객 자료는 입력하지 마세요.',
      'Refreshing resets the sample data. Keep real customer information out of the demo.',
      '刷新后示例数据会重置，请勿输入真实客户资料。',
    ),
    next: '/docs/getting-started',
  },
  '/open-source': {
    heading: words('직접 운영하기 전에', 'Before you self-host', '自行部署前'),
    rows: [
      words(
        '버전 | 기존 Discord 환경은 npm v1.4.3 설치 기록을 확인하세요.',
        'Version | Check npm v1.4.3 for legacy Discord installations.',
        '版本 | 旧版 Discord 环境请查看 npm v1.4.3。',
      ),
      words(
        '설치 | v2는 저장소에서 사용할 버전의 Python 설치 절차를 확인하세요.',
        'Setup | Follow the Python instructions for your chosen v2 release.',
        '安装 | 按仓库中对应 v2 版本的 Python 说明安装。',
      ),
      words(
        '운영 | 서버 관리와 접근 권한을 맡을 담당자를 정하세요.',
        'Operations | Assign responsibility for hosting and access control.',
        '运维 | 指定服务器和权限管理负责人。',
      ),
    ],
    question: words('구축 지원은 어디서 확인하나요?', 'Where can I find setup support?', '在哪里了解搭建支持？'),
    answer: words(
      '맞춤 구축 페이지에서 업무 분석부터 시험 운영까지의 지원 범위를 확인할 수 있습니다.',
      'See implementation for help with workflow discovery and trial runs.',
      '请查看搭建服务页面，了解业务梳理到试运行的支持范围。',
    ),
    next: '/solutions/implementation',
  },
};
