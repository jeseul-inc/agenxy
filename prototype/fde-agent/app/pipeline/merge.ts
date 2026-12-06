// 2단계: 엔티티 병합 — 문서별 후보(extractions/*.json) → 정규화된 entities / relations / provenance + 질문(questions)
// 사용: npx tsx --env-file=../.env.local pipeline/merge.ts [--force-llm] [--dry]
//
// 방식 (코드 우선, 애매한 것만 LLM, 그래도 애매하면 사람에게 질문)
//  A. 코드: 번호·코드가 있는 타입은 정규식 키로 확정 병합
//     PO/SO/CI/PL/发票/报关单/B/L·AWB/LOT/SKU 코드/은행 거래 행/出口退税 입금
//  B. LLM(결과 캐시 → 재실행 시 재생):
//     ① parties  거래처·직원·포워더 표기 군집(간체·영문·위챗 닉네임·은행 영문·약칭)
//     ② skus     키 없는 품명(중/영/한/약칭) → SKU 코드 매핑
//     ③ records  키 없는 언급("9月订单", "12월 건", 채팅 속 송금) → 기준 레코드 연결
//  C. 질문: 은행 수취인명 ≠ 발票 법인명인 공급사(지급 대상 확인), SKU 매핑표 검수, 신뢰도 낮은 연결
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import YAML from 'yaml';
import { eq, like, inArray } from 'drizzle-orm';
import { getProvider } from './llm';
import { db, schema } from '../db/client';

const ROOT = path.join(process.cwd(), '..');
const DATA = path.join(ROOT, 'data/hanwi-trading');
const EXDIR = path.join(DATA, 'extractions');
const OUTDIR = path.join(DATA, 'pipeline');
const CACHE = path.join(OUTDIR, 'merge-llm');
fs.mkdirSync(CACHE, { recursive: true });

const args = process.argv.slice(2);
const FORCE_LLM = args.includes('--force-llm');
const DRY = args.includes('--dry');
const provider = getProvider();
const ontology = YAML.parse(fs.readFileSync(path.join(ROOT, 'ontology/ontology.yaml'), 'utf8'));
const NOW = new Date().toISOString();

// ---------------------------------------------------------------- 후보 적재
type Cand = { cid: string; doc: string; kind: string; ref: string; type: string; name: string; aliases: string[]; attrs: Record<string, unknown>; evidence: string; confidence: number };
type RawRel = { doc: string; from: string; type: string; to: string; evidence: string };

const exs = fs.readdirSync(EXDIR).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(fs.readFileSync(path.join(EXDIR, f), 'utf8')));
const cands: Cand[] = [];
const rawRels: RawRel[] = [];
const nfkc = (s: string) => s.normalize('NFKC').replace(/\s+/g, ' ').trim();
const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && !!x.trim()).map(nfkc) : []);
for (const ex of exs) {
  for (const e of ex.result.entities) {
    cands.push({
      cid: `${ex.path}#${e.ref}`, doc: ex.path, kind: ex.kind, ref: e.ref, type: e.type, name: nfkc(String(e.name ?? '')),
      aliases: strs(e.aliases), attrs: (e.attrs && typeof e.attrs === 'object' ? e.attrs : {}) as Record<string, unknown>,
      evidence: String(e.evidence ?? ''), confidence: typeof e.confidence === 'number' ? e.confidence : 0.7,
    });
  }
  for (const r of ex.result.relations) rawRels.push({ doc: ex.path, from: `${ex.path}#${r.from_ref}`, type: r.type, to: `${ex.path}#${r.to_ref}`, evidence: String(r.evidence ?? '') });
}
const candById = new Map(cands.map((c) => [c.cid, c]));
const ENTITY_TYPES = Object.keys(ontology.entity_types);

// ---------------------------------------------------------------- A. 코드 키
const KEY_ATTRS = ['lot_no', 'invoice_no', 'fapiao_no', 'decl_no', 'bl_no', 'ref_invoice_no'];
const keyText = (c: Cand) => [c.name, ...c.aliases, ...KEY_ATTRS.map((k) => c.attrs[k]).filter((v) => typeof v === 'string')].join(' ');
const num = (v: unknown) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' && !isNaN(+v) ? +v : null);

function codeKey(c: Cand): string | null {
  const t = keyText(c);
  const m = (re: RegExp) => t.match(re);
  switch (c.type) {
    case 'SKU': { const x = m(/(?<![A-Z0-9])([YHCF]0[1-9])(?![0-9])/); return x && `sku:${x[1]}`; }
    case 'Batch': { const x = m(/(?<![A-Z])([A-Z]{2}\d{4}[A-Z]?)(?![A-Z0-9])/); return x && `lot:${x[1]}`; }
    case 'PurchaseOrder': { const x = m(/(?:PO|HW)-(\d{4}-[A-Z])(?![A-Z0-9])/); return x && `po:PO-${x[1]}`; }
    case 'SalesOrder': { const x = m(/SO-(\d{4}-[A-Z])(?![A-Z0-9])/); return x && `so:SO-${x[1]}`; }
    case 'SalesInvoice': { const x = m(/HW-CI-(\d{4}-[A-Z])/); return x && `ci:HW-CI-${x[1]}`; }
    case 'PackingList': { const x = m(/HW-CI-(\d{4}-[A-Z])/); return x && `pl:HW-CI-${x[1]}`; }
    case 'Invoice': { const x = m(/(?<!\d)(\d{12})(?!\d)/); return x && `fp:${x[1]}`; }
    case 'CustomsDeclaration': { const x = m(/(?<!\d)(\d{18})(?!\d)/); return x && `cd:${x[1]}`; }
    case 'Shipment': { const x = m(/(?<![A-Z])([A-Z]{4}\d{10})(?!\d)/) ?? m(/AWB\s*(\d{3}-\d{8})/); return x && `shp:${x[1].startsWith('AWB') ? x[1] : x[1]}`; }
    case 'TaxRefund': { if (c.kind !== 'bank') return null; const x = m(/SO-(\d{4}-[A-Z])/); return x && `refund:SO-${x[1]}`; }
    case 'Payment': {
      if (c.kind !== 'bank') return null; // 은행 거래 행만 기준 레코드. 대화 속 송금 언급은 LLM이 연결
      const a = c.attrs; const amt = num(a.amount);
      if (!a.date || amt === null) return null;
      return `pay:${a.account ?? a.currency}:${a.date}:${a.direction}:${amt.toFixed(2)}`;
    }
  }
  return null;
}

