// 5단계: 정답지 채점 — 파이프라인 결과(DB)를 _ground-truth.md 기준으로 평가한다. (평가 코드만 정답지를 안다)
// 사용: npx tsx pipeline/score.ts
import fs from 'fs';
import path from 'path';
import { db, schema } from '../db/client';

const DATA = path.join(process.cwd(), '..', 'data/hanwi-trading');
const ents = db.select().from(schema.entities).all();
const issues = db.select().from(schema.issues).all();
const wiki = db.select().from(schema.wikiPages).all();
const cnt = (t: string) => ents.filter((e) => e.type === t).length;
const has = (pred: (i: (typeof issues)[number]) => boolean) => issues.filter(pred).map((i) => i.id);
const txt = (i: (typeof issues)[number]) => `${i.id} ${i.title} ${i.detail}`;
const wikiTxt = wiki.map((w) => `${w.title} ${w.body}`).join('\n');
const aliases = (id: string) => [ents.find((e) => e.id === id)?.name ?? '', ...(((ents.find((e) => e.id === id)?.attrs as Record<string, unknown>)?.aliases as string[]) ?? [])];

// ---- 1. 엔티티 (정답지 §1)
const EXPECT: Record<string, number> = { Supplier: 4, Customer: 4, SKU: 30, PurchaseOrder: 6, SalesOrder: 6, Invoice: 5, SalesInvoice: 6, PackingList: 6, Shipment: 5, CustomsDeclaration: 5, Employee: 3, Forwarder: 1 };
const NOTE: Record<string, string> = {
  SKU: '정답지 30종 중 문서에 실제 등장하는 것은 24종(재고표 기준). 문서에 없는 6종은 추출 불가',
  Shipment: '+1은 해피코스 샘플 DHL 발송(정답지 이슈 #11의 근거)으로 실제 존재하는 출고',
  Forwarder: '+1은 DHL(샘플 특송). 정답지는 수출 포워더만 집계',
};
const entityRows = Object.entries(EXPECT).map(([t, exp]) => { const got = cnt(t); return { type: t, expected: exp, got, score: Math.max(0, 1 - Math.abs(got - exp) / exp), note: got !== exp ? NOTE[t] ?? '' : '' }; });
const yueyanForms = ['广州悦颜生物科技有限公司', 'YUEYAN BIOTECH GZ', '悦颜-陈经理', '悦颜', 'Guangzhou Yueyan Biotechnology Co., Ltd.'];
const yueyanFound = yueyanForms.filter((f) => aliases('sup:yueyan').some((a) => a === f || a.includes(f)));

// ---- 2. 이슈 (정답지 §2)
const GT = [
  { n: 1, name: '悦颜 표기 5종 병합 질문', hit: has((i) => i.kind === 'entity_alias_merge' && /공급사/.test(i.title)) },
  { n: 2, name: '彩韵 3% 할인 후 미설명 차액 ~CNY 180', hit: has((i) => i.kind === 'amount_mismatch' && /PO-2610-A/.test(i.id) && /179|180/.test(txt(i))) },
  { n: 3, name: '悦颜 잔금 기한 위반(9/27→10/5) + 12/3 임박', hit: has((i) => i.kind === 'deadline_breach' && /悦颜|yueyan/i.test(txt(i))), need: 2 },
  { n: 4, name: '芳泽 PO-2610-B 进项发票 미수취', hit: has((i) => i.kind === 'missing_fapiao' && /PO-2610-B/.test(i.id)) },
  { n: 5, name: 'SO-2610-A 报关单 수량 불일치 + 退税 미입금', hit: has((i) => /SO-2610-A/.test(i.id) && ['customs_doc_mismatch', 'export_refund_pending'].includes(i.kind)), need: 2 },
  { n: 6, name: 'SO-2610-C 올데이 유통기한 규칙 위반(HM2403)', hit: has((i) => i.kind === 'shelf_life_violation' && /SO-2610-C/.test(i.id) && /HM2403/.test(txt(i))) },
  { n: 7, name: 'SO-2611-A 라벨·표시 보류 (Y07·H04·F01)', hit: has((i) => i.kind === 'label_compliance_hold' && ['Y07', 'H04', 'F01'].every((s) => txt(i).includes(s))) },
  { n: 8, name: 'SO-2609-B 글로우랩 연체 16일', hit: has((i) => i.kind === 'receivable_overdue' && /SO-2609-B/.test(i.id) && /16일/.test(i.title)) },
  { n: 9, name: 'SO-2610-B 뷰티온 USD 35 차액(허용)', hit: has((i) => i.kind === 'tolerable_variance' && /SO-2610-B/.test(i.id)) },
  { n: 10, name: '환율 기준 3종', hit: has((i) => i.kind === 'fx_basis_conflict') },
  { n: 11, name: 'Y01 재고 -120 (샘플 미반영)', hit: has((i) => i.kind === 'inventory_discrepancy' && /Y01/.test(i.id) && /샘플/.test(txt(i))) },
  { n: 12, name: '품명 표기 불일치 → SKU 매핑', hit: has((i) => i.kind === 'entity_alias_merge' && /품명/.test(i.title)) },
  { n: 13, name: '오프라인 정보(수첩 메모) 반영', hit: wiki.filter((w) => w.body.includes('[^') && JSON.stringify(w.frontmatter).includes('대표_수첩메모')).map((w) => w.id), kb: true },
  { n: 14, name: '바이어별 결제조건 지식 베이스화', hit: wiki.filter((w) => w.type === 'Customer' && /결제조건/.test(w.body)).map((w) => w.id), need: 4, kb: true },
  { n: 15, name: '암묵지 규칙(彩韵 3%·花沐 25일 대조·연휴 +7일)', hit: [/彩韵.*3%|3%.*彩韵/, /25일/, /7일/].filter((re) => re.test(wikiTxt)).map(String), need: 3, kb: true },
].map((g) => ({ ...g, found: g.hit.length >= (g.need ?? 1), partial: g.hit.length > 0 && g.hit.length < (g.need ?? 1) }));
const mapped = new Set(GT.flatMap((g) => g.hit));
const extras = issues.filter((i) => !mapped.has(i.id)).map((i) => ({ id: i.id, title: i.title, method: i.method }));

