// 화면 표시용 한자 → 한글 변환. 저장 데이터는 바꾸지 않고, 읽을 때만 변환한다.
// 원문 근거(인용·관측 표기·파일 경로·대조표)는 변환하지 않는다 — 한자 자체가 근거이기 때문.
import { db, schema } from '@/db/client';

const BASE: [string, string][] = [
  // 법인·기관 (긴 이름 먼저 매칭되도록 정렬은 아래에서)
  ['广州悦颜生物科技有限公司', '광저우 위에옌 바이오테크'], ['Guangzhou Yueyan Biotechnology Co., Ltd.', '광저우 위에옌 바이오테크'],
  ['杭州花沐化妆品有限公司', '항저우 화무 화장품'], ['深圳彩韵美妆科技有限公司', '선전 차이윈 뷰티테크'], ['上海芳泽日化有限公司', '상하이 팡쩌 생활화학'],
  ['上海汉蔚贸易有限公司', '한웨이 트레이딩(상하이)'], ['上海远航国际货运代理有限公司', '상하이 위안항 국제물류'], ['国家税务总局上海市税务局', '상하이 세무국'],
  ['上海张江园区物业', '장장 단지 관리사무소'], ['上海市社保中心', '상하이 사회보험센터'], ['中国银行结售汇', '중국은행 환전'], ['中国银行', '중국은행'], ['人民币', '위안화'],
  // 사람·거래처 약칭
  ['悦颜-陈经理', '위에옌-천 매니저'], ['花沐面膜-小周', '화무 마스크-샤오저우'], ['芳泽-王总', '팡쩌-왕 사장'], ['花沐面膜', '화무 마스크'],
  ['悦颜', '위에옌'], ['花沐', '화무'], ['彩韵', '차이윈'], ['芳泽', '팡쩌'], ['刘洋', '류양'], ['陈经理', '천 매니저'], ['王总', '왕 사장'], ['小周', '샤오저우'],
  ['朴总', '박 대표'], ['张经理', '장 매니저'], ['張經理', '장 매니저'], ['远航', '위안항'], ['汉蔚', '한웨이'],
  // 무역·세무 용어
  ['增值税专用发票', '부가세 전용 세금계산서'], ['增值税发票', '부가세 세금계산서'], ['进项发票清单', '매입 세금계산서 목록'], ['进项发票', '매입 세금계산서'],
  ['出口报关单', '수출신고서'], ['报关单', '수출신고서'], ['出口报关', '수출 통관'], ['报关行', '관세사'], ['报关', '통관'], ['改单', '정정 신고'],
  ['出口退税到账', '수출 환급 입금'], ['出口退税', '수출 환급'], ['退税', '환급'], ['结汇入账', '환전 입금'], ['结汇', '외화 환전'],
  ['发票', '세금계산서'], ['发票', '세금계산서'], ['발票', '세금계산서'], ['发票', '세금계산서'], ['票', '표'],
  ['月结30天', '월결 30일'], ['月结45天', '월결 45일'], ['月结货款', '월결 대금'], ['月结', '월결'], ['每月25日对账', '매월 25일 대조'], ['对账', '대조'],
  ['预付款', '선급금'], ['预付30%', '선급 30%'], ['预付', '선급'], ['尾款70%', '잔금 70%'], ['尾款', '잔금'], ['货款', '대금'], ['优惠后', '할인 후'],
  ['增值税', '부가세'], ['海关', '세관'], ['货代费', '포워더 비용'], ['货代', '포워더'], ['照章征税', '과세'], ['征免', '과세 구분'], ['摘要', '적요'],
  ['已汇款', '송금 완료'], ['已勾选认证', '인증 완료'], ['样品快递费', '샘플 특송비'], ['办公室租金', '사무실 임대료'], ['社保公积金', '사회보험'], ['工资代发', '급여 이체'], ['工资', '급여'],
  ['应付账款', '외상매입금'], ['应收账款', '외상매출금'], ['银行存款', '보통예금'], ['库存商品', '상품'], ['应交税费', '미지급 세금'], ['进项税额', '매입세액'],
  ['财务费用', '금융비용'], ['汇兑损益', '환차손익'], ['主营业务收入', '매출'], ['销售费用', '판매비'], ['借', '차변'], ['贷', '대변'],
  ['人民币对公账户流水', '위안화 법인계좌 거래내역'], ['外币账户流水', '외화계좌 거래내역'], ['库存表', '재고표'],
  ['U盾', 'U-Key(보안 USB)'], ['上海', '상하이'], ['查验', '진위 조회'], ['手续费', '수수료'], ['买方', '구매자'], ['暂估', '잠정 계상'], ['应交', '미지급'],
  ['账款', '외상금'], ['户名', '계좌명'], ['法人', '법인'], ['美元', '달러'], ['差额', '차액'], ['货到仓', '입고 완료'], ['我们月底统一开', '월말에 통합 발행'],
  ['月订单', '월 주문'], ['美白', '미백'], ['化妆品', '화장품'], ['韩国', '한국'], ['订单', '주문'], ['10月那批', '10월분'], ['公司', '회사'],
];