type Cluster = { id: string; type: string; name: string; members: string[]; method: 'code' | 'code-prefix' | 'llm' | 'singleton'; confidence: number; reason?: string; extra?: Record<string, unknown> };
const clusters = new Map<string, Cluster>();
const canonOf = new Map<string, string>(); // cid → cluster id
const linkConf = new Map<string, number>(); // cid → 병합 판단 신뢰도(코드 키 0.98, LOT 접미사 보정 0.9, LLM은 LLM 값)
const unresolved: { cid: string; type: string; name: string; reason: string }[] = [];
function assign(cid: string, id: string, type: string, method: Cluster['method'], confidence: number, reason?: string) {
  let cl = clusters.get(id);
  if (!cl) { cl = { id, type, name: id.split(':').slice(1).join(':'), members: [], method, confidence, reason }; clusters.set(id, cl); }
  else if (method === 'llm' && cl.method !== 'llm') { /* 코드 클러스터에 LLM 연결이 붙는 경우: 클러스터 방식은 유지 */ }
  cl.members.push(cid);
  canonOf.set(cid, id);
  linkConf.set(cid, confidence);
}

const PARTY_TYPES = ['Supplier', 'Customer', 'Employee', 'Forwarder'];
const RECORD_TYPES = ['PurchaseOrder', 'SalesOrder', 'SalesInvoice', 'PackingList', 'Invoice', 'CustomsDeclaration', 'Shipment', 'TaxRefund', 'Payment'];
const pending = { parties: [] as Cand[], skus: [] as Cand[], records: [] as Cand[] };

const keyed = new Map<string, string>();
for (const c of cands) {
  if (!ENTITY_TYPES.includes(c.type)) { unresolved.push({ cid: c.cid, type: c.type, name: c.name, reason: `온톨로지에 없는 타입(${c.type})` }); continue; }
  const k = codeKey(c);
  if (k) { keyed.set(c.cid, k); continue; }
  if (PARTY_TYPES.includes(c.type)) pending.parties.push(c);
  else if (c.type === 'SKU') pending.skus.push(c);
  else if (RECORD_TYPES.includes(c.type)) pending.records.push(c);
  else if (c.type === 'Batch') unresolved.push({ cid: c.cid, type: c.type, name: c.name, reason: 'LOT 번호 없음' });
  else assign(c.cid, `${c.type.toLowerCase()}:${crypto.createHash('sha1').update(c.cid).digest('hex').slice(0, 10)}`, c.type, 'singleton', c.confidence);
}
// LOT 접미사 보정: 'HM2403' 처럼 접미사 없는 LOT는 같은 접두사의 LOT가 정확히 하나면 그것으로 본다
const lotKeys = new Set([...keyed.values()].filter((k) => k.startsWith('lot:')));
for (const [cid, k] of keyed) {
  let method: Cluster['method'] = 'code', conf = 0.98;
  let key = k;
  if (k.startsWith('lot:') && /\d$/.test(k)) {
    const sib = [...lotKeys].filter((x) => x !== k && x.startsWith(k) && x.length === k.length + 1);
    if (sib.length === 1) { key = sib[0]; method = 'code-prefix'; conf = 0.9; }
  }
  const c = candById.get(cid)!;
  assign(cid, key, c.type, method, conf, method === 'code-prefix' ? `${k.slice(4)} → ${key.slice(4)} (접미사 없는 LOT 표기, 같은 접두사 LOT 1개)` : undefined);
  if (method === 'code-prefix') clusters.get(key)!.method = clusters.get(key)!.method === 'code' ? 'code' : method;
}
const prefixFixed = [...keyed].filter(([cid, k]) => canonOf.get(cid) !== k).map(([cid, k]) => ({ cid, from: k, to: canonOf.get(cid)! }));

// ---------------------------------------------------------------- LLM 공통
type LlmLog = { group: string; model: string; cached: boolean; ms: number; usage?: { input_tokens: number; output_tokens: number } };
const llmLogs: LlmLog[] = [];
async function llm<T>(group: string, system: string, user: string, toolSchema: Record<string, unknown>): Promise<T> {
  const hash = crypto.createHash('sha256').update(provider.id + system + user + JSON.stringify(toolSchema)).digest('hex').slice(0, 16);
  const file = path.join(CACHE, `${group}.json`);
  if (!FORCE_LLM && fs.existsSync(file)) {
    const c = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (c.hash === hash) { llmLogs.push({ group, model: c.model, cached: true, ms: 0, usage: c.usage }); return c.output as T; }
  }
  const t0 = Date.now();
  let lastErr: Error | null = null;
  for (let i = 0; i < 2; i++) {
    try {
      const res = await provider.extract({
        tier: 'strong', system, maxTokens: 32000,
        parts: [{ type: 'text', text: user + '\n\n반드시 submit 도구를 호출해 결과를 제출하세요(텍스트 답변 금지).' }],
        tool: { name: 'submit', description: '판단 결과를 제출한다.', schema: toolSchema },
      });
      if (res.stopReason === 'max_tokens' || res.stopReason === 'length') throw new Error('출력 잘림');
      const output = res.input as T;
      fs.writeFileSync(file, JSON.stringify({ group, hash, provider: provider.id, model: res.model, usage: res.usage, at: NOW, ms: Date.now() - t0, output }, null, 2));
      llmLogs.push({ group, model: res.model, cached: false, ms: Date.now() - t0, usage: res.usage });
      return output;
    } catch (e) { lastErr = e as Error; console.warn(`  ↻ LLM ${group} 시도 ${i + 1} 실패: ${lastErr.message}`); }
  }
  throw lastErr!;
}
const arr = <T>(v: unknown): T[] => { if (typeof v === 'string') { try { v = JSON.parse(v); } catch { return []; } } return Array.isArray(v) ? (v as T[]) : []; };
const short = (s: string, n = 160) => (s.length > n ? s.slice(0, n) + '…' : s);
const attrHint = (a: Record<string, unknown>, keys?: string[]) =>
  Object.entries(a).filter(([k, v]) => v !== null && v !== undefined && v !== '' && k !== 'aliases' && (!keys || keys.includes(k)) && typeof v !== 'object').map(([k, v]) => `${k}=${v}`).join(', ');
