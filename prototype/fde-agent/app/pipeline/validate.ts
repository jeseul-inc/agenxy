// 3단계: 교차 검증 — 병합된 엔티티·관계(2단계) + 원본 표(CSV) + 업무 규칙(4단계 위키 Rule)으로 문서 간 불일치를 찾는다.
// 사용: npx tsx --env-file=../.env.local pipeline/validate.ts [--force-llm]
//  A. 코드 대조 9종: 매입 대금 vs 발票(+할인 규칙), 발票 미수취, 바이어 입금 vs CI(+수수료 허용·결제조건 기한),
//     CI·PL vs 报关单 수량, 出口退税 미입금, 바이어 잔여 유통기한, 한글 라벨·표시 보류, 재고 장부 vs 실사, 환율 기준
//  B. LLM 검토 1회: 대화·메모에만 있는 기한·약속(잔금 기한 위반/임박 등). 코드가 찾은 것과 중복 금지.
//  정답지(_ground-truth.md)는 보지 않는다. 채점은 5단계(score.ts).
import fs from 'fs';
import path from 'path';
import { eq, like } from 'drizzle-orm';
import { makeStructured, arr } from './structured';
import { db, schema } from '../db/client';

const ROOT = path.join(process.cwd(), '..');
const DATA = path.join(ROOT, 'data/hanwi-trading');
const TODAY = '2026-11-29'; // 시나리오 기준일
const NOW = new Date().toISOString();
const S = makeStructured(path.join(DATA, 'pipeline/validate-llm'), { force: process.argv.includes('--force-llm') });

