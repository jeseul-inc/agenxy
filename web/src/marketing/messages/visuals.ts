import type { CatalogPath } from './catalog';
import type { Locale } from '../../i18n';
const tr = (ko: string, en: string, zh: string) => ({ ko, en, 'zh-CN': zh });
type Text = Record<Locale, string>;
export const headings: Record<CatalogPath, [Text, Text, Text]> = {
  '/products/office': [
    tr('누가 어디까지 했는지 보세요', 'Watch the work unfold', '一眼看清工作进度'),
    tr('영업 미팅 사이에도 업무를 조율하세요', 'Decisions on the road', '外出也能审批'),
    tr('회사 서버에서 관리하는 접근 권한', 'Access on your own server', '企业服务器的访问权限'),
  ],
  '/products/agents': [
    tr('신상품 하나에 필요한 세 직무', 'Three jobs behind one launch', '新品上市的三个岗位'),
    tr('AI 직원마다 다른 책임과 결과물', 'One deliverable per specialist', '岗位与交付物'),
    tr('다시 맡길 사람까지 정해 둡니다', 'Who handles a revision?', '谁来负责修改？'),
  ],
  '/products/knowledge': [
    tr('셔츠 한 벌에 필요한 근거', 'Evidence for a single shirt', '一件衬衫的依据'),
    tr('품목과 증빙을 잇는 온톨로지', 'How the ontology connects evidence', '知识本体如何关联凭证'),
    tr('규정이 바뀌면 어디부터 볼까요?', 'When requirements change', '规则更新后的复核'),
  ],
  '/products/workflows': [
    tr('마진이 높아도 보류하는 이유', 'When to hold a profitable order', '高利润订单为何暂缓'),
    tr('반려 사례에서 기준 찾기', 'Learn from rejected orders', '从退回案例中提取标准'),
    tr('예외는 결정권자에게', 'Route exceptions to an owner', '例外交由负责人'),
  ],
  '/solutions/implementation': [
    tr('구독만으로 충분한 경우와 구축이 필요한 경우', 'Where subscription ends and setup begins', '什么时候需要定制搭建？'),
    tr('첫 업무를 고르는 기준', 'Choosing the first workflow', '选择首个流程'),
    tr('직접 운영할 준비가 됐나요?', 'Ready for handover?', '交接准备好了吗？'),
  ],
  '/solutions/product-sourcing': [
    tr('가장 싼 견적의 숨은 비용', 'The hidden cost of a low bid', '低报价背后的成本'),
    tr('같은 조건으로 원가 비교하기', 'Compare landed costs', '统一口径核算成本'),
    tr('발주와 재협상을 동시에', 'Order and negotiate in parallel', '下单与议价同步推进'),
  ],
  '/solutions/customs': [
    tr('송장과 사양서가 다르다면', 'When documents disagree', '发票与规格不一致时'),
    tr('품목에서 증빙까지 추적하기', 'Trace the evidence', '从品类追溯凭证'),
    tr('관세사에게 넘길 질문', 'Questions for your broker', '提交专业人员的问题'),
  ],
  '/solutions/financial-reporting': [
    tr('이익이 갑자기 커진 이유', 'Why did profit jump?', '利润为何突然增长？'),
    tr('거래와 증빙 맞추기', 'Reconcile the records', '核对交易和凭证'),
    tr('손익 검토와 지급 승인 분리', 'Review and payment are separate', '区分损益审核和付款'),
  ],
  '/solutions/sns-marketing': [
    tr('출시일이 바뀐 아침', 'When launch day moves', '上市日变更时'),
    tr('하나의 자료로 채널별 초안 만들기', 'One brief, multiple channels', '一份资料，多渠道文案'),
    tr('게시와 비용은 따로 승인', 'Separate copy and budget approvals', '发布与预算分别审批'),
  ],
  '/pricing': [
    tr('같은 업무도 견적이 달라지는 이유', 'Why quotes vary', '报价为何不同'),
    tr('견적 전에 준비할 네 가지', 'Four inputs for a quote', '报价前的四项准备'),
    tr('첫 달과 다음 달의 예산', 'Setup and ongoing budgets', '搭建和运营预算'),
  ],
  '/manual': [
    tr('첫 과제 찾기', 'Find a task', '查找任务'),
    tr('요청과 보고서 대조하기', 'Compare request and report', '核对请求和报告'),
    tr('승인할 근거 남기기', 'Explain the decision', '说明审批依据'),
  ],
  '/open-source': [
    tr('설치 전 버전 확인', 'Version compatibility', '确认安装版本'),
    tr('예시 데이터로 실행하기', 'Try sample data', '试运行示例数据'),
    tr('직접 운영할 범위 정하기', 'Decide what to operate', '确定运维范围'),
  ],
};
export const visual = {
  subscription: tr('구독으로 받는 것', 'Subscription', '订阅'),
  setup: tr('구축으로 정하는 것', 'Implementation', '定制搭建'),
  source: tr('품목별 기준과 출처', 'Checks and sources', '标准与来源'),
  update: tr('합의한 주기의 지식 갱신', 'Agreed knowledge updates', '按约定更新知识'),
  connect: tr('사내 시스템과 역할 연결', 'Systems and roles', '系统与岗位对接'),
  approval: tr('예외 처리와 승인 권한', 'Exceptions and approvals', '例外和审批权限'),
  shirt: tr('수입 셔츠', 'Imported shirt', '进口衬衫'),
  fiber: tr('섬유 혼용률', 'Fiber composition', '纤维含量'),
  spec: tr('사양서', 'Specification', '规格书'),
  ask: tr('누락 시 공급처에 질문', 'Missing? Ask supplier', '缺失时询问供应商'),
  invoice: tr('송장', 'Invoice', '发票'),
  synthetic: tr('합성섬유', 'Synthetic', '合成纤维'),
  cotton: tr('면 혼방', 'Cotton blend', '混纺棉'),
  conflict: tr('재질 불일치 · 원문 확인', 'Material mismatch · verify sources', '材质不符 · 核对原件'),
  margin: tr('목표 마진 25%', 'Target margin 25%', '目标利润率 25%'),
  hold: tr('인증서 누락 · 보류', 'Missing proof · hold', '缺证 · 暂缓'),
  order: tr('발주 검토', 'Review order', '审核订单'),
  negotiate: tr('재협상', 'Renegotiate', '重新议价'),
  finance: tr('가상 손익표 · 단위 만원', 'Illustration · KRW 10,000', '模拟损益表 · 万韩元'),
  sales: tr('매출', 'Revenue', '收入'),
  cost: tr('기록된 비용', 'Recorded costs', '已记成本'),
  freight: tr('뒤늦게 확인한 운송비', 'Late freight bill', '补记运费'),
  result: tr('수정 후 이익', 'Revised profit', '修正利润'),
  roles: tr('신상품 출시팀', 'Launch team', '新品团队'),
  buy: tr('구매 담당', 'Buyer', '采购'),
  accounting: tr('재무 담당', 'Finance', '财务'),
  marketing: tr('마케팅 담당', 'Marketing', '营销'),
  quote: tr('견적서와 납기', 'Quotes and lead times', '报价与交期'),
  sheet: tr('원가표와 마진', 'Costs and margins', '成本与利润'),
  copy: tr('채널별 초안', 'Channel drafts', '各渠道草稿'),
  calendar: tr('출시 주간 · 예시', 'Launch week · example', '上市周 · 示例'),
  draft: tr('콘텐츠 기획', 'Plan content', '策划内容'),
  editor: tr('편집자 검토', 'Editor review', '编辑复核'),
  owner: tr('대표 예산 승인', 'Budget sign-off', '预算审批'),
};
