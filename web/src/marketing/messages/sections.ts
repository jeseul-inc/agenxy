import type { Locale } from '../../i18n';
import type { CatalogPath } from './catalog';

export const words = (ko: string, en: string, zh: string) => ({
  ko,
  en,
  'zh-CN': zh,
});
type Text = Record<Locale, string>;
export const platforms = [
  words('웹 · 이용 가능', 'Web · Available', '网页 · 可用'),
  words('데스크톱 앱 · 준비 중', 'Desktop app · Planned', '桌面应用 · 筹备中'),
  words('모바일 앱 · 준비 중', 'Mobile app · Planned', '移动应用 · 筹备中'),
];
export const owner = words('대표 · 최종 결정', 'Owner · Final decision', '负责人 · 最终决定');
export const lead = words('총괄 에이전트 · 업무 배분', 'Lead agent · Delegation', '主管助手 · 分配任务');
export const charts: Partial<Record<CatalogPath, [Text, Text, Text]>> = {
  '/products/office': [
    words(
      '구매 · 견적 수집 완료|재무 · 원가 계산 중|대표 · 검토 대기',
      'Buyer · Quotes ready|Finance · Calculating|Owner · Pending',
      '采购 · 已收集|财务 · 核算中|负责人 · 待审核',
    ),
    words(
      '미팅 전 · 업무 지시|이동 중 · 보완 요청|다음 미팅 전 · 승인',
      'Assign before meeting|Request edits on the go|Approve between visits',
      '会前分配|途中要求修改|会间审批',
    ),
    words(
      '허용된 기기|회사 서버|권한이 있는 과제',
      'Approved device|Company server|Authorized tasks',
      '授权设备|公司服务器|权限内的任务',
    ),
  ],
  '/products/agents': [
    words('구매|재무|마케팅', 'Purchasing|Finance|Marketing', '采购|财务|营销'),
    words(
      '구매 · 견적 비교표|재무 · 예상 마진|마케팅 · 출시 문안',
      'Buying · Quotes|Finance · Margin|Marketing · Launch copy',
      '采购 · 比价表|财务 · 利润率|营销 · 上市文案',
    ),
    words(
      '운임 변경|재무 재계산|대표 재검토',
      'Freight changes|Finance recalculates|Owner reviews',
      '运费变动|财务重算|负责人复核',
    ),
  ],
  '/products/knowledge': [
    words(
      '사내 지식 · 거래 조건|구독 지식 · 품목 기준|검토 결과 · 부족한 증빙',
      'Internal · Terms|Subscription · Rules|Review · Missing evidence',
      '内部 · 交易条件|订阅 · 商品标准|审核 · 缺失凭证',
    ),
    words('품목|속성|증빙', 'Item|Attribute|Evidence', '商品|属性|凭证'),
    words(
      '기준 개정|해당 품목 추출|근거 재확인',
      'Rule updated|Affected items|Recheck evidence',
      '规则更新|筛选商品|复核凭证',
    ),
  ],
  '/products/workflows': [
    words('마진 충족|인증서 누락|발주 보류', 'Margin met|Missing certificate|Hold order', '利润达标|缺少证书|暂缓下单'),
    words('필수 조건|예외 분류|책임자 검토', 'Requirements|Exceptions|Owner review', '必要条件|例外分类|主管审核'),
    words('승인 이력|판단 근거|다음 검토', 'Decision|Evidence|Next review', '审批记录|依据|下次审核'),
  ],
  '/solutions/implementation': [
    words(
      'A사 · 재고 회전율|B사 · 반품 조건',
      'Company A · Turnover|Company B · Returns',
      '甲公司 · 周转率|乙公司 · 退货条件',
    ),
    words(
      '업무 진단|첫 업무 구축|실무자 검증',
      'Discovery|First workflow|Team review',
      '业务诊断|搭建首个流程|员工验证',
    ),
    words(
      'AI 활용 교육|운영 인계|3개월 유지보수',
      'AI training|Handover|3 months of support',
      'AI 培训|交接|维护三个月',
    ),
  ],
  '/solutions/product-sourcing': [
    words('매입가|운송비|총원가', 'Purchase price|Freight|Landed cost', '采购价|运费|总成本'),
    words(
      '견적 통화 통일|수량별 단가|마진 비교',
      'Normalize currency|Unit cost|Compare margins',
      '统一币种|单位成本|比较利润率',
    ),
    words(
      'A · 발주 검토|B · 재협상|C · 증빙 대기',
      'A · Review order|B · Negotiate|C · Await proof',
      'A · 审核订单|B · 议价|C · 等待凭证',
    ),
  ],
  '/solutions/customs': [
    words(
      '송장 · 합성섬유|사양서 · 면|확인 필요 · 혼용률',
      'Invoice · Synthetic|Spec · Cotton|Check composition',
      '发票 · 合成纤维|规格书 · 棉|核实含量',
    ),
    words('품목|속성별 기준|증빙 대조', 'Item|Attribute rules|Match records', '商品|属性规则|核对凭证'),
    words(
      '불일치 항목|원문 첨부|관세사 검토',
      'Conflicts|Original records|Broker review',
      '差异项|附上原件|报关师审核',
    ),
  ],
  '/solutions/financial-reporting': [
    words(
      '매출 1,200|매입 800|잠정 이익 400',
      'Sales 1,200|Purchases 800|Provisional 400',
      '收入 1,200|采购 800|暂计 400',
    ),
    words('거래 번호|운송장|미반영 비용 100', 'Transaction ID|Waybill|Missing cost 100', '交易号|运单|遗漏成本 100'),
    words('손익 보고 · 재무|지급 승인 · 결재권자', 'Report · Finance|Payment · Approver', '报告 · 财务|付款 · 审批人'),
  ],
  '/solutions/sns-marketing': [
    words('출시일 변경|예약 문안 확인|일정 조정', 'Date change|Review drafts|Reschedule', '改期|检查文案|调整排期'),
    words(
      '제품 자료|SNS 짧은 문안|블로그 상세 소개',
      'Product brief|Social post|Blog article',
      '产品资料|社交短文|博客长文',
    ),
    words(
      '콘텐츠 담당 · 문안|예산 담당 · 광고비',
      'Editor · Copy|Budget owner · Spend',
      '编辑 · 文案|预算负责人 · 广告费',
    ),
  ],
  '/pricing': [
    words(
      '정형 표 · 자료 읽기|여러 PDF · 항목 추출|사내 시스템 · 연동 개발',
      'Sheet · Read|PDFs · Extract|Internal app · Integrate',
      '表格 · 读取|PDF · 提取|内部系统 · 对接',
    ),
    words('처리 건수|자료 형식|연결 시스템|승인자', 'Volume|Formats|Systems|Approver', '业务量|格式|系统|审批人'),
    words(
      '초기 · 구축비|선택 · 지식 구독|매월 · AI와 서버 실비',
      'Setup|Optional subscription|AI and hosting usage',
      '搭建费|可选订阅|每月实际用量',
    ),
  ],
};
export const plans = [
  [
    words('도입 상담', 'Consultation', '引入咨询'),
    words('무료', 'Free', '免费'),
    words('현재 프로모션', 'Current promotion', '限时推广'),
    [
      [
        words('업무 진단', 'Discovery', '业务诊断'),
        words('반복 업무와 병목 구간 파악', 'Identify repetitive work and bottlenecks', '梳理重复工作与瓶颈'),
        words('현재 쓰는 자료와 도구 확인', 'Review existing files and tools', '确认已有资料和工具'),
        words('먼저 검증할 업무 한 가지 선정', 'Choose one workflow to test', '选择首个验证流程'),
      ],
      [
        words('무료 시범 검증', 'Free trial project', '免费试点'),
        words('프로토타입 제작 또는 개념 검증(PoC)', 'Prototype or proof of concept (PoC)', '原型制作或概念验证 (PoC)'),
        words(
          '예시 결과와 실제 업무 기준 비교',
          'Compare sample output against your criteria',
          '对照工作标准评估示例结果',
        ),
        words('구축 범위와 예상 비용 상담', 'Discuss scope and estimated cost', '沟通搭建范围与预估费用'),
      ],
    ],
  ],
  [
    words('맞춤 구축', 'Implementation', '定制搭建'),
    words('600만원부터', 'From ₩6,000,000', '600万韩元起'),
    words('3개월 프로젝트 · VAT 별도', '3-month project · VAT extra', '三个月项目 · 不含增值税'),
    [
      [
        words('업무 컨설팅과 조직 설계', 'Workflow and role design', '业务咨询与组织设计'),
        words('업무 단계와 담당자별 인계 조건 정리', 'Map handoffs between roles', '梳理业务步骤和岗位交接条件'),
        words(
          '직무별 AI 에이전트와 보고 체계 설계',
          'Define agent roles and reporting lines',
          '设计 AI 智能体岗位与汇报关系',
        ),
        words(
          '승인·반려 사례로 판단 기준과 예외 정리',
          'Turn past decisions into rules and exceptions',
          '从审批记录提取标准与例外',
        ),
      ],
      [
        words('회사 환경에 맞춘 구축', 'Implementation', '定制实施'),
        words('회사 전용 서버와 AI 오피스 설정', 'Configure your server and AI Office', '配置公司服务器和 AI 办公室'),
        words(
          '직무별 자료 접근 범위와 실행 권한 설정',
          'Set data access and action permissions',
          '设置岗位数据与执行权限',
        ),
        words(
          '첫 워크플로우에 사내 자료와 도구 연결',
          'Connect files and tools to the first workflow',
          '将内部资料和工具接入首个流程',
        ),
        words('사람의 승인이 필요한 단계 설정', 'Configure human approval steps', '设置人工审批环节'),
      ],
      [
        words('검증과 운영 인계', 'Testing and handover', '验证与交接'),
        words('실제 업무 사례로 결과 검증 및 조정', 'Test and refine with real cases', '使用真实业务案例验证并调整'),
        words('실무자 AI 활용 및 운영 교육', 'Hands-on AI and operations training', '员工 AI 应用和运维培训'),
        words('구축 완료 후 3개월 유지보수', '3 months of maintenance after delivery', '交付后维护三个月'),
      ],
    ],
  ],
  [
    words('전문 지식 베이스 구독', 'Industry knowledge base subscription', '行业知识库订阅'),
    words('월 30만 원부터', 'From ₩300,000/mo', '每月30万韩元起'),
    words('분야와 적용 범위에 따라 산정', 'Based on domain and scope', '按领域和范围报价'),
    [
      [
        words('업무에 필요한 전문 지식', 'Domain knowledge', '专业知识'),
        words('구독 분야의 품목별 검토 기준', 'Item-specific review criteria', '订阅领域的商品审核标准'),
        words('검토 항목별 근거와 원문 출처', 'Supporting sources for each check', '各审核项的依据与来源'),
        words(
          '품목과 속성, 필수 증빙을 연결한 온톨로지',
          'An ontology linking items, attributes and evidence',
          '关联商品、属性与凭证的知识本体',
        ),
      ],
      [
        words('에이전트 업무에 연결', 'Workflow integration', '接入智能体流程'),
        words(
          '기존 워크플로우의 검토 단계에 기준 연결',
          'Apply rules at the relevant workflow step',
          '在现有审核环节应用标准',
        ),
        words('사내 자료와 전문 기준 대조', 'Check internal records against industry rules', '对照内部资料与行业标准'),
        words('누락된 증빙과 불일치 항목 표시', 'Flag missing or inconsistent evidence', '标记缺失或矛盾的凭证'),
        words(
          '담당자가 재확인할 항목과 근거 정리',
          'List open questions and supporting evidence',
          '汇总待复核事项及依据',
        ),
      ],
      [
        words('지식 갱신', 'Knowledge updates', '知识更新'),
        words('합의한 주기에 따라 구독 자료 갱신', 'Refresh sources at agreed intervals', '按约定周期更新资料'),
        words(
          '변경된 기준에 해당하는 품목 재검토 지원',
          'Support rechecks when rules change',
          '支持按新标准复核相关商品',
        ),
      ],
    ],
  ],
] as const;
export const extra = words(
  'AI 모델과 서버 사용료는 회사 계정의 사용량에 따라 각 제공사에 직접 지불합니다.',
  'AI and hosting usage is billed directly by each provider to your company account.',
  'AI 和服务器费用由公司按实际用量直接支付给服务商。',
);