// ---------------------------------------------------------------- 그래프 로드
const ents = db.select().from(schema.entities).all();
const E = new Map(ents.map((e) => [e.id, e]));
const rels = db.select().from(schema.relations).all();
const prov = db.select().from(schema.provenance).where(eq(schema.provenance.targetKind, 'entity')).all();
const A = (id: string) => ((E.get(id)?.attrs ?? {}) as Record<string, unknown>);
const out = (id: string, type: string) => rels.filter((r) => r.fromId === id && r.type === type).map((r) => r.toId);
const inn = (id: string, type: string) => rels.filter((r) => r.toId === id && r.type === type).map((r) => r.fromId);
const ofType = (t: string) => ents.filter((e) => e.type === t);
const num = (v: unknown) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() && !isNaN(+v.replace(/,/g, '')) ? +v.replace(/,/g, '') : null);
const r2 = (n: number) => Math.round(n * 100) / 100;
const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const addDays = (d: string, n: number) => new Date(Date.parse(d) + n * 86400000).toISOString().slice(0, 10);
const fmt = (n: number, c = '') => `${c ? c + ' ' : ''}${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// 엔티티의 출처 중 특정 문서 종류(경로 접두사)의 것
const src = (id: string, dir?: string) => prov.filter((p) => p.targetId === id && (!dir || p.documentId.startsWith(`doc:${dir}`))).map((p) => ({ doc: p.documentId.slice(4), quote: p.quote ?? '' }));
const payments = ofType('Payment').map((p) => ({ id: p.id, ...(p.attrs as Record<string, unknown>), text: `${p.name} ${(A(p.id).memo as string) ?? ''}` })) as unknown as { id: string; date: string; direction: string; amount: number; currency: string; fx_rate?: number; text: string }[];
const rulesOf = (target: string) => inn(target, 'applies_to').map((id) => E.get(id)!).filter(Boolean);
const allRules = ofType('Rule');

// SKU 표기 → 코드 (2단계 병합 결과 재사용)
const norm = (s: string) => s.normalize('NFKC').replace(/^\*化妆品\*|^化妆品[—\-－]/, '').replace(/\s+/g, '').toLowerCase();
const skuOf = new Map<string, string>();
for (const s of ofType('SKU')) { const a = A(s.id); for (const n of [s.name, a.name_zh, a.name_en, a.alias_short, ...((a.aliases as string[]) ?? [])]) if (typeof n === 'string') skuOf.set(norm(n), s.id); }
const skuCode = (name: string) => skuOf.get(norm(name))?.slice(4) ?? null;

type Ev = { doc: string; quote: string };
type Issue = { id: string; kind: string; severity: 'info' | 'warn' | 'high'; title: string; detail: string; entityIds: string[]; suggestedAction: string; method: 'code' | 'llm'; role: 'finance' | 'sourcing'; data?: Record<string, unknown>; evidence: Ev[]; question?: { prompt: string; options: string[]; audience: string } };
const issues: Issue[] = [];
const add = (i: Issue) => { i.evidence = dedupeEv(i.evidence); issues.push(i); };
const dedupeEv = (ev: Ev[]) => { const seen = new Set<string>(); return ev.filter((e) => { const k = e.doc + '|' + e.quote.slice(0, 40); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 8); };

// ---------------------------------------------------------------- 1·2. 매입: 발票 vs 지급, 발票 미수취
for (const po of ofType('PurchaseOrder')) {
  const sup = out(po.id, 'placed_with')[0];
  const inv = inn(po.id, 'covers')[0];
  const pays = payments.filter((p) => p.direction === 'out' && p.currency === 'CNY' && p.text.includes(po.id.slice(3)));
  const paid = r2(pays.reduce((s, p) => s + p.amount, 0));
  const supName = E.get(sup)?.name.split(' ')[0] ?? sup;
  if (!inv) {
    if (paid > 0) add({
      id: `iss:missing_fapiao:${po.id.slice(3)}`, kind: 'missing_fapiao', severity: 'high', method: 'code', role: 'finance',
      title: `${po.id.slice(3)} (${supName}) 매입 发票 미수취 — 대금 ${fmt(paid, 'CNY')} 지급 완료`,
      detail: `대금은 ${pays.map((p) => `${p.date} ${fmt(p.amount, 'CNY')}`).join(', ')}에 지급됐지만, 이 PO를 덮는 增值税专用发票가 발票 문서·进项发票清单 어디에도 없습니다. 발票가 없으면 매입세액 공제와 出口退税 근거가 빠집니다.`,
      entityIds: [po.id, sup, ...pays.map((p) => p.id)].filter(Boolean),
      suggestedAction: `${supName}에 발票 발행 일정 확인·재촉. 수취 전까지 해당 매입분 退税 신청 보류 표시.`,
      data: { po: po.id.slice(3), paid, payments: pays.map((p) => ({ date: p.date, amount: p.amount })), fapiao: null, rules: rulesOf(sup).map((r) => r.id) },
      evidence: [...pays.flatMap((p) => src(p.id, 'bank')), ...src(po.id, 'chats'), { doc: 'tax/进项发票清单_2026-09_11.csv', quote: `${po.id.slice(3)} 공급사(${supName}) 발票 행 없음` }],
    });
    continue;
  }
  const total = num(A(inv).total) ?? num(A(po.id).total_incl_tax) ?? 0;
  if (!paid || Math.abs(total - paid) < 1) continue;
  if (paid / total < 0.9) continue; // 선금만 낸 상태 — 잔금은 기한 문제(LLM 검토)로 다룬다
  // 공급사 규칙에서 할인율을 읽는다 (예: "총액의 97%만 송금", "3% 할인")
  let disc = 0, discRule: string | null = null;
  for (const r of rulesOf(sup)) {
    const st = String(A(r.id).statement ?? r.name);
    const m = st.match(/(\d{2})%\s*\)?\s*(?:으로|만)?\s*송금/) ?? st.match(/총액의\s*(\d{2})%/);
    const m2 = st.match(/(\d{1,2})%\s*할인/);
    if (m) { disc = 1 - +m[1] / 100; discRule = r.id; } else if (m2) { disc = +m2[1] / 100; discRule = r.id; }
  }
  const expected = r2(total * (1 - disc));
  const resid = r2(expected - paid);
  if (disc && Math.abs(resid) < 1) continue;
  add({
    id: `iss:amount_mismatch:${po.id.slice(3)}`, kind: 'amount_mismatch', severity: 'warn', method: 'code', role: 'finance',
    title: disc ? `${po.id.slice(3)} (${supName}) 할인 규칙 적용 후에도 CNY ${fmt(Math.abs(resid))} 미설명 차액` : `${po.id.slice(3)} (${supName}) 발票 금액과 지급액 불일치 CNY ${fmt(total - paid)}`,
    detail: `발票 합계 ${fmt(total, 'CNY')} · 실지급 ${fmt(paid, 'CNY')} · 총 차액 ${fmt(r2(total - paid), 'CNY')}.` + (disc ? ` 지식 베이스 규칙(${Math.round(disc * 100)}% 할인)을 적용하면 기대 지급액은 ${fmt(expected, 'CNY')}이고, 할인분 ${fmt(r2(total - expected), 'CNY')}로 설명됩니다. 남은 ${fmt(Math.abs(resid), 'CNY')}는 문서상 근거가 없습니다.` : ''),
    entityIds: [po.id, sup, inv, ...pays.map((p) => p.id), ...(discRule ? [discRule] : [])],
    suggestedAction: disc ? `할인분은 규칙대로 정상 처리. 잔여 ${fmt(Math.abs(resid), 'CNY')}의 사유(송금 수수료·단수 조정 등)를 대표에게 확인하고 규칙에 반영.` : '공급사·대표에게 차액 사유 확인.',
    data: { invoice_total: total, paid, diff: r2(total - paid), discount_rate: disc, expected, residual: resid, rule: discRule },
    evidence: [...src(inv, 'purchase-fapiao'), ...pays.flatMap((p) => src(p.id, 'bank')), ...(discRule ? src(discRule) : [])],
    question: { audience: '대표', prompt: `${supName} ${po.id.slice(3)} 송금액이 3% 할인 후 금액보다 CNY ${fmt(Math.abs(resid))} 적습니다. 이 차액은 무엇인가요?`, options: ['송금 수수료', '추가 할인 합의', '착오 — 추가 송금 필요', '모름'] },
  });
}

// ---------------------------------------------------------------- 3. 바이어 입금 vs CI (결제조건·수수료 허용)
function parseTerms(t: string) {
  const prepay100 = /100\s*%\s*(선입금|预付|선결제)/.test(t);
  const dep = t.match(/(\d{2})\s*%\s*선입금/);
  const bl = t.match(/B\/L[일]?\s*(?:후|\+)\s*(\d{1,3})\s*일?/) ?? t.match(/B\/L[^0-9]{0,6}(\d{1,3})일/);
  return { prepay100, deposit: dep ? +dep[1] / 100 : 0, blDays: bl ? +bl[1] : null };
}
const shipOf = (so: string) => out(so, 'shipped_as')[0];
const blDate = (so: string) => { const s = shipOf(so); return (A(s ?? '').etd as string) ?? (A(so).etd as string) ?? null; };
for (const so of ofType('SalesOrder')) {
  const id = so.id.slice(3);
  const cus = out(so.id, 'sold_to')[0];
  const ci = inn(so.id, 'invoiced_as')[0];
  const total = num(A(ci ?? '').total_usd) ?? num(A(so.id).foreign_total);
  const bl = blDate(so.id);
  if (!total || !bl || !shipOf(so.id)) continue; // 선적 전(보류 등)은 입금 대조 대상 아님
  const recs = payments.filter((p) => p.direction === 'in' && p.currency === 'USD' && p.text.includes(id));
  const got = r2(recs.reduce((s, p) => s + p.amount, 0));
  const short = r2(total - got);
  if (short < 0.01) continue;
  const ca = A(cus);
  const terms = parseTerms(String(ca.payment_terms ?? ''));
  const tolRule = rulesOf(cus).concat(allRules).find((r) => /USD\s*50|\$\s*50/.test(String(A(r.id).statement ?? '')));
  const tol = num(ca.fee_tolerance_usd) ?? (tolRule ? 50 : 0);
  const due = terms.prepay100 ? bl : terms.blDays !== null ? addDays(bl, terms.blDays) : null;
  const cname = E.get(cus)?.name ?? cus;
  const ev = [...recs.flatMap((p) => src(p.id, 'bank')), ...src(ci ?? '', 'export-invoices'), ...src(cus, 'chats'), ...src(cus, 'memos')];
  if (short <= tol) {
    add({ id: `iss:tolerable_variance:${id}`, kind: 'tolerable_variance', severity: 'info', method: 'code', role: 'finance',
      title: `${id} (${cname}) 입금 USD ${fmt(short)} 부족 — 허용 한도(USD ${tol}) 내, 수수료로 처리`,
      detail: `CI 합계 ${fmt(total, 'USD')} 대비 입금 ${fmt(got, 'USD')}. 부족분 ${fmt(short, 'USD')}는 지식 베이스 규칙(은행 수수료 차액 USD ${tol} 이하 허용)에 따라 미수로 잡지 않습니다.`,
      entityIds: [so.id, cus, ...recs.map((p) => p.id), ...(tolRule ? [tolRule.id] : [])], suggestedAction: '수수료(지급수수료)로 비용 처리하고 미수 종결. 규칙 승인 후에는 자동 처리 대상.',
      data: { total, received: got, short, tolerance: tol, rule: tolRule?.id ?? null }, evidence: [...ev, ...(tolRule ? src(tolRule.id) : [])] });
    continue;
  }
  if (due && TODAY > due) {
    const od = days(due, TODAY);
    add({ id: `iss:receivable_overdue:${id}`, kind: 'receivable_overdue', severity: od >= 15 ? 'high' : 'warn', method: 'code', role: 'finance',
      title: `${id} (${cname}) ${got ? '잔금' : '대금'} ${fmt(short, 'USD')} 연체 ${od}일`,
      detail: `결제조건 "${ca.payment_terms}" · B/L(선적) ${bl} → 기한 ${due}. 기준일 ${TODAY} 현재 입금 ${fmt(got, 'USD')} / 청구 ${fmt(total, 'USD')}.`,
      entityIds: [so.id, cus, ...recs.map((p) => p.id)], suggestedAction: od >= 15 ? '대표가 바이어에 직접 연락(연체 15일 이상 규칙). 추가 선적 시 선입금 조건 검토.' : '바이어에 입금 예정일 확인 메일 발송.',
      data: { total, received: got, outstanding: short, terms: ca.payment_terms, bl_date: bl, due, overdue_days: od }, evidence: ev });
  }
}

// ---------------------------------------------------------------- 4·5. CI·PL vs 报关单 수량, 出口退税 미입금
const plOf = (so: string) => { const ci = inn(so, 'invoiced_as')[0]; return ci ? `pl:${ci.slice(3)}` : null; };
const declOf = (so: string) => { const s = shipOf(so); return s ? out(s, 'declared_in')[0] : null; };
const mismatchBySo = new Map<string, string>();
for (const so of ofType('SalesOrder')) {
  const id = so.id.slice(3), pl = plOf(so.id), cd = declOf(so.id);
  if (!pl || !cd || !E.has(pl)) continue;
  const pll = (A(pl).lines as Record<string, unknown>[]) ?? [], cdl = (A(cd).lines as Record<string, unknown>[]) ?? [];
  const rows = pll.map((l, i) => {
    const c = cdl[i] ?? {};
    const name = String(l.description ?? l.name ?? ''), cname = String(c.name ?? c.name_zh ?? '');
    return { no: i + 1, sku: skuCode(name) ?? skuCode(cname), pl_name: name, cd_name: cname, pl_qty: num(l.qty), cd_qty: num(c.qty) };
  });
  const bad = rows.filter((r) => r.pl_qty !== null && r.cd_qty !== null && r.pl_qty !== r.cd_qty);
  if (!bad.length) continue;
  mismatchBySo.set(id, `iss:customs_doc_mismatch:${id}`);
  const ciT = num(A(inn(so.id, 'invoiced_as')[0]).total_usd), cdT = num(A(cd).total_usd);
  add({ id: `iss:customs_doc_mismatch:${id}`, kind: 'customs_doc_mismatch', severity: 'high', method: 'code', role: 'sourcing',
    title: `${id} 出口报关单 수량 불일치 — ${bad.map((b) => `${b.sku ?? b.pl_name} ${b.cd_qty} vs CI·PL ${b.pl_qty}`).join(', ')}`,
    detail: `报关单 ${A(cd).decl_no} 신고 수량이 CI·패킹리스트와 다릅니다. 신고 합계 ${fmt(cdT ?? 0, 'USD')} vs CI ${fmt(ciT ?? 0, 'USD')} (차액 ${fmt(r2((ciT ?? 0) - (cdT ?? 0)), 'USD')}). 수출신고와 실제 선적 수량이 다르면 出口退税 심사에서 걸릴 수 있습니다.`,
    entityIds: [so.id, cd, pl, ...bad.map((b) => (b.sku ? `sku:${b.sku}` : '')).filter(Boolean)],
    suggestedAction: '포워더(报关行)에 정정 신고(改单) 요청. 실제 선적 수량이 1,500인지 PL·창고 출고 기록으로 확인.',
    data: { decl_no: A(cd).decl_no, rows, ci_total: ciT, decl_total: cdT }, evidence: [...src(cd, 'export-declarations'), ...src(pl, 'packing-lists'), ...src(inn(so.id, 'invoiced_as')[0], 'export-invoices')] });
}
const decls = ofType('CustomsDeclaration').map((cd) => {
  const ship = inn(cd.id, 'declared_in')[0]; const so = ship ? inn(ship, 'shipped_as')[0] : null;
  const ref = so ? E.get(`refund:${so.slice(3)}`) : null;
  const refAttrs = ref ? A(ref.id) : {};
  return { cd: cd.id, so, export_date: A(cd.id).export_date as string, refund: ref?.id ?? null, received: refAttrs.status === 'received', refund_date: refAttrs.date as string | undefined, tax: String(A(cd.id).tax_treatment ?? '') };
}).filter((d) => d.so).sort((a, b) => a.export_date.localeCompare(b.export_date));
for (const d of decls) {
  if (d.received) continue;
  const laterPaid = decls.filter((x) => x.export_date > d.export_date && x.received);
  const age = days(d.export_date, TODAY);
  if (!laterPaid.length && age < 50) continue;
  const id = d.so!.slice(3);
  const mis = mismatchBySo.get(id);
  add({ id: `iss:export_refund_pending:${id}`, kind: 'export_refund_pending', severity: 'high', method: 'code', role: 'finance',
    title: `${id} 出口退税 미입금 — 수출 ${d.export_date}, ${age}일 경과${mis ? ' (报关单 수량 불일치와 연관 추정)' : ''}`,
    detail: `이후 수출분(${laterPaid.map((x) => `${x.so!.slice(3)} ${x.export_date} → ${x.refund_date} 입금`).join(', ')})은 退税가 들어왔는데 이 건은 은행 입금이 없습니다.${mis ? ' 같은 건의 报关单 수량 불일치가 심사 보류 원인일 가능성이 높습니다.' : ''}`,
    entityIds: [d.so!, d.cd, ...(d.refund ? [d.refund] : []), ...(mis ? [mis] : [])],
    suggestedAction: mis ? '报关单 정정 후 세무국 退税 진행 상황 조회. 정정 완료 시점을 退税 예상일로 관리.' : '세무국 전자세무 시스템에서 退税 심사 상태 조회.',
    data: { export_date: d.export_date, age_days: age, related_issue: mis ?? null, refunded_later: laterPaid.map((x) => ({ so: x.so!.slice(3), export_date: x.export_date, refund_date: x.refund_date })) },
    evidence: [...src(d.cd, 'export-declarations'), ...(d.refund ? src(d.refund) : []), ...laterPaid.flatMap((x) => src(x.refund!, 'bank')).slice(0, 2)] });
}

// ---------------------------------------------------------------- 6. 바이어 잔여 유통기한
for (const so of ofType('SalesOrder')) {
  const id = so.id.slice(3), cus = out(so.id, 'sold_to')[0], ca = A(cus);
  const minDays = num(ca.min_remaining_shelf_life_days) ?? (num(ca.min_remaining_shelf_life_months) ?? 0) * 30;
  const pl = plOf(so.id);
  if (!minDays || !pl || !E.has(pl)) continue;
  const ship = shipOf(so.id);
  const arrive = (A(ship ?? '').eta as string) ?? (A(ship ?? '').etd as string) ?? (A(so.id).etd as string) ?? null;
  if (!arrive) continue;
  const bad = ((A(pl).lines as Record<string, unknown>[]) ?? []).map((l) => ({ sku: skuCode(String(l.description ?? '')), name: String(l.description ?? ''), lot: String(l.batch_lot ?? l.lot ?? ''), expiry: String(l.expiry ?? ''), qty: num(l.qty) }))
    .filter((l) => l.expiry && days(arrive, l.expiry) < minDays).map((l) => ({ ...l, remaining_days: days(arrive, l.expiry) }));
  if (!bad.length) continue;
  const rule = rulesOf(cus).find((r) => /유통기한/.test(r.name));
  add({ id: `iss:shelf_life_violation:${id}`, kind: 'shelf_life_violation', severity: 'high', method: 'code', role: 'sourcing',
    title: `${id} (${E.get(cus)?.name}) 잔여 유통기한 미달 LOT 배정 — ${[...new Set(bad.map((b) => b.lot))].join(', ')} (${bad.map((b) => b.sku ?? b.name).join('·')})`,
    detail: `바이어 요구: 입고 시점 잔여 ${Math.round(minDays / 30)}개월 이상. 입고(도착) ${arrive} 기준 ${bad.map((b) => `${b.sku ?? b.name} LOT ${b.lot} 유통기한 ${b.expiry} → 잔여 ${Math.round(b.remaining_days / 30)}개월`).join(', ')}. 반품·재선적 리스크가 있습니다.`,
    entityIds: [so.id, cus, ...bad.map((b) => `lot:${b.lot}`), ...bad.map((b) => (b.sku ? `sku:${b.sku}` : '')), ...(rule ? [rule.id] : [])].filter((x, i, a) => x && a.indexOf(x) === i),
    suggestedAction: '바이어와 반품·교환 조건 협의, 대체 LOT(HM2610B 등) 재선적 검토. 이후 LOT 배정 시 바이어별 최소 유통기한 자동 점검.',
    data: { arrival: arrive, min_days: minDays, lines: bad, rule: rule?.id ?? null }, evidence: [...src(pl, 'packing-lists'), ...(rule ? src(rule.id) : []), ...src(so.id, 'chats')] });
}

// ---------------------------------------------------------------- 7. 한글 라벨·표시 보류
for (const so of ofType('SalesOrder')) {
  const st = A(so.id);
  const variants = JSON.stringify(st._variants ?? {});
  if (!(st.status === 'draft' || st.status === 'hold' || /hold/.test(variants))) continue;
  const skus = out(so.id, 'contains').filter((s) => { const a = A(s); return a.kr_label_approved === false || (Array.isArray(a.claim_flags) && a.claim_flags.length); });
  if (!skus.length) continue;
  const id = so.id.slice(3);
  const rules = [...new Set(skus.flatMap((s) => rulesOf(s).map((r) => r.id)).concat(allRules.filter((r) => /라벨|미백/.test(r.name)).map((r) => r.id)))];
  add({ id: `iss:label_compliance_hold:${id}`, kind: 'label_compliance_hold', severity: 'high', method: 'code', role: 'sourcing',
    title: `${id} 선적 보류 — 한글 라벨·표시 미확정 SKU ${skus.length}종 (${skus.map((s) => s.slice(4)).join(', ')})`,
    detail: skus.map((s) => `${s.slice(4)} ${E.get(s)?.name}: ${((A(s).claim_flags as string[]) ?? []).join(', ') || '표시 확인 필요'}${A(s).kr_label_approved === false ? ' · 한글 라벨 미승인' : ''}`).join(' / ') + `. 상태: ${st.status}${/hold/.test(variants) ? ' (바이어 대화상 hold)' : ''}.`,
    entityIds: [so.id, ...skus, ...rules], suggestedAction: "'미백' → '브라이트닝' 문구 수정 라벨 시안을 바이어에 승인 요청. 선크림은 자외선 차단 표시·책임판매업 번호 확인 후 선적.",
    data: { status: st.status, skus: skus.map((s) => ({ sku: s.slice(4), name: E.get(s)?.name, claim_flags: A(s).claim_flags ?? [], kr_label_approved: A(s).kr_label_approved ?? null })) },
    evidence: [...skus.flatMap((s) => src(s, 'chats')), ...src(so.id, 'packing-lists'), ...rules.flatMap((r) => src(r)).slice(0, 2)] });
}

// ---------------------------------------------------------------- 8. 재고 장부 vs 실사 (원본 CSV)
{
  const rel = 'inventory/库存表_2026-11-28.csv';
  const rows = fs.readFileSync(path.join(DATA, 'raw', rel), 'utf8').replace(/^﻿/, '').trim().split('\n').slice(1).map((l) => l.split(','));
  for (const r of rows) {
    const [sku, alias, lot, , , , book, actual, , note] = r;
    const diff = +actual - +book;
    if (!diff) continue;
    // 원인 후보: 같은 SKU·수량의 샘플 출고(대화·은행) 엔티티
    const cause = ofType('Shipment').find((s) => [s.name, ...((A(s.id).aliases as string[]) ?? [])].some((n) => n.includes(sku) && n.includes(String(Math.abs(diff)))));
    const rule = allRules.find((x) => /샘플/.test(x.name));
    add({ id: `iss:inventory_discrepancy:${sku}-${lot}`, kind: 'inventory_discrepancy', severity: 'warn', method: 'code', role: 'sourcing',
      title: `${sku} ${alias} (LOT ${lot}) 장부 ${book} vs 실사 ${actual} — ${diff}개`,
      detail: `재고표 장부 재고 ${book}, 실사 ${actual}${note ? ` (비고: ${note})` : ''}.` + (cause ? ` 같은 수량의 샘플 출고 기록이 있습니다: "${cause.name}" (${A(cause.id).etd ?? ''}). 샘플 출고를 장부에 올리지 않는 관행${rule ? '(지식 베이스 규칙)' : ''} 때문으로 추정됩니다.` : ''),
      entityIds: [`sku:${sku}`, `lot:${lot}`, ...(cause ? [cause.id] : []), ...(rule ? [rule.id] : [])].filter((x) => E.has(x)),
      suggestedAction: cause ? '샘플 출고분을 출고 처리(샘플비)하여 장부 조정. 앞으로 샘플도 출고 기록 남기도록 규칙 개정 제안.' : '재실사 후 차이 원인 확인.',
      data: { sku, lot, book: +book, actual: +actual, diff, cause: cause?.id ?? null },
      evidence: [{ doc: rel, quote: r.join(',') }, ...(cause ? src(cause.id) : []), ...(rule ? src(rule.id).slice(0, 1) : [])],
      question: cause ? { audience: '이서윤', prompt: `${sku} 재고 ${Math.abs(diff)}개 차이는 ${A(cause.id).etd ?? ''} 샘플 DHL 발송분이 맞나요? 맞으면 샘플 출고로 장부를 조정하겠습니다.`, options: ['맞음 — 샘플 출고로 조정', '아님 — 재실사 필요'] } : undefined });
  }
}

// ---------------------------------------------------------------- 9. 환율 기준 (은행 结汇 vs 장부 환산표)
{
  const rows: { so: string; usd: number; book: number | null; bank: number | null; cny_book: number | null; cny_bank: number | null }[] = [];
  for (const so of ofType('SalesOrder')) {
    const id = so.id.slice(3);
    const book = num(A(so.id).fx_rate_month_end_book);
    const recs = payments.filter((p) => p.direction === 'in' && p.currency === 'USD' && p.text.includes(id));
    if (!book || !recs.length) continue;
    // 입금액과 같은 금액의 结汇(USD 출금, 환율 포함)을 찾는다
    const conv = recs.map((r) => payments.find((p) => p.direction === 'out' && p.currency === 'USD' && Math.abs(p.amount - r.amount) < 0.01 && p.fx_rate && p.date >= r.date)).filter(Boolean) as typeof payments;
    if (!conv.length) continue;
    const usd = r2(conv.reduce((s, c) => s + c.amount, 0));
    const bank = r2(conv.reduce((s, c) => s + c.amount * c.fx_rate!, 0) / usd * 10000) / 10000;
    rows.push({ so: id, usd, book, bank, cny_book: r2(usd * book), cny_bank: r2(conv.reduce((s, c) => s + c.amount * c.fx_rate!, 0)) });
  }
  const differ = rows.filter((r) => r.book !== r.bank);
  if (differ.length) {
    const gap = r2(differ.reduce((s, r) => s + (r.cny_book! - r.cny_bank!), 0));
    const fxRule = allRules.find((r) => /환율/.test(r.name));
    add({ id: 'iss:fx_basis_conflict:all', kind: 'fx_basis_conflict', severity: 'warn', method: 'code', role: 'finance',
      title: `환율 기준 불일치 — 장부(월말) vs 은행 结汇(결제일), ${differ.length}건 CNY ${fmt(gap)} 차이`,
      detail: `이서윤 환산표는 월말 환율, 실제 结汇는 결제일 은행 환율입니다. 같은 입금액을 두 기준으로 환산하면 ${differ.length}건 합계 CNY ${fmt(gap)} 차이가 납니다.${fxRule ? ' 대표는 결제일 환율로 보고, 세관 신고는 월초 고시 환율이라 기준이 셋입니다(지식 베이스 규칙).' : ''} 회계 기준 확정이 필요합니다.`,
      entityIds: [...differ.map((r) => `so:${r.so}`), ...(fxRule ? [fxRule.id] : [])], suggestedAction: '장부 기준(월말)을 회계 정책으로 확정하고, 结汇 차액은 환차손익으로 분리 기록. 报关单 환율은 별도 열로 병기.',
      data: { rows, gap_cny: gap, rule: fxRule?.id ?? null },
      evidence: [{ doc: 'inventory/매출환산표_이서윤.csv', quote: '적용환율(월말 장부 기준)' }, ...src(fxRule?.id ?? '').slice(0, 2), { doc: 'bank/外币账户流水_USD_2026-09_11.csv', quote: '结汇 (USD→CNY @…)' }],
      question: { audience: '대표', prompt: '회계 장부 환율 기준을 무엇으로 확정할까요? (현재 장부=월말, 대표 관리=결제일 은행 환율, 报关单=월초 고시)', options: ['월말 환율(현행 장부)', '결제일 은행 환율', '월초 海关 고시 환율'] } });
  }
}

// ---------------------------------------------------------------- 10. 2단계 병합에서 넘어온 표기 불일치
{
  const qs = db.select().from(schema.questions).where(eq(schema.questions.stage, 2)).all();
  const sup = qs.filter((q) => q.kind === 'entity_merge');
  if (sup.length) add({ id: 'iss:entity_alias_merge:suppliers', kind: 'entity_alias_merge', severity: 'warn', method: 'code', role: 'finance',
    title: `공급사 표기 불일치 ${sup.length}곳 — 은행 수취인명이 발票 법인명과 다름 (지급 대상 확인)`,
    detail: sup.map((q) => q.prompt.split('.')[0]).join(' / '), entityIds: sup.map((q) => String((q.context as Record<string, unknown>)?.entity_id)),
    suggestedAction: '이서윤이 각 계좌가 공급사 법인 명의인지 확인 후 병합 승인. 확인 전까지 해당 계좌로의 신규 지급은 승인 필요.',
    data: { questions: sup.map((q) => q.id) }, evidence: sup.flatMap((q) => (((q.context as Record<string, unknown>)?.forms as { form: string; docs: string[] }[]) ?? []).map((f) => ({ doc: f.docs[0], quote: f.form }))) });
  const sku = qs.find((q) => q.kind === 'sku_mapping');
  if (sku) add({ id: 'iss:entity_alias_merge:sku-names', kind: 'entity_alias_merge', severity: 'info', method: 'code', role: 'sourcing',
    title: '품명 표기 불일치 — 중문 발票·영문 CI·한글 약칭이 서로 달라 SKU 매핑 필요', detail: sku.prompt,
    entityIds: ofType('SKU').map((s) => s.id), suggestedAction: '刘洋이 품목 표기 대조표(위키 용어집)를 검수·승인. 이후 서류 작성 시 대조표 기준으로 품명 자동 변환.',
    data: { question: sku.id, wiki: 'wiki:glossary-sku-names' }, evidence: [{ doc: 'inventory/库存表_2026-11-28.csv', quote: 'SKU,品名(약칭)' }, ...src('sku:Y01').slice(0, 3)] });
}

// ---------------------------------------------------------------- B. LLM 검토: 대화·메모 속 기한·약속
async function llmReview() {
  const exs = fs.readdirSync(path.join(DATA, 'extractions')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(fs.readFileSync(path.join(DATA, 'extractions', f), 'utf8')));
  const obs = exs.filter((x) => ['chat', 'memo'].includes(x.kind)).flatMap((x) => x.result.observations.map((o: { kind: string; text: string; evidence?: string }) => ({ doc: x.path, ...o }))).map((o, i) => ({ oid: `o${i + 1}`, ...o }));
  const timeline = [
    ...ofType('PurchaseOrder').map((po) => `${po.id} ${E.get(out(po.id, 'placed_with')[0])?.name ?? ''} | 발주 ${A(po.id).order_date ?? '?'} | 합계 ${A(po.id).total_incl_tax ?? '?'} | 발票 ${inn(po.id, 'covers')[0] ? `${A(inn(po.id, 'covers')[0]).issue_date} 발행` : '없음'} | 지급: ${payments.filter((p) => p.direction === 'out' && p.text.includes(po.id.slice(3))).map((p) => `${p.date} ${p.amount}`).join(', ') || '없음'} | 공급사 조건: ${A(out(po.id, 'placed_with')[0] ?? '').payment_terms ?? '?'}`),
    ...ofType('SalesOrder').map((so) => `${so.id} ${E.get(out(so.id, 'sold_to')[0])?.name ?? ''} | 상태 ${A(so.id).status ?? '?'} | B/L ${blDate(so.id) ?? '미선적'} | 입금: ${payments.filter((p) => p.direction === 'in' && p.text.includes(so.id.slice(3))).map((p) => `${p.date} ${p.amount}`).join(', ') || '없음'}`),
  ];
  const ruleLines = allRules.map((r) => `${r.id} | ${A(r.id).severity} | ${A(r.id).statement}`);
  const system = `당신은 FDE agent의 "교차 검증 검토자"입니다. 코드 대조가 이미 찾은 이슈 목록을 받고, 대화·메모 관찰과 거래 타임라인, 업무 규칙을 비교해 **코드가 놓친 이슈만** 추가로 찾습니다. 기준일 ${TODAY}.
