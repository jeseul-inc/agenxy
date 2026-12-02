// 문서 폴더 → 문서 종류. 파이프라인·시드·화면이 공유한다.
export const KIND_OF_DIR: Record<string, string> = {
  'purchase-fapiao': 'fapiao', 'export-invoices': 'ci', 'packing-lists': 'packing', bl: 'bl',
  'export-declarations': 'export_decl', bank: 'bank', tax: 'tax', inventory: 'inventory', chats: 'chat', memos: 'memo',
};
export const KIND_LABEL: Record<string, string> = {
  fapiao: '매입 세금계산서', ci: '수출 상업송장(CI)', packing: '패킹리스트', bl: 'B/L·AWB', export_decl: '수출신고서',
  bank: '은행 거래내역', tax: '매입 세금계산서 목록', inventory: '재고·환산표', chat: '대화 내보내기', memo: '손글씨 메모',
};
export const COMPANY = { ko: '한웨이 트레이딩(상하이)', zh: '上海汉蔚贸易有限公司' };