let cache: { re: RegExp; map: Map<string, string> } | null = null;
function table() {
  if (cache) return cache;
  const pairs = [...BASE];
  // SKU 중문 품명 → 한글 정식명 (2단계 병합 결과에서)
  try {
    for (const s of db.select().from(schema.entities).all().filter((e) => e.type === 'SKU')) {
      const a = (s.attrs ?? {}) as Record<string, unknown>;
      const ko = typeof a.name_ko === 'string' ? a.name_ko : s.name;
      const zhs = [a.name_zh, ...((a.aliases as string[]) ?? [])].filter((x): x is string => typeof x === 'string' && /[一-鿿]/.test(x))
        .map((x) => x.replace(/^\*化妆品\*|^化妆品[—\-－]/, ''));
      for (const zh of zhs) {
        pairs.push([zh, ko]);
        const bare = zh.replace(/[\d.]+\s*(ml|g|片|pcs)?$/i, '').replace(/SPF50\+$/, '');
        if (bare.length >= 2 && bare !== zh) pairs.push([bare, ko.replace(/\s*[\d.]+\s*(ml|g|매|색)?$/, '').replace(/\s*SPF50\+$/, '')]);
      }
    }
  } catch { /* DB 없으면 기본 사전만 */ }
  const map = new Map<string, string>();
  for (const [k, v] of pairs) if (!map.has(k)) map.set(k, v);
  const keys = [...map.keys()].sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  cache = { re: new RegExp(keys.join('|'), 'g'), map };
  return cache;
}

export function ko(s: string): string {
  if (!s || !/[一-鿿]/.test(s)) return s;
  const { re, map } = table();
  return s.replace(re, (m) => map.get(m) ?? m);
}

// 마크다운: 표 줄(대조표)은 원문 유지
export const koMd = (md: string) => md.split('\n').map((l) => (l.trimStart().startsWith('|') ? l : ko(l))).join('\n');

// 원문 근거라서 바꾸지 않는 키
const KEEP = new Set(['id', 'ids', 'quote', 'evidence', 'forms', 'form', 'doc', 'docs', 'path', 'aliases', 'members', 'sources', 'documentId', 'documentid',
  'runId', 'slug', 'entityIds', 'entity_ids', 'targetId', 'issueId', 'fromId', 'toId', 'name_zh', 'decl_no', 'table', 'cd_name', 'pl_name', 'lines', 'mime', 'kind', 'type', 'nameLocal']);
export function koDeep<T>(v: T, extraKeep: string[] = []): T {
  const keep = extraKeep.length ? new Set([...KEEP, ...extraKeep]) : KEEP;
  const walk = (x: unknown, key?: string): unknown => {
    if (key && (keep.has(key) || key.endsWith('_as_written'))) return x;
    if (typeof x === 'string') return ko(x);
    if (Array.isArray(x)) return x.map((y) => walk(y));
    if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, y]) => [k, walk(y, k)]));
    return x;
  };
  return walk(v) as T;
}

// 문서 경로 → 화면 표시용 파일명 (링크·파일 자체는 원래 이름 유지)
export const docName = (p: string) => ko(p.split('/').pop() ?? p).replace(/_/g, ' ');
