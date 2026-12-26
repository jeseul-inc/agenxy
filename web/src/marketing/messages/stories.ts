import type { Locale } from '../../i18n';
import type { CatalogPath } from './catalog';

type Story = [audience: string, problem: string, approach: string, value: string, check: string];
export const labels = {
  ko: ['이런 팀을 위해', '도입 후 확인할 것', '다음 단계'],
  en: ['Who it’s for', 'What to check', 'Next step'],
  'zh-CN': ['适用团队', '如何验证', '下一步'],
};
export const stories: Record<CatalogPath, Record<Locale, Story>> = {
  '/products/office': {
    ko: [
      'AI를 처음 업무에 쓰는 소상공인과 외근이 잦은 대표',
      '사무실 모니터에 AI 오피스를 열어 두세요. 구매 담당이 견적을 모으는지, 재무 담당이 원가를 계산하는지, 어디서 내 답을 기다리는지 보입니다. AI에 어떤 질문을 해야 할지 몰라도 담당자와 과제를 따라가면 됩니다.',
      '영업 미팅 사이에 새 견적이 도착하면 브라우저로 회사 서버에 접속하세요. 과제에서 운송비가 빠진 원가표를 확인하고 재계산을 요청하세요. 수정된 보고서가 올라오면 다음 단계로 넘길지 직접 결정합니다.',
      '회사 서버에서 운영하므로 누가 어디에서 접속할지, 업무 자료를 어디에 보관할지 회사가 정할 수 있습니다.',
      '외근 시 허용할 접속 경로, 계정 회수 절차, 외부 AI 모델에 전송할 자료와 로그 보관 범위를 정하세요.',
    ],
    en: [
      'Small business owners new to AI and sales leads on the road',
      'Keep the office open on a monitor. See who is collecting quotes, who is calculating costs and where someone needs your input. Follow the task without having to write a prompt.',
      'Between sales meetings, open the office from an approved browser connection. If freight is missing, request a new calculation. Review the revised report before letting the order proceed.',
      'Hosting on your own server lets you choose who connects, from where and where files are stored.',
      'Define remote access, account removal, external model data and log retention.',
    ],
    'zh-CN': [
      '初次使用 AI 的小商户和经常外出的负责人',
      '在办公室屏幕上查看谁在收集报价、谁在核算成本、哪一步等待审批。即使不熟悉提示词，也能跟着负责人和任务了解进展。',
      '拜访客户的间隙，通过获准的网络打开浏览器。检查成本表，发现漏算运费就要求重新核算。查看更新后的报告，再决定是否继续。',
      '公司自行托管服务器，管理访问人员、网络范围和资料存放位置。',
      '确定外出访问方式、账号回收、外部模型接收的数据和日志保留范围。',
    ],
  },

  '/products/agents': {
    ko: [
      '한 사람이 여러 직무를 겸하는 작은 회사',
      '신상품을 들여오는 날에는 공급처에 납기를 묻고 마진을 계산하면서 출시 문구도 써야 합니다. 이 일을 한꺼번에 맡기면 아직 협의 중인 가격이 홍보 초안에 들어가기 쉽습니다.',
      '구매 담당 AI는 공급처와 납기를 조사해 견적 원문을 넘깁니다. 재무 담당 AI는 환율과 운임을 적용해 판매 가능한 가격대를 계산합니다. 마케팅 담당 AI는 확정된 상품 정보만 받아 채널별 문안을 준비합니다.',
      '직무마다 열람할 자료, 완성해야 할 결과물, 다음 담당자에게 넘길 조건을 정합니다. 운임이 바뀌면 재무 담당에게 다시 계산을 맡기고 가격이 확정될 때까지 게시를 보류할 수 있습니다.',
      '필요한 첫 직무 하나와 그 직원에게 매주 받고 싶은 결과물부터 정해 보세요.',
    ],
    en: [
      'Small companies where people cover several roles',
      'A product launch needs delivery dates, margin calculations and campaign copy. Tentative prices can slip into drafts when those responsibilities overlap.',
      'The buyer hands over quotes and lead times. Finance applies freight and exchange rates. Marketing drafts channel copy from confirmed product details.',
      'Define source access, output and handoff criteria for each job. A freight change can go back to finance while publication waits for an approved price.',
      'Choose the first role and the deliverable you want each week.',
    ],
    'zh-CN': [
      '一人身兼多职的小企业',
      '新品上市要核对交期、核算利润、撰写文案。职责混在一起，尚未谈妥的价格容易出现在草稿中。',
      '采购专员提供报价原件和交期，财务专员结合汇率与运费核算售价，营销专员只用已确认的信息起草各渠道文案。',
      '为每个岗位明确资料权限、交付物和交接条件。运费变化时交给财务重新核算，售价确定前暂停发布。',
      '先选择一个岗位，明确每周需要收到的成果。',
    ],
  },

  '/products/knowledge': {
    ko: [
      '규정과 증빙을 대조하는 무역·유통팀',
      '수입할 때마다 같은 지침을 열어도 상품마다 살펴볼 항목이 다릅니다. 셔츠라면 어떤 섬유가 얼마나 섞였는지, 그 근거가 어느 문서에 있는지를 먼저 찾아야 합니다.',
      '온톨로지는 품목과 속성, 확인할 기준과 증빙을 서로 연결한 지식 구조입니다. 구독 범위 안에서 AI가 품목에 맞는 기준을 찾고, 구축한 검토 절차에 따라 사양서의 해당 항목을 대조하도록 설계합니다.',
      '업무 절차는 그대로 두고 필요한 지식을 갱신할 수 있습니다. 기준이 바뀌면 영향을 받는 품목과 기존 검토 사례부터 다시 확인합니다.',
      '구독 전에 출처, 갱신 주기, 지원 품목, 연결 가능한 업무 단계를 확인하세요.',
    ],
    en: [
      'Teams matching trade documents to changing requirements',
      'The same reference leads to different questions by product. For shirts, reviewers need fiber percentages and the document that supports them.',
      'An ontology connects products, attributes, checks and evidence. The agent can use those relationships to select a check and compare it with the right field in your existing workflow.',
      'Refresh the knowledge behind a workflow. When a rule changes, revisit affected products and earlier reviews.',
      'Agree on sources, update cadence, product coverage and integration points.',
    ],
    'zh-CN': [
      '需要核对贸易文件与规则的团队',
      '不同商品对应不同核查项。例如衬衫需要确认纤维含量及其证明文件。',
      '知识本体将商品、属性、核查标准和凭证关联起来。AI 按品类找到相关标准，在已搭建的流程中对照规格书字段。',
      '保留现有流程并更新相关知识。规则变化后可以优先复核受影响的商品和旧案例。',
      '订阅前确认来源、更新频率、支持品类和对接环节。',
    ],
  },
  '/products/workflows': {
    ko: [
      '반복되는 승인 요청과 예외 판단을 함께 관리하는 팀장',
      '“마진이 좋으면 진행해 주세요”라는 지시만으로는 인증서가 없는 고마진 상품을 어떻게 처리할지 알기 어렵습니다. 신규 담당자는 언제 멈추고 누구에게 물어야 할지 매번 확인합니다.',
      '최근 반려한 발주서를 꺼내 필수 자료, 숫자로 비교할 조건, 사람만 결정할 예외로 나눕니다. 인증서가 없으면 먼저 자료를 요청하고, 마진이 낮으면 재협상으로 돌립니다. 예외를 허용할 수 있는 담당자도 지정합니다.',
      '같은 조건의 요청을 일관되게 검토하고, 대표가 판단할 사안에는 보류 이유와 선택지를 함께 전달할 수 있습니다. 기준이 바뀌면 이전 사례를 다시 대조합니다.',
      '같은 사유로 되돌아오는 요청 수와 예외 건이 결정되기까지 걸린 시간을 살펴보세요.',
    ],
    en: [
      'Managers handling routine approvals and exceptions',
      '“Proceed if the margin is good” leaves a new buyer unsure what to do with a profitable item missing a certificate.',
      'Split a rejected order into required evidence, numeric thresholds and exceptions reserved for people. Request missing documents first, route low margins to negotiation and name the exception owner.',
      'Review similar cases consistently and send the owner a reason and options. Recheck past cases when policy changes.',
      'Track repeat rejections for the same reason and time to resolve exceptions.',
    ],
    'zh-CN': [
      '同时管理常规审批与例外情况的主管',
      '仅说“利润好就继续”，新人很难判断缺少证书的高利润商品该如何处理。',
      '从最近退回的订单中整理必备材料、数值门槛和人工例外。缺证先补件，利润不足则议价，并指定例外审批人。',
      '同类业务按统一条件审核，负责人能看到暂缓原因和选项。标准变化时可重新对照旧案例。',
      '统计同一原因反复退回的次数和处理例外所需的时间。',
    ],
  },
  '/solutions/implementation': {
    ko: [
      '대표의 경험에 의존하는 업무를 팀에 맡기고 싶은 소규모 기업',
      '같은 셔츠를 수입해도 한 회사는 재고 회전율을, 다른 회사는 반품 조건을 먼저 봅니다. 구독한 품목 지식으로 확인할 자료를 찾을 수 있어도 어느 거래처의 견적을 읽고 어떤 예외를 누구에게 올릴지는 회사마다 다릅니다.',
      '첫 상담에서 반복 빈도가 높고 판단 근거를 확인할 수 있는 업무 하나를 고릅니다. 최근 승인·반려 사례를 담당자와 나란히 놓고, 꼭 필요한 자료와 예외 처리 방식을 정합니다. 연결할 시스템과 읽기·실행 권한을 합의한 뒤 과거 업무로 시험합니다.',
      '인계 때는 담당자가 새로운 사례를 직접 처리해 봅니다. 어떤 조건에서 작업을 멈추고 누구에게 넘길지 설명할 수 있어야 합니다. 다른 부서로 넓히기 전에 첫 업무에서 바꿀 규칙을 찾을 수 있습니다.',
      '동일한 사례에서 담당자와 AI의 판단이 달랐던 이유와 구축 담당자의 도움 없이 끝낸 업무 비율을 확인하세요.',
    ],
    en: [
      'Small companies moving owner-dependent decisions into the team',
      'One importer prioritizes stock turnover, another weighs returns. Subscribed knowledge identifies checks. Your systems, exceptions and approval chain determine how the team acts on them.',
      'Choose one frequent task with traceable decisions. Compare accepted and rejected cases with staff, agree on exceptions, decide which systems can be read or changed, then replay past work.',
      'At handover, staff try a fresh case and explain when to stop and who decides. Refine the first process before extending it to another department.',
      'Review disagreements with staff decisions and the share of cases completed without the implementation team.',
    ],
    'zh-CN': [
      '希望把依赖老板经验的工作交给团队的小微企业',
      '同一件衬衫，有的企业重视库存周转，有的优先考虑退货条件。订阅知识提供审核依据，读取哪些系统、哪些例外交给谁则需要按企业搭建。',
      '初次咨询选一项高频且判断有据可查的业务。与员工对照通过和退回的案例，约定例外、系统连接和读写权限，再用历史业务试运行。',
      '交接时请员工独立处理新案例，说明何时暂停、交给谁决定。先完善第一项流程再推广到其他部门。',
      '分析与人工判断不同的原因，统计无需搭建团队帮助即可完成的业务比例。',
    ],
  },
  '/solutions/product-sourcing': {
    ko: [
      '여러 공급처의 견적을 비교해 발주하는 무역·유통사',
      '세 공급처가 같은 상품에 서로 다른 조건을 제시했습니다. 한 곳은 운송비가 별도이고, 다른 곳은 최소 주문 수량이 큽니다. 단가만 보고 고르면 실제 마진이 예상보다 낮아질 수 있습니다.',
      '판매가와 견적 기준일을 맞추고 운송비를 포함한 개당 원가를 계산합니다. 팀에서 합의한 마진 기준을 적용하되 필수 인증 자료는 별도로 확인합니다. 자료가 비어 있는 후보에는 확인할 항목과 담당자를 남깁니다.',
      '대표는 발주 가능한 후보부터 보고, 구매 담당자는 가격을 다시 협의할 곳과 서류를 요청할 곳을 구분할 수 있습니다. 마진이 가장 높은 후보를 보류한 이유도 보고서에서 설명할 수 있습니다.',
      '견적 접수부터 발주 검토까지 걸린 시간과 발주 직전 추가 비용을 발견한 건수를 비교하세요.',
    ],
    en: [
      'Importers and distributors comparing multiple suppliers',
      'Three suppliers quote the same item. One excludes shipping and another requires a large minimum order. A low unit price can hide a lower margin.',
      'Align selling prices and quote dates. Calculate landed unit costs, apply the target margin and check required certificates separately. Assign follow-up for every gap.',
      'Owners see order-ready candidates first. Buyers know whom to negotiate with and whom to ask for evidence, including why the highest-margin offer is on hold.',
      'Compare quote-to-review time and late discoveries of extra costs.',
    ],
    'zh-CN': [
      '需要比较多家供应商报价的贸易和分销企业',
      '同款商品有三份报价，一家不含运费，另一家要求较大的起订量。仅看单价容易高估实际利润。',
      '统一售价和报价日期，计算含运费的单位成本，按目标利润率筛选并单独核对必要证书。为每项缺失资料指定跟进人。',
      '负责人优先审核可订购的商品，采购人员分别跟进议价和补件。即使利润最高的商品被暂缓，也有据可查。',
      '比较从收到报价到审核的时间，以及下单前才发现额外费用的次数。',
    ],
  },
  '/solutions/customs': {
    ko: [
      '선적 전에 송장과 사양서를 준비하는 수입 실무팀',
      '송장에는 합성섬유라고 적혀 있고 사양서에는 면 혼방이라고 적혀 있습니다. 서류가 다 모였다는 이유로 그대로 넘기면 어떤 자료를 근거로 작성했는지 다시 확인해야 합니다.',
      '통관 온톨로지에서 품목과 연결된 재질·용도·필요 증빙을 찾습니다. 이 관계를 회사의 사전 검토 절차에 연결해 송장과 사양서의 같은 속성을 대조합니다. 서로 다른 값은 원문 위치와 함께 남깁니다. 공급처가 답할 질문과 관세사에게 검토를 요청할 사항을 구분해 전달합니다.',
      '선적 전에 보완할 자료가 분명해지고, 전문가에게 검토를 의뢰할 때 어떤 부분이 불확실한지 구체적으로 설명할 수 있습니다. 실제 적용 범위는 품목과 문서 형식에 따라 정합니다.',
      '서류 전달 후 추가로 요청받은 자료 수와 같은 항목을 다시 확인한 횟수를 기록하세요.',
    ],
    en: [
      'Import teams preparing invoices and product sheets before shipment',
      'An invoice lists synthetic fiber while the specification says cotton blend. Both documents are present, yet the description still needs clarification.',
      'Use the customs ontology to match materials, uses and evidence to each product. Feed these checks into the document review. Compare values with source references, then separate supplier questions from items for a customs broker.',
      'Identify gaps before shipment and explain uncertainties to the specialist. Coverage depends on product type and document format.',
      'Count follow-up document requests and repeated checks after handoff.',
    ],
    'zh-CN': [
      '装运前准备发票和规格书的进口团队',
      '发票写的是合成纤维，规格书却写着混纺棉。文件虽然齐全，材质仍需确认。',
      '通过通关知识本体关联品类、材质、用途及所需凭证，并接入企业的单据审核流程，逐项对照并标记原文位置。区分需供应商答复的问题和需报关专业人员审核的事项。',
      '装运前明确要补的资料，向专业人员说明不确定之处。适用范围取决于品类和文件格式。',
      '记录交接后的补件数和重复核查次数。',
    ],
  },
  '/solutions/financial-reporting': {
    ko: [
      '매달 손익을 직접 검토하는 대표와 경영지원 담당자',
      '매출은 늘었는데 이번 달 이익이 갑자기 커졌습니다. 성과가 좋아진 건지, 아직 청구되지 않은 운송비가 빠진 건지 합계만 보고는 구분하기 어렵습니다.',
      '월별 매출과 지출을 회사가 쓰는 항목에 맞춰 모읍니다. 거래 기록과 증빙을 대조해 빠진 비용 후보를 표시하고, 담당자가 금액과 반영 시점을 확인한 뒤 보고서를 검토합니다.',
      '대표는 숫자가 달라진 이유와 아직 확인 중인 내역을 구분해 읽을 수 있습니다. 월 손익을 확인하는 일과 실제 거래처에 돈을 지급하는 결정을 따로 관리합니다.',
      '보고서를 다시 작성한 횟수와 월말 검토 시점에 증빙이 남아 있는 거래 수를 확인하세요.',
    ],
    en: [
      'Owners and operations staff reviewing monthly profit',
      'Sales rose, but profit jumped unexpectedly. A total alone cannot tell you whether performance improved or a freight bill is missing.',
      'Group revenue and costs using your categories. Match transactions to receipts, flag possible omissions and have staff confirm amounts and dates before review.',
      'See what explains the change and which entries remain open. Keep report review separate from payment authorization.',
      'Track report revisions and transactions still missing evidence at review.',
    ],
    'zh-CN': [
      '每月核对损益的负责人和运营人员',
      '销售额增加，利润却突然大幅上升。仅看总数，难以判断是业绩改善还是漏记运费。',
      '按企业科目归集收支，对照交易和凭证标记可能遗漏的费用，由员工确认金额和归属月份后复核。',
      '负责人能分别看到变动原因和待确认事项，损益复核与实际付款审批分开处理。',
      '统计报告修改次数及月末仍缺凭证的交易数。',
    ],
  },
  '/solutions/sns-marketing': {
    ko: [
      '신상품 소개부터 광고 집행까지 소수 인원이 맡는 브랜드팀',
      '출시일이 바뀌면 여러 채널의 게시물을 다시 열어 날짜와 가격을 고쳐야 합니다. 수정본을 확인한 사람과 광고비를 승인할 사람이 달라 게시 일정까지 밀리곤 합니다.',
      '확정된 상품 정보와 브랜드가 피하는 표현을 먼저 정리합니다. 같은 자료로 채널별 초안을 만들고, 담당자는 게시 전 가격과 문구를 확인합니다. 유료 홍보는 예산과 기간을 붙여 대표가 따로 검토하도록 설계합니다.',
      '콘텐츠 담당자는 초안이 필요한 게시물과 검토가 끝난 게시물을 구분하고, 대표는 비용이 발생하는 건에 집중할 수 있습니다. 게시 권한이 없는 채널은 담당자가 직접 올립니다.',
      '초안 작성부터 게시 승인까지의 시간과 가격·날짜 오류로 수정한 게시물 수를 비교하세요.',
    ],
    en: [
      'Small brand teams handling launches and paid promotion',
      'A new launch date means checking every draft for dates and prices. Copy and budget approvals may belong to different people, delaying publication.',
      'Start with confirmed product facts and wording to avoid. Prepare channel drafts, send prices and copy to the editor, then route paid promotion with dates and budget to the owner.',
      'Editors see what is ready and owners focus on costs. Staff publish manually where account permissions require it.',
      'Compare draft-to-approval time and corrections for incorrect prices or dates.',
    ],
    'zh-CN': [
      '由少数成员负责新品宣传和广告投放的品牌团队',
      '上市日期一变，各渠道都要核对日期和价格。文案与广告预算由不同人员审批，发布计划容易延误。',
      '先确定产品信息和品牌禁用措辞，生成各渠道草稿。编辑核对价格和文案，付费推广另附预算和周期交给负责人。',
      '编辑能区分待起草和已审核的内容，负责人专注费用审批。没有发布权限的渠道由员工手动发布。',
      '比较起草到批准的时间，以及因价格或日期错误而修改的帖子数量。',
    ],
  },
  '/pricing': {
    ko: [
      '첫 업무의 구축 범위와 운영 예산을 정하는 의사결정자',
      '같은 견적 비교 업무라도 정리된 표를 읽는 경우와 공급처별 PDF를 읽고 사내 시스템에 기록하는 경우는 준비할 일이 다릅니다. 시작 가격만으로 매달 필요한 예산을 가늠하기 어렵습니다.',
      '상담 전에 한 달의 처리 건수, 자료 형식, 연결할 시스템, 승인자를 적어 두세요. 예를 들어 첫 단계는 비교 보고서까지로 정하고 주문 시스템 연결은 별도 항목으로 두면 견적에서 범위 차이를 확인할 수 있습니다.',
      '초기 구축에 드는 비용과 매달 사용량에 따라 달라지는 비용을 분리해 예산을 세울 수 있습니다. 직접 운영할 인력이 있다면 오픈소스 설치와 맞춤 구축의 담당 범위도 함께 비교하세요.',
      '견적서에서 포함 업무와 제외 항목, 인계 후 서버 관리 주체, 외부 서비스 청구 계정을 확인하세요.',
    ],
    en: [
      'Decision makers budgeting for a first workflow',
      'Reading a clean spreadsheet takes different preparation from extracting supplier PDFs and writing back to an internal system. The starting price alone cannot predict monthly usage.',
      'Bring monthly volume, file types, systems and approvers. Quote a comparison report first and itemize ordering integration separately to see the cost difference.',
      'Budget for implementation and recurring usage separately. If you have technical staff, compare self-hosting responsibilities with assisted setup.',
      'Check exclusions, hosting ownership after handover and who receives provider bills.',
    ],
    'zh-CN': [
      '正在确定首个业务范围和预算的决策者',
      '读取规范表格与提取多家供应商的 PDF 后写入内部系统，准备工作不同。单看起价难以估算每月支出。',
      '准备每月处理量、文件格式、对接系统和审批人。先为比价报告报价，再单列订单系统对接费用。',
      '将搭建费和按用量变化的运营费分别列入预算。有技术人员的企业还可比较自行部署与定制搭建的责任范围。',
      '确认排除项、交接后的服务器管理人和外部服务账单账号。',
    ],
  },
  '/manual': {
    ko: [
      '데모에서 처음으로 보고서를 검토하는 대표와 실무자',
      '사무실에 들어와 여러 담당자를 보면 무엇부터 열어야 할지 막막할 수 있습니다. 첫 연습에서는 과제 하나를 골라 요청과 결과가 일치하는지 확인해 보세요.',
      '데모 계정으로 로그인한 뒤 담당자가 맡은 과제를 찾으세요. 먼저 요청에서 어떤 결과를 원했는지 읽고 보고서에서 근거를 찾습니다. 예를 들어 월 손익 검토라면 매출과 비용이 같은 달 기준인지 확인합니다.',
      '검토를 마치면 승인할 수 있는 이유나 추가로 필요한 자료를 한 문장으로 설명해 보세요. 팀 안에서 같은 방식으로 연습하면 무엇을 확인하고 넘길지 기준을 맞출 수 있습니다.',
      '금액의 출처가 불분명하다면 승인을 보류하고 확인이 필요한 거래와 자료를 정리하세요.',
    ],
    en: [
      'Owners and staff reviewing a demo report for the first time',
      'With several people in the office, where should you start? Pick one task and compare what was requested with the result.',
      'Sign in with the demo account, find an assigned task and read the request before opening its evidence. For a profit report, verify revenue and expenses cover the same month.',
      'Explain the approval or missing evidence in one sentence. Practicing together gives reviewers a common standard.',
      'When a figure lacks a source, hold approval and list the records you need.',
    ],
    'zh-CN': [
      '首次在演示环境审核报告的负责人和员工',
      '办公室里有多位成员，该从哪里开始？先选一项任务，对照最初要求和结果。',
      '用演示账号登录，找到负责人名下的任务。先读要求再核对报告依据。例如损益表中的收入和支出是否属于同一个月。',
      '用一句话说明批准理由或还缺什么资料。团队一起练习有助于统一审核标准。',
      '金额来源不明时先暂缓审批，列出需核对的交易和资料。',
    ],
  },
  '/open-source': {
    ko: [
      '직접 설치와 맞춤 구축 사이에서 운영 방식을 검토하는 기술팀',
      '설치에 성공해도 실제 업무를 연결하려면 회사 자료에 접근할 계정과 승인 범위를 정해야 합니다. 기존 Discord 환경의 설치 명령과 새 엔진의 실행 절차도 다릅니다.',
      '먼저 사용할 버전과 문서를 맞추고 격리된 환경에서 예시 자료로 실행하세요. 조사 결과를 다음 담당자에게 넘길 때 어떤 맥락이 전달되는지 확인한 뒤 실제 데이터에 필요한 최소 권한을 정합니다.',
      '직접 관리할 수 있는 서버와 업무 연결을 구분해 외부 지원이 필요한 부분만 논의할 수 있습니다. 팀이 버전을 올릴 때는 변경 로그에서 영향을 받는 설정을 먼저 확인하세요.',
      '운영 전 업데이트, 백업과 복구, 접근 권한 변경을 각각 누가 담당할지 정하세요.',
    ],
    en: [
      'Technical teams comparing self-hosting and assisted implementation',
      'An installation still needs data access and approval boundaries. Legacy Discord instructions also differ from the new engine’s setup.',
      'Match documentation to the version and run sample data in an isolated environment. Check what context transfers between agents before granting access to company records.',
      'Separate what your team can operate from integration work that needs support. Review the changelog before upgrading.',
      'Assign owners for updates, backup and recovery, and permission changes before launch.',
    ],
    'zh-CN': [
      '比较自行部署和定制搭建的技术团队',
      '安装完成后仍需确定数据访问账号和审批范围。旧版 Discord 的安装步骤也与新引擎不同。',
      '先匹配版本和文档，在隔离环境用示例数据运行。检查助手交接时传递的上下文，再为真实资料设置最小权限。',
      '区分可自行管理的服务与需要协助的对接工作。升级前先查看变更日志。',
      '上线前明确更新、备份恢复及权限调整的负责人。',
    ],
  },
};