// ---- 3. Task (정답지 §3)
const tasks = ents.filter((e) => e.type === 'Task');
const GT_TASKS = [
  { name: '매입 발票 처리·대조', kw: /发票|발票/ },
  { name: '공급사 대금 지급 관리', kw: /대금|지급/ },
  { name: '수출 서류(CI·PL·报关单) 작성·대조', kw: /报关单|CI·PL|수출 서류/ },
  { name: '出口退税 관리', kw: /退税/ },
  { name: 'LOT·유통기한 배정', kw: /LOT|유통기한/ },
  { name: '한글 라벨·표시 점검', kw: /라벨/ },
  { name: '바이어 입금 대조·미수 관리', kw: /입금|미수/ },
  { name: '환율 환산', kw: /환율/ },
].map((g) => { const m = tasks.find((t) => g.kw.test(t.name)); return { ...g, kw: String(g.kw), matched: m?.name ?? null }; });

const issueScore = GT.filter((g) => g.found).length + GT.filter((g) => g.partial).length * 0.5;
const out = {
  stage: 5, run_at: new Date().toISOString(),
  summary: {
    entities: Math.round((entityRows.reduce((s, r) => s + r.score, 0) / entityRows.length) * 100) / 100,
    issues: `${GT.filter((g) => g.found).length}/${GT.length}`, issue_recall: Math.round((issueScore / GT.length) * 100) / 100,
    tasks: `${GT_TASKS.filter((t) => t.matched).length}/${GT_TASKS.length}`, extra_issues: extras.length,
  },
  entities: entityRows, yueyan_forms: { expected: yueyanForms, found: yueyanFound },
  issues: GT.map((g) => ({ n: g.n, name: g.name, found: g.found, partial: g.partial, via: g.kb ? 'knowledge_base' : 'issue', hits: g.hit })),
  extras, tasks: GT_TASKS, extra_tasks: tasks.filter((t) => !GT_TASKS.some((g) => g.matched === t.name)).map((t) => t.name),
};
fs.writeFileSync(path.join(DATA, 'pipeline/score.json'), JSON.stringify(out, null, 2));
console.log(out.summary);
for (const g of out.issues) console.log(`${g.found ? '✓' : g.partial ? '△' : '✗'} #${g.n} ${g.name}`);
console.log('정답지 밖 탐지:', extras.map((e) => e.title));
console.log('Task:', GT_TASKS.map((t) => `${t.matched ? '✓' : '✗'} ${t.name}`).join(' | '));
console.log('悦颜 표기:', yueyanFound.length, '/', yueyanForms.length, yueyanFound);