export const steps = [
  [
    words('개발 환경', 'Environment', '开发环境'),
    words(
      'Python 3.12 이상과 uv를 준비하세요. 저장소 루트에서 시작합니다. 도움말에 init과 chat이 표시되는지 확인하세요.',
      'Install Python 3.12+ and uv. Start from the checkout root and check that help lists init and chat.',
      '准备 Python 3.12+ 和 uv。从仓库根目录开始，确认帮助中列出 init 和 chat。',
    ),
    'cd python\nuv sync --frozen\nuv run solosquad --help',
  ],
  [
    words('조직 초기화', 'Workspace', '初始化组织'),
    words(
      '새 작업 경로에 조직과 사무실을 만듭니다. 이후 명령의 -s는 같은 경로를 가리킵니다.',
      'Use a new directory for the organization and office. Pass that same directory with -s throughout.',
      '在新目录中创建组织和办公室。后续命令的 -s 指向同一目录。',
    ),
    'uv run solosquad init ~/clients/moa --org moa-living',
  ],
  [
    words('모델 연결과 첫 대화', 'Model connection and first chat', '模型连接与首次对话'),
    words(
      'Claude Code 구독 연결 예시입니다. 설치된 claude CLI에 먼저 로그인하세요. chat에서 총괄 에이전트의 응답을 확인합니다.',
      'This example uses a Claude Code subscription. Sign into the installed claude CLI first. Check for a reply from the lead agent in chat.',
      '此例使用 Claude Code 订阅。先登录已安装的 claude CLI，再通过 chat 确认主管助手回复。',
    ),
    'uv run solosquad connections add claude-max --kind subscription --harness claude-code --models sonnet,haiku -s ~/clients/moa\nuv run solosquad chat -s ~/clients/moa',
  ],
  [
    words('실행 상태 관찰', 'Observe execution', '观察运行状态'),
    words(
      '별도 터미널에서 같은 python 디렉터리로 이동해 에이전트 활동을 확인하세요.',
      'Open a second terminal in the same python directory to watch agent activity.',
      '在另一终端进入同一 python 目录，观察助手活动。',
    ),
    'uv run solosquad agents watch -s ~/clients/moa',
  ],
  [
    words('변경 사항 검증', 'Test changes', '验证改动'),
    words(
      'python 디렉터리에서 정적 검사와 테스트를 실행합니다.',
      'Run static checks and tests from the python directory.',
      '在 python 目录运行静态检查与测试。',
    ),
    'uv run ruff check .\nuv run mypy\nuv run pytest -q',
  ],
] as const;