중점: ① 공급사 잔금 기한 위반(이미 지난 것)과 임박(기준일 이후 7일 이내) ② 대화에서 약속·경고된 사항(단가 인상 경고 등) ③ 구조화 데이터에 안 보이는 리스크.
원칙: 근거가 되는 관찰 ID(evidence)를 반드시 붙이고, 이미 있는 이슈와 같은 내용은 내지 않습니다. 최대 6건. 추측성 이슈는 severity=info.
kind는 다음 중 하나: entity_alias_merge, amount_mismatch, tolerable_variance, customs_doc_mismatch, export_refund_pending, missing_fapiao, receivable_overdue, deadline_breach, shelf_life_violation, label_compliance_hold, inventory_discrepancy, fx_basis_conflict.
severity: info | warn | high. role: finance | sourcing. entity_ids는 타임라인·규칙에 나온 ID(po:/so:/sup:/cus:/rule:)만.`;
  const user = `## 이미 찾은 이슈\n${issues.map((i) => `- [${i.kind}] ${i.title}`).join('\n')}\n\n## 업무 규칙(지식 베이스)\n${ruleLines.join('\n')}\n\n## 거래 타임라인\n${timeline.join('\n')}\n\n## 대화·메모 관찰\n${obs.map((o) => `${o.oid} | ${o.doc.split('/')[1]} | ${o.text}`).join('\n')}`;
  const schemaDef = { type: 'object', required: ['issues'], properties: { issues: { type: 'array', items: { type: 'object', required: ['key', 'kind', 'severity', 'role', 'title', 'detail', 'entity_ids', 'evidence', 'suggested_action'], properties: {
    key: { type: 'string', description: '영문 소문자-하이픈 식별자' }, kind: { type: 'string' }, severity: { type: 'string', enum: ['info', 'warn', 'high'] }, role: { type: 'string', enum: ['finance', 'sourcing'] },
    title: { type: 'string' }, detail: { type: 'string' }, entity_ids: { type: 'array', items: { type: 'string' } }, evidence: { type: 'array', items: { type: 'string' } }, suggested_action: { type: 'string' },
    question: { type: 'string' }, audience: { type: 'string' } } } } } };
  const res = await S.call<{ issues: unknown }>('review', system, user, schemaDef);
  const byOid = new Map(obs.map((o) => [o.oid, o]));
  for (const x of arr<{ key: string; kind: string; severity: Issue['severity']; role: Issue['role']; title: string; detail: string; entity_ids: string[]; evidence: string[]; suggested_action: string; question?: string; audience?: string }>(res.issues)) {
    const evs = arr<string>(x.evidence).map((o) => byOid.get(o)).filter(Boolean).map((o) => ({ doc: o!.doc, quote: o!.evidence ?? o!.text }));
    // 같은 종류·같은 거래(po/so)의 코드 이슈가 있으면 별도 이슈 대신 "대화 확인" 보강으로 합친다
    const deal = arr<string>(x.entity_ids).filter((id) => /^(po|so):/.test(id));
    const twin = issues.find((i) => i.method === 'code' && i.kind === x.kind && i.entityIds.some((id) => deal.includes(id)));
    if (twin) { twin.detail += ` [대화 확인] ${x.detail}`; twin.evidence = dedupeEv([...twin.evidence, ...evs]); twin.data = { ...(twin.data ?? {}), llm_note: x.title }; continue; }
    add({ id: `iss:${x.kind}:${x.key}`.slice(0, 64), kind: x.kind, severity: x.severity, role: x.role, method: 'llm', title: x.title, detail: x.detail,
      entityIds: arr<string>(x.entity_ids).filter((id) => E.has(id)), suggestedAction: x.suggested_action,
      evidence: evs,
      question: x.question ? { prompt: x.question, options: ['확인', '해당 없음'], audience: x.audience ?? '대표' } : undefined });
  }
}