// 후보의 같은 문서 내 이웃(관계) — 판단 근거로 제공
const neighbors = new Map<string, string[]>();
for (const r of rawRels) {
  const f = candById.get(r.from), t = candById.get(r.to);
  if (!f || !t) continue;
  (neighbors.get(r.from) ?? neighbors.set(r.from, []).get(r.from)!).push(`${r.type}→${t.type}:${t.name}`);
  (neighbors.get(r.to) ?? neighbors.set(r.to, []).get(r.to)!).push(`${f.type}:${f.name}→${r.type}`);
}
const nb = (cid: string, n = 4) => (neighbors.get(cid) ?? []).slice(0, n).join('; ');

// 같은 표기(타입+이름+별칭)는 하나의 "표기 변형"으로 묶어서 LLM에 준다
type Variant = { vid: string; type: string; name: string; aliases: string[]; members: Cand[] };
function variants(list: Cand[], norm: (s: string) => string = (s) => s): Variant[] {
  const m = new Map<string, Variant>();
  for (const c of list) {
    const al = [...new Set(c.aliases.map(norm).filter((a) => a !== norm(c.name)))].sort();
    const k = `${c.type}|${norm(c.name)}|${al.join('|')}`;
    if (!m.has(k)) m.set(k, { vid: `v${m.size + 1}`, type: c.type, name: norm(c.name), aliases: al, members: [] });
    m.get(k)!.members.push(c);
  }
  return [...m.values()];
}
const COMPANY_CTX = `고객사: 한웨이 트레이딩(상하이) / 上海汉蔚贸易有限公司 — 중국 법인(한국인 대표). 중국 공급사에서 화장품을 매입(CNY, 增值税发票)해 한국 바이어에게 수출(USD).
직원: 박도현(대표, 한국인, 위챗에서 '朴总'), 이서윤(재무·총무, 한국인, 급여 이체 표기 'LEE SEOYUN'), 刘洋(류양, 소싱·물류, 중국인).`;

// ---------------------------------------------------------------- B① parties
async function resolveParties() {
  const vs = variants(pending.parties);
  if (!vs.length) return { vs, out: { clusters: [], excluded: [] } };
  const lines = vs.map((v) => {
    const docs = [...new Set(v.members.map((c) => c.doc))];
    const ev = v.members.slice(0, 2).map((c) => short(c.evidence, 120)).join(' / ');
    const at = attrHint(Object.assign({}, ...v.members.map((c) => c.attrs)), ['payment_terms', 'currency', 'contact', 'title', 'nationality', 'license_no']);
    return `${v.vid} | ${v.type} | ${v.name}${v.aliases.length ? ` | 별칭: ${v.aliases.join(', ')}` : ''} | 문서(${v.members.length}회): ${docs.join(', ')} | 속성: ${at} | 근거: ${ev} | 이웃: ${nb(v.members[0].cid, 3)}`;
  });
  const system = `당신은 FDE agent의 "엔티티 병합기"입니다. 여러 문서에서 따로 추출된 거래처·직원·포워더의 표기 변형을 실제 대상 단위로 묶습니다.
${COMPANY_CTX}
원칙:
- 같은 실체로 볼 근거(같은 거래번호·금액·계좌 거래, 상호의 번역/약칭 관계, 대화방 상대, 담당자 닉네임)가 있을 때만 묶습니다.
- 한 클러스터에는 같은 타입만 넣습니다. 자사(한웨이 트레이딩)·은행·정부기관·물업 등 거래처가 아닌 대상, 혹은 타입이 틀린 언급(예: 바이어 측 담당자를 Employee로 잘못 추출)은 excluded로 뺍니다.
- id는 접두사(sup:/cus:/emp:/fwd:) + 영문 소문자 slug(예: sup:yueyan, cus:allday-beauty, emp:park-dohyun, fwd:yuanhang).
- name은 화면 표시용 대표 표기: 공급사는 "약칭 (법인 정식명)" 예) "悦颜 (广州悦颜生物科技有限公司)", 바이어는 한글 상호, 직원은 한글 이름.
- confidence: 0~1. 근거가 직접적이면 0.9 이상, 번역·추정에만 의존하면 0.6~0.85.
- ask_human=true: 근거가 약하거나, 서로 다른 실체일 가능성이 남아 있어 사람이 확인해야 할 때. question에는 사람에게 물을 한국어 질문(무엇과 무엇이 같은지, 왜 묻는지), audience에는 답할 사람(대표 | 이서윤 | 刘洋 | 동행 담당자).`;
  const user = `표기 변형 목록 (${vs.length}개):\n${lines.join('\n')}`;
  const schemaDef = {
    type: 'object', required: ['clusters', 'excluded'],
    properties: {
      clusters: { type: 'array', items: { type: 'object', required: ['id', 'type', 'name', 'members', 'confidence', 'reason', 'ask_human'], properties: {
        id: { type: 'string' }, type: { type: 'string' }, name: { type: 'string' }, legal_name: { type: 'string' },
        members: { type: 'array', items: { type: 'string' } }, confidence: { type: 'number' }, reason: { type: 'string' },
        ask_human: { type: 'boolean' }, question: { type: 'string' }, audience: { type: 'string' } } } },
      excluded: { type: 'array', items: { type: 'object', required: ['vid', 'reason'], properties: { vid: { type: 'string' }, reason: { type: 'string' } } } },
    },
  };
  const out = await llm<{ clusters: unknown; excluded: unknown }>('parties', system, user, schemaDef);
  return { vs, out };
}