export const titles = [
  words('시작하기', 'Getting started', '开始使用'),
  words('작동 방식', 'How it works', '工作原理'),
  words('기본 개념', 'Concepts', '基本概念'),
  words('설치', 'Installation', '安装'),
  words('모델 연결', 'Connections', '连接模型'),
  words('업무 지시와 승인', 'Tasks and approvals', '任务与审批'),
  words('서버 운영', 'Operations', '服务器运维'),
  words('용어집', 'Glossary', '术语表'),
  words('문제 해결', 'Troubleshooting', '故障排查'),
];

export const interactions = {
  role: words('직무를 선택해 담당 업무를 확인하세요.', 'Select a role to explore its work.', '选择岗位查看职责。'),
  assignments: [
    words(
      '공급처별 견적과 납기를 모아 재무 담당에게 넘깁니다.',
      'Collect quotes and delivery dates for Finance.',
      '向财务提交供应商报价与交期。',
    ),
    words(
      '운송비를 포함한 원가와 예상 마진을 계산해 대표에게 보고합니다.',
      'Include freight in costs and report the expected margin to the owner.',
      '计入运费，向负责人汇报预计利润率。',
    ),
    words(
      '승인된 상품 정보를 바탕으로 채널별 출시 문안을 준비합니다.',
      'Prepare channel-specific launch copy from the approved product details.',
      '根据已批准的商品信息撰写各渠道的发布文案。',
    ),
  ],
  threshold: words('목표 마진 조정', 'Adjust target margin', '调整目标利润率'),
  include: words('운송비 반영', 'Include freight', '计入运费'),
  before: words('잠정 이익', 'Provisional profit', '暂计利润'),
  days: [
    words(
      '제품 사양과 출시일을 확인하고 SNS 초안을 준비합니다.',
      'Check product details and launch date, then draft the post.',
      '核对产品规格和上市日，撰写初稿。',
    ),
    words(
      '편집자가 표현과 이미지 사용 범위를 확인합니다.',
      'The editor checks wording and image usage rights.',
      '编辑审核文案和图片使用范围。',
    ),
    words(
      '대표가 광고 예산을 검토합니다. 실제 게시에는 별도 승인이 필요합니다.',
      'The owner reviews ad spend. Publishing requires separate approval.',
      '负责人审核广告预算。正式发布需要单独审批。',
    ),
  ],
};
