import { words } from './sections';

export const home = {
  question: words('어느 공급처에 발주할까요?', 'Which supplier should we order from?', '该向哪家供应商下单？'),
  answer: words('단가와 납기를 비교해 보세요.', 'Compare prices and delivery times.', '请对比价格和交期。'),
  missing: words('우리 회사의 발주 기준', 'Our purchasing rules', '公司采购标准'),
  baseline: words('예시 · 견적 검토를 반복할 때', 'Example · Repeated quote reviews', '示例 · 多次报价确认'),
  lessons: [
    words('기준 정리', 'Set rules', '梳理标准'),
    words('예외 기록', 'Log exceptions', '记录例外'),
    words('다음 검토에 적용', 'Reuse in review', '用于下次确认'),
  ],
  budget: words('운송비 반영 후 이익', 'Profit after freight', '计入运费后利润'),
  margin: words('목표 마진', 'Target margin', '目标利润率'),
  release: words('게시물과 광고비 검토', 'Post and ad spend review', '内容与广告费确认'),
  faqLead: words('시작하기 전에 자주 묻는 질문', 'Common questions before getting started', '开始前的常见问题'),
};