// ---------------------------------------------------------------- 기록
async function main() {
  const nCode = issues.length;
  await llmReview();
  const SEV = { high: 0, warn: 1, info: 2 };
  issues.sort((a, b) => SEV[a.severity] - SEV[b.severity]);
  const runId = `validate-${NOW}`;
  db.transaction((tx) => {
    tx.delete(schema.provenance).where(eq(schema.provenance.targetKind, 'issue')).run();
    tx.delete(schema.questions).where(eq(schema.questions.stage, 3)).run();
    tx.delete(schema.issues).run();
    tx.delete(schema.runEvents).where(like(schema.runEvents.runId, 'validate-%')).run();
    for (const i of issues) {
      tx.insert(schema.issues).values({ id: i.id, kind: i.kind, severity: i.severity, title: i.title, detail: i.detail, entityIds: [...new Set(i.entityIds)], status: i.question ? 'asked' : 'open', suggestedAction: i.suggestedAction, method: i.method, data: i.data ?? {}, role: i.role, createdAt: NOW }).run();
      for (const e of i.evidence) if (e.doc) tx.insert(schema.provenance).values({ targetKind: 'issue', targetId: i.id, documentId: `doc:${e.doc}`, quote: e.quote?.slice(0, 500) ?? null }).onConflictDoNothing().run();
      if (i.question) tx.insert(schema.questions).values({ id: `q:${i.id.slice(4)}`.slice(0, 64), issueId: i.id, kind: 'issue_check', stage: 3, audience: i.question.audience, prompt: i.question.prompt, options: i.question.options, context: { issue: i.id }, status: 'open', createdAt: NOW }).run();
    }
    // 2단계 질문을 표기 불일치 이슈에 연결
    for (const i of issues.filter((x) => x.kind === 'entity_alias_merge')) for (const q of ([...(((i.data?.questions as string[]) ?? [])), i.data?.question].filter(Boolean) as string[])) tx.update(schema.questions).set({ issueId: i.id }).where(eq(schema.questions.id, q)).run();
    let seq = 0;
    const ev = (type: string, payload: Record<string, unknown>) => tx.insert(schema.runEvents).values({ runId, seq: seq++, ts: NOW, type, payload }).run();
    ev('stage_start', { stage: 3, checks: 9 });
    for (const i of issues) ev('issue', { issue_id: i.id, kind: i.kind, severity: i.severity, method: i.method, title: i.title });
    for (const l of S.logs) ev('llm_call', l as unknown as Record<string, unknown>);
    ev('stage_done', { stage: 3, issues: issues.length, code: nCode, llm: issues.length - nCode });
  });
  const by = (k: keyof Issue) => issues.reduce<Record<string, number>>((m, i) => ((m[String(i[k])] = (m[String(i[k])] ?? 0) + 1), m), {});
  fs.writeFileSync(path.join(DATA, 'pipeline/validate.json'), JSON.stringify({ stage: 3, run_at: NOW, today: TODAY, llm: S.logs, total: issues.length, by_kind: by('kind'), by_severity: by('severity'), by_method: by('method'), issues: issues.map((i) => ({ id: i.id, kind: i.kind, severity: i.severity, method: i.method, title: i.title })) }, null, 2));
  for (const i of issues) console.log(`${i.severity.padEnd(4)} ${i.method.padEnd(4)} ${i.kind.padEnd(22)} ${i.title}`);
  console.log(`이슈 ${issues.length} (코드 ${nCode}, LLM ${issues.length - nCode}) · 질문 ${issues.filter((i) => i.question).length}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
