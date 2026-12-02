import type { Tone } from '@/components/ui';

export const KIND_LABEL: Record<string, string> = {
  entity_alias_merge: '표기 불일치', amount_mismatch: '금액 불일치', tolerable_variance: '허용 차액', customs_doc_mismatch: '수출신고서 불일치',
  export_refund_pending: '수출 환급 미입금', missing_fapiao: '세금계산서 미수취', receivable_overdue: '미수 연체', deadline_breach: '기한 위반·임박',
  shelf_life_violation: '유통기한 위반', label_compliance_hold: '라벨·표시 보류', inventory_discrepancy: '재고 불일치', fx_basis_conflict: '환율 기준',
};
export const SEV: Record<string, { label: string; tone: Tone }> = { high: { label: '높음', tone: 'red' }, warn: { label: '확인', tone: 'amber' }, info: { label: '참고', tone: 'gray' } };
export const ROLE_NAME: Record<string, string> = { finance: '재무 AI', sourcing: '소싱·물류 AI' };