// ---------------------------------------------------------------- B② skus
const skuNorm = (s: string) => nfkc(s).replace(/^\*化妆品\*/, '').replace(/^化妆品[—\-－]/, '').trim();
async function resolveSkus() {
  const vs = variants(pending.skus, skuNorm);
  const master = new Map<string, Cand[]>();
  for (const [cid, k] of keyed) if (k.startsWith('sku:')) (master.get(k) ?? master.set(k, []).get(k)!).push(candById.get(cid)!);
  const masterLines = [...master].sort().map(([k, cs]) => {
    const names = [...new Set(cs.flatMap((c) => [c.name, ...c.aliases]))].join(', ');
    return `${k.slice(4)} | 표기: ${names} | ${attrHint(Object.assign({}, ...cs.map((c) => c.attrs)), ['alias_short', 'name_ko', 'name_zh', 'name_en', 'spec'])}`;
  });
  // LOT ↔ 품명 단서: 재고표(코드·약칭·LOT)와 패킹리스트(LOT·영문 품명)
  const inv = fs.readFileSync(path.join(DATA, 'raw/inventory/库存表_2026-11-28.csv'), 'utf8').replace(/^﻿/, '').split('\n').slice(1).filter(Boolean).map((l) => l.split(',').slice(0, 4).join(','));
  const plHints = [...new Set(cands.filter((c) => c.type === 'Batch' && /\(/.test(c.name)).map((c) => c.name))];
  const lines = vs.map((v) => {
    const docs = [...new Set(v.members.map((c) => c.doc))];
    const at = attrHint(Object.assign({}, ...v.members.map((c) => c.attrs)), ['spec', 'unit_price_usd', 'unit_cost_cny', 'hs_code', 'name_ko', 'name_zh', 'name_en']);
    return `${v.vid} | ${v.name}${v.aliases.length ? ` | 별칭: ${v.aliases.join(', ')}` : ''} | 문서(${v.members.length}회): ${docs.slice(0, 4).join(', ')}${docs.length > 4 ? ' 외' : ''} | ${at} | 근거: ${short(v.members[0].evidence, 100)}`;
  });
  const system = `당신은 FDE agent의 "품목(SKU) 매핑기"입니다. 발票(중문)·CI/PL(영문)·대화(한국어/중문 약칭)에 흩어진 품명을 사내 SKU 코드(재고표 기준)에 매핑합니다.
${COMPANY_CTX}
SKU 코드 체계(재고표): Y=悦颜(스킨케어), H=花沐(마스크팩), C=彩韵(색조), F=芳泽(선케어·바디·헤어). 번호는 공급사별 품목 순번.
원칙:
- 품목 종류와 규격(ml/g/매수)이 맞아야 같은 SKU입니다. 재고표 LOT↔코드, 패킹리스트 LOT↔영문 품명을 교차 근거로 쓰세요.
- 재고표에 없는 품목이면 code를 "NEW:<영문 소문자 slug>"로 새로 만듭니다(예: NEW:eyeshadow-palette). 같은 신규 품목에는 같은 slug.
- 특정 품목을 가리키지 않는 모호한 언급(예: "에센스", "精华", "花沐 마스크 (두 종류)")은 code=null, reason에 이유.
- skus에는 매핑에 등장한 모든 코드의 정식 품명을 채웁니다: name_ko(한국어 정식명+규격, 예: "히알루론산 에센스 30ml"), name_zh, name_en, alias_short(재고표 약칭), spec.`;
  const user = `## 재고표 (SKU,약칭,LOT,유통기한)\n${inv.join('\n')}\n\n## 패킹리스트 LOT 단서\n${plHints.join('\n')}\n\n## 코드가 이미 확인된 SKU 표기\n${masterLines.join('\n')}\n\n## 매핑할 품명 표기 (${vs.length}개)\n${lines.join('\n')}`;
  const schemaDef = {
    type: 'object', required: ['skus', 'mappings'],
    properties: {
      skus: { type: 'array', items: { type: 'object', required: ['code', 'name_ko'], properties: { code: { type: 'string' }, name_ko: { type: 'string' }, name_zh: { type: 'string' }, name_en: { type: 'string' }, alias_short: { type: 'string' }, spec: { type: 'string' } } } },
      mappings: { type: 'array', items: { type: 'object', required: ['vid', 'code', 'confidence', 'reason'], properties: { vid: { type: 'string' }, code: { type: ['string', 'null'] }, confidence: { type: 'number' }, reason: { type: 'string' } } } },
    },
  };
  const out = await llm<{ skus: unknown; mappings: unknown }>('skus', system, user, schemaDef);
  return { vs, out };
}

// ---------------------------------------------------------------- B③ records
async function resolveRecords() {
  const list = pending.records.map((c, i) => ({ rid: `r${i + 1}`, c }));
  if (!list.length) return { list, out: { links: [] } };
  const byKey = new Map<string, Cand[]>();
  for (const [cid, k] of keyed) { const c = candById.get(cid)!; if (RECORD_TYPES.includes(c.type)) (byKey.get(k) ?? byKey.set(k, []).get(k)!).push(c); }
  const types = new Set(list.map((x) => x.c.type));
  const anchorLines = [...byKey].filter(([, cs]) => types.has(cs[0].type)).sort().map(([k, cs]) => {
    const at = attrHint(Object.assign({}, ...cs.map((c) => c.attrs)), ['date', 'direction', 'amount', 'currency', 'memo', 'order_date', 'etd', 'total_incl_tax', 'total_usd', 'export_date', 'issue_date', 'total', 'mode', 'status', 'amount_cny']);
    return `${k} | ${cs[0].type} | ${[...new Set(cs.map((c) => c.name))].slice(0, 3).join(' / ')} | ${short(at, 200)} | 문서: ${[...new Set(cs.map((c) => c.doc))].slice(0, 3).join(', ')} | 이웃: ${nb(cs[0].cid, 3)}`;
  });
  const lines = list.map(({ rid, c }) => `${rid} | ${c.type} | ${c.name}${c.aliases.length ? ` {${c.aliases.join('|')}}` : ''} | 문서: ${c.doc} | ${short(attrHint(c.attrs), 180)} | 근거: ${short(c.evidence, 160)} | 이웃: ${nb(c.cid)}`);
  const system = `당신은 FDE agent의 "레코드 연결기"입니다. 대화·메모 등에서 번호 없이 언급된 주문·서류·송금을, 번호가 확인된 기준 레코드에 연결합니다.
${COMPANY_CTX}
기준일 2026-11-29. 매입 PO-yymm-X(공급사 발주), 수출 SO-yymm-X(바이어 주문; 바이어 측 PO 번호는 KR-yymm-X), CI는 HW-CI-yymm-X. 은행 거래 행이 송금·입금의 기준 레코드입니다.
원칙:
- target은 같은 타입의 기준 레코드 키 중 하나. 공급사·바이어·날짜·금액·월·선적일 등 근거가 맞을 때만 연결합니다. 대화 속 날짜는 메시지 날짜라 실제 거래일과 며칠 다를 수 있습니다.
- 실제로 존재하는 레코드인데 기준 레코드에 없으면 new_id(접두사 유지, 예: refund:SO-2610-A, po:PO-2610-B)와 new_name을 줍니다.
- 레코드가 아닌 언급(예: "입금 없음"처럼 거래 부재, 막연한 묶음, 자사 내부 메모)은 target·new_id 모두 비우고 reason을 씁니다.
- confidence < 0.8이면 사람이 확인하도록 question(한국어)과 audience(대표 | 이서윤 | 刘洋 | 동행 담당자)를 채웁니다.`;
  const user = `## 기준 레코드\n${anchorLines.join('\n')}\n\n## 연결할 언급 (${list.length}개)\n${lines.join('\n')}`;
  const schemaDef = {
    type: 'object', required: ['links'],
    properties: { links: { type: 'array', items: { type: 'object', required: ['rid', 'confidence', 'reason'], properties: {
      rid: { type: 'string' }, target: { type: ['string', 'null'] }, new_id: { type: ['string', 'null'] }, new_name: { type: ['string', 'null'] },
      confidence: { type: 'number' }, reason: { type: 'string' }, question: { type: 'string' }, audience: { type: 'string' } } } } },
  };
  const out = await llm<{ links: unknown }>('records', system, user, schemaDef);
  return { list, out };
}

// ---------------------------------------------------------------- 실행
type Q = { id: string; kind: string; prompt: string; options: string[]; audience: string; context: Record<string, unknown> };
const questions: Q[] = [];
const PREFIX: Record<string, string> = { Supplier: 'sup', Customer: 'cus', Employee: 'emp', Forwarder: 'fwd' };
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9:_-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');

async function main() {
  console.log(`후보 ${cands.length} · 코드 키 ${keyed.size} · LLM 대상: 거래처·인물 ${pending.parties.length}, 품명 ${pending.skus.length}, 레코드 언급 ${pending.records.length}`);
  const [P, S, R] = await Promise.all([resolveParties(), resolveSkus(), resolveRecords()]);

  // ① parties 적용
  const vById = new Map(P.vs.map((v) => [v.vid, v]));
  const usedV = new Set<string>();
  for (const cl of arr<{ id: string; type: string; name: string; legal_name?: string; members: string[]; confidence: number; reason: string; ask_human: boolean; question?: string; audience?: string }>(P.out.clusters)) {
    const ms = arr<string>(cl.members).filter((vid) => vById.has(vid) && !usedV.has(vid) && vById.get(vid)!.type === cl.type);
    if (!ms.length || !PREFIX[cl.type]) continue;
    let id = slug(cl.id); if (!id.startsWith(PREFIX[cl.type] + ':')) id = `${PREFIX[cl.type]}:${slug(id.split(':').pop()!)}`;
    while (clusters.has(id)) id += '-2';
    for (const vid of ms) { usedV.add(vid); for (const c of vById.get(vid)!.members) assign(c.cid, id, cl.type, 'llm', cl.confidence, cl.reason); }
    const k = clusters.get(id)!; k.name = cl.name; k.extra = { legal_name: cl.legal_name };
    // 질문 규칙: LLM이 확인 요청 or (코드 규칙) 공급사인데 은행 수취인 표기가 발票 법인명과 다름 → 지급 대상 확인
    const members = k.members.map((c) => candById.get(c)!);
    const forms = [...new Set(members.flatMap((c) => [c.name, ...c.aliases]))];
    const fapiaoNames = new Set(members.filter((c) => c.kind === 'fapiao' || c.kind === 'tax').map((c) => c.name));
    const bankOnly = cl.type === 'Supplier' ? [...new Set(members.filter((c) => c.kind === 'bank' && !fapiaoNames.has(c.name)).map((c) => c.name))] : [];
    if (cl.ask_human || bankOnly.length) {
      const formSrc = forms.map((f) => ({ form: f, docs: [...new Set(members.filter((c) => c.name === f || c.aliases.includes(f)).map((c) => c.doc))] }));
      const prompt = bankOnly.length
        ? `${cl.name.split(' ')[0]} 관련 표기가 ${forms.length}가지로 나옵니다(${forms.join(' · ')}). 같은 업체로 병합할까요? 특히 은행 수취인명 '${bankOnly.join("', '")}'이(가) ${fapiaoNames.size ? `발票 발행 법인 ${[...fapiaoNames][0]}의 계좌가 맞는지` : '이 공급사의 계좌가 맞는지(발票 미수취로 법인명 대조 불가)'} 확인이 필요합니다(지급 대상 검증).`
        : cl.question ?? `${forms.join(' · ')} 을(를) 같은 대상으로 병합할까요?`;
      questions.push({ id: `q:merge:${id}`, kind: 'entity_merge', prompt, options: ['같은 업체 — 병합', '다른 업체 — 분리', '모르겠음(대표 확인)'], audience: bankOnly.length ? '이서윤' : cl.audience ?? '동행 담당자', context: { entity_id: id, forms: formSrc, reason: cl.reason, llm_confidence: cl.confidence, rule: bankOnly.length ? 'payee_name_differs_from_fapiao_issuer' : 'llm_ask_human' } });
    }
  }
  const exclP = new Map(arr<{ vid: string; reason: string }>(P.out.excluded).map((x) => [x.vid, x.reason]));
  for (const v of P.vs) if (!usedV.has(v.vid)) for (const c of v.members) unresolved.push({ cid: c.cid, type: c.type, name: c.name, reason: exclP.get(v.vid) ?? 'LLM이 군집에 배정하지 않음' });

  // ② skus 적용
  const skuInfo = new Map(arr<{ code: string; name_ko: string; name_zh?: string; name_en?: string; alias_short?: string; spec?: string }>(S.out.skus).map((s) => [s.code, s]));
  const svById = new Map(S.vs.map((v) => [v.vid, v]));
  const lowSku: { form: string; code: string; confidence: number; reason: string }[] = [];
  const doneS = new Set<string>();
  for (const m of arr<{ vid: string; code: string | null; confidence: number; reason: string }>(S.out.mappings)) {
    const v = svById.get(m.vid); if (!v || doneS.has(m.vid)) continue; doneS.add(m.vid);
    if (!m.code) { for (const c of v.members) unresolved.push({ cid: c.cid, type: 'SKU', name: c.name, reason: m.reason }); continue; }
    const id = m.code.startsWith('NEW:') ? `sku:new-${slug(m.code.slice(4))}` : `sku:${m.code.toUpperCase()}`;
    for (const c of v.members) assign(c.cid, id, 'SKU', 'llm', m.confidence, m.reason);
    if (m.confidence < 0.85 || id.startsWith('sku:new-')) lowSku.push({ form: v.name, code: m.code, confidence: m.confidence, reason: m.reason });
  }
  for (const v of S.vs) if (!doneS.has(v.vid)) for (const c of v.members) unresolved.push({ cid: c.cid, type: 'SKU', name: c.name, reason: 'LLM 매핑 누락' });
  for (const cl of clusters.values()) {
    if (cl.type !== 'SKU') continue;
    const code = cl.id.startsWith('sku:new-') ? `NEW:${cl.id.slice(8)}` : cl.id.slice(4);
    const info = skuInfo.get(code);
    cl.name = info?.name_ko ?? cl.name;
    cl.extra = { sku_code: cl.id.startsWith('sku:new-') ? null : code, ...(info ? { name_ko: info.name_ko, name_zh: info.name_zh, name_en: info.name_en, alias_short: info.alias_short, spec: info.spec } : {}) };
  }
  const skuClusters = [...clusters.values()].filter((c) => c.type === 'SKU');
  questions.push({
    id: 'q:merge:sku-mapping', kind: 'sku_mapping', audience: '刘洋',
    prompt: `품명 표기 ${S.vs.length + [...keyed.values()].filter((k) => k.startsWith('sku:')).length}종(중문 발票·영문 CI·한글 약칭)을 SKU ${skuClusters.length}개로 매핑했습니다. 매핑표를 확인해 주세요.${lowSku.length ? ` 특히 확신이 낮은 ${lowSku.length}건은 직접 확인이 필요합니다.` : ''}`,
    options: ['매핑표 승인', '수정 필요(코멘트)'],
    context: { table: skuClusters.map((c) => ({ id: c.id, ...c.extra, forms: [...new Set(c.members.map((m) => skuNorm(candById.get(m)!.name)))] })).sort((a, b) => a.id.localeCompare(b.id)), low_confidence: lowSku },
  });

  // ③ records 적용
  const rById = new Map(R.list.map((x) => [x.rid, x.c]));
  const doneR = new Set<string>();
  for (const l of arr<{ rid: string; target?: string | null; new_id?: string | null; new_name?: string | null; confidence: number; reason: string; question?: string; audience?: string }>(R.out.links)) {
    const c = rById.get(l.rid); if (!c || doneR.has(l.rid)) continue; doneR.add(l.rid);
    const tgt = l.target && clusters.has(l.target) && clusters.get(l.target)!.type === c.type ? l.target : l.new_id ? l.new_id.trim() : null;
    if (!tgt) { unresolved.push({ cid: c.cid, type: c.type, name: c.name, reason: l.reason }); continue; }
    const isNew = !clusters.has(tgt);
    assign(c.cid, tgt, c.type, 'llm', l.confidence, l.reason);
    if (isNew && l.new_name) clusters.get(tgt)!.name = l.new_name;
    if (l.confidence < 0.8) questions.push({ id: `q:merge:link-${slug(c.cid).slice(-40)}`, kind: 'record_link', prompt: l.question ?? `'${c.name}'(${c.doc})을(를) ${tgt}에 연결해도 될까요?`, options: ['연결', '연결하지 않음'], audience: l.audience ?? '동행 담당자', context: { mention: c.name, doc: c.doc, evidence: c.evidence, target: tgt, reason: l.reason, llm_confidence: l.confidence } });
  }
  for (const x of R.list) if (!doneR.has(x.rid)) unresolved.push({ cid: x.c.cid, type: x.c.type, name: x.c.name, reason: 'LLM 연결 누락' });

  // ---------------------------------------------------------------- 엔티티 구성 (속성 병합)
  const KIND_PRIORITY = ['fapiao', 'ci', 'export_decl', 'packing', 'bl', 'bank', 'tax', 'inventory', 'memo', 'chat'];
  const ents = [...clusters.values()].map((cl) => {
    const ms = cl.members.map((cid) => candById.get(cid)!).sort((a, b) => KIND_PRIORITY.indexOf(a.kind) - KIND_PRIORITY.indexOf(b.kind) || b.confidence - a.confidence);
    const attrs: Record<string, unknown> = {};
    const variantsOf: Record<string, { value: unknown; docs: string[] }[]> = {};
    for (const c of ms) for (const [k, v] of Object.entries(c.attrs)) {
      if (k === 'aliases' || v === null || v === undefined || v === '') continue;
      if (!(k in attrs)) attrs[k] = v;
      const list = (variantsOf[k] ??= []);
      const hit = list.find((x) => JSON.stringify(x.value) === JSON.stringify(v));
      if (hit) { if (!hit.docs.includes(c.doc)) hit.docs.push(c.doc); } else list.push({ value: v, docs: [c.doc] });
    }
    const conflicts = Object.fromEntries(Object.entries(variantsOf).filter(([, l]) => l.length > 1));
    if (Object.keys(conflicts).length) attrs._variants = conflicts;
    if (cl.extra) for (const [k, v] of Object.entries(cl.extra)) if (v !== undefined && v !== null) attrs[k] = v;
    // 대표 이름
    let name = cl.name;
    if (cl.type === 'PackingList') name = `PL ${cl.id.slice(3)}`;
    else if (cl.type === 'TaxRefund' && cl.id.startsWith('refund:')) name = `出口退税 ${cl.id.slice(7)}`;
    else if (cl.type === 'Payment' && cl.id.startsWith('pay:')) name = ms.find((c) => c.kind === 'bank')?.name ?? ms[0].name;
    else if (cl.method === 'singleton') name = ms[0].name;
    attrs.aliases = [...new Set(ms.flatMap((c) => [c.name, ...c.aliases]))].filter((a) => a !== name);
    const hasQ = questions.some((q) => q.context.entity_id === cl.id || q.context.target === cl.id);
    // 엔티티 신뢰도 = 구성원을 이 엔티티에 붙인 판단 중 가장 약한 것 (추출 자체의 신뢰도는 provenance 쪽에서 본다)
    const conf = Math.round(Math.min(...ms.map((c) => linkConf.get(c.cid) ?? cl.confidence)) * 100) / 100;
    return {
      id: cl.id, type: cl.type, name, attrs, confidence: conf, createdAt: NOW,
      status: hasQ || conf < 0.8 || cl.id.startsWith('sku:new-') ? 'needs_review' : 'approved',
      _method: cl.method, _members: ms,
    };
  });
  const entById = new Map(ents.map((e) => [e.id, e]));

  // ---------------------------------------------------------------- 관계 재매핑 + 온톨로지 검증
  const relDefs = ontology.relation_types as Record<string, { from: string | string[]; to: string | string[] }>;
  const fits = (t: string, f: string, to: string) => { const d = relDefs[t]; if (!d) return false; const A = ([] as string[]).concat(d.from), B = ([] as string[]).concat(d.to); return A.includes(f) && B.includes(to); };
  const relStats = { before: rawRels.length, kept_sources: 0, flipped: 0, dropped_dangling: 0, dropped_same_as: 0, dropped_invalid: 0, dropped_self: 0, invalid_samples: [] as string[] };
  const rels = new Map<string, { fromId: string; type: string; toId: string; sources: RawRel[] }>();
  for (const r of rawRels) {
    let f = canonOf.get(r.from), t = canonOf.get(r.to);
    if (!f || !t) { relStats.dropped_dangling++; continue; }
    if (r.type === 'same_as') { relStats.dropped_same_as++; continue; }
    if (f === t) { relStats.dropped_self++; continue; }
    const ft = entById.get(f)!.type, tt = entById.get(t)!.type;
    if (!fits(r.type, ft, tt)) {
      if (fits(r.type, tt, ft)) { [f, t] = [t, f]; relStats.flipped++; }
      else { relStats.dropped_invalid++; if (relStats.invalid_samples.length < 12) relStats.invalid_samples.push(`${ft} -${r.type}→ ${tt} (${r.doc})`); continue; }
    }
    const k = `${f}|${r.type}|${t}`;
    (rels.get(k) ?? rels.set(k, { fromId: f, type: r.type, toId: t, sources: [] }).get(k)!).sources.push(r);
    relStats.kept_sources++;
  }

  // ---------------------------------------------------------------- 요약
  const byType = (xs: { type: string }[]) => xs.reduce<Record<string, number>>((m, x) => ((m[x.type] = (m[x.type] ?? 0) + 1), m), {});
  const before = byType(cands), after = byType(ents);
  const relBefore = byType(rawRels), relAfter = byType([...rels.values()]);
  const summary = {
    stage: 2, name: '엔티티 병합', run_at: NOW, provider: provider.id, provider_label: provider.label,
    llm: llmLogs, entities: { before: cands.length, after: ents.length, by_type: Object.fromEntries(ENTITY_TYPES.filter((t) => before[t] || after[t]).map((t) => [t, { before: before[t] ?? 0, after: after[t] ?? 0 }])) },
    methods: byType(ents.map((e) => ({ type: e._method }))),
    status: byType(ents.map((e) => ({ type: e.status }))),
    relations: { ...relStats, after: rels.size, by_type: Object.fromEntries(Object.keys(relDefs).filter((t) => relBefore[t] || relAfter[t]).map((t) => [t, { before: relBefore[t] ?? 0, after: relAfter[t] ?? 0 }])) },
    lot_prefix_fixes: prefixFixed.map((x) => ({ doc: x.cid.split('#')[0], from: x.from, to: x.to })),
    questions: questions.map((q) => ({ id: q.id, kind: q.kind, audience: q.audience, prompt: q.prompt })),
    unresolved: unresolved.map((u) => ({ doc: u.cid.split('#')[0], ref: u.cid.split('#')[1], type: u.type, name: u.name, reason: u.reason })),
    clusters: ents.sort((a, b) => a.type.localeCompare(b.type) || a.id.localeCompare(b.id)).map((e) => ({
      id: e.id, type: e.type, name: e.name, method: e._method, confidence: e.confidence, status: e.status,
      forms: [...new Set(e._members.map((c) => c.name))], members: e._members.map((c) => ({ doc: c.doc, ref: c.ref, name: c.name })),
    })),
  };

  for (const [t, v] of Object.entries(summary.entities.by_type)) console.log(`  ${t.padEnd(20)} ${String(v.before).padStart(4)} → ${v.after}`);
  console.log(`엔티티 ${cands.length} → ${ents.length} · 관계 ${rawRels.length} → ${rels.size} (뒤집음 ${relStats.flipped}, 무효 ${relStats.dropped_invalid}, 대상없음 ${relStats.dropped_dangling}) · 미해결 언급 ${unresolved.length} · 질문 ${questions.length}`);
  for (const l of llmLogs) console.log(`  LLM ${l.group}: ${l.model}${l.cached ? ' (캐시 재생)' : ` ${(l.ms / 1000).toFixed(1)}s`}`);
  if (DRY) { console.log('(--dry: DB·merge.json 기록 생략)'); return; }

  // ---------------------------------------------------------------- DB 기록 (멱등: 2단계 산출물만 지우고 다시 씀)
  const runId = `merge-${NOW}`;
  db.transaction((tx) => {
    tx.delete(schema.provenance).where(inArray(schema.provenance.targetKind, ['entity', 'relation'])).run();
    tx.delete(schema.relations).run();
    tx.delete(schema.questions).where(eq(schema.questions.stage, 2)).run();
    tx.delete(schema.entities).run();
    tx.delete(schema.runEvents).where(like(schema.runEvents.runId, 'merge-%')).run();
    for (const e of ents) tx.insert(schema.entities).values({ id: e.id, type: e.type, name: e.name, attrs: e.attrs, status: e.status, confidence: e.confidence, createdAt: e.createdAt }).run();
    for (const r of rels.values()) tx.insert(schema.relations).values({ fromId: r.fromId, type: r.type, toId: r.toId, status: 'approved', sourceRef: `doc:${r.sources[0].doc}` }).run();
    for (const e of ents) for (const c of e._members) tx.insert(schema.provenance).values({ targetKind: 'entity', targetId: e.id, documentId: `doc:${c.doc}`, locator: `ref ${c.ref} · "${short(c.name, 80)}"`, quote: short(c.evidence, 500) }).run();
    for (const r of rels.values()) for (const s of r.sources) tx.insert(schema.provenance).values({ targetKind: 'relation', targetId: `${r.fromId}|${r.type}|${r.toId}`, documentId: `doc:${s.doc}`, quote: short(s.evidence, 500) }).run();
    for (const q of questions) tx.insert(schema.questions).values({ id: q.id, kind: q.kind, stage: 2, audience: q.audience, context: q.context, prompt: q.prompt, options: q.options, status: 'open', createdAt: NOW }).run();
    let seq = 0;
    const ev = (type: string, payload: Record<string, unknown>) => tx.insert(schema.runEvents).values({ runId, seq: seq++, ts: NOW, type, payload }).run();
    ev('stage_start', { stage: 2, candidates: cands.length, keyed: keyed.size, llm_targets: { parties: pending.parties.length, skus: pending.skus.length, records: pending.records.length } });
    for (const l of llmLogs) ev('llm_call', l as unknown as Record<string, unknown>);
    for (const e of ents) if (new Set(e._members.map((c) => c.name)).size >= 3) ev('merge', { entity_id: e.id, type: e.type, name: e.name, forms: [...new Set(e._members.map((c) => c.name))], method: e._method, confidence: e.confidence });
    for (const q of questions) ev('ask_user', { question_id: q.id, audience: q.audience, prompt: q.prompt });
    ev('stage_done', { stage: 2, before: cands.length, after: ents.length, relations: rels.size, questions: questions.length, unresolved: unresolved.length });
  });
  fs.writeFileSync(path.join(OUTDIR, 'merge.json'), JSON.stringify(summary, null, 2));
  console.log(`기록 완료 → DB(entities ${ents.length}, relations ${rels.size}, questions ${questions.length}) + pipeline/merge.json`);
}
main().catch((e) => { console.error(e); process.exit(1); });
