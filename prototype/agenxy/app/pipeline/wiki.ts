// 4단계(전반): 조직 지식 베이스(LLM Wiki) — 규칙 후보 + 병합된 엔티티 → 위키 페이지(frontmatter + 본문 + 출처 각주)
// 사용: npx tsx --env-file=../.env.local pipeline/wiki.ts [--force-llm]
// 입력: extractions/*.json(규칙 후보), DB entities/relations/provenance(2단계 결과)
// 출력: data/hanwi-trading/wiki/**/*.md, wiki_pages, Rule 엔티티 + applies_to 관계, provenance(wiki)
// 주의: 2단계(merge.ts)를 다시 돌리면 entities가 새로 써지므로 이 단계도 다시 돌린다.
//
// 페이지 종류
//  - Rule     (LLM) 중복 규칙 후보를 하나로 묶고 근거·예외를 정리. 결제조건 같은 단순 사실은 거래처 페이지로.
//  - Supplier / Customer (LLM) 개요·결제조건·특이사항(품질 요구). 관련 규칙 페이지로 링크.
//  - Glossary (코드) 품목 표기 대조표, 거래처 표기 대조표 — 2단계 병합 결과 그대로
//  모든 페이지 status=needs_review → 사람이 승인하기 전에는 AI 직원 업무에 쓰지 않는다.
import fs from 'fs';
import path from 'path';
import YAML from 'yaml';
import { eq, like, or } from 'drizzle-orm';
import { makeStructured, arr } from './structured';
import { db, schema } from '../db/client';

const ROOT = path.join(process.cwd(), '..');
const DATA = path.join(ROOT, 'data/hanwi-trading');
const WIKI_DIR = path.join(DATA, 'wiki');
const NOW = new Date().toISOString();
const S = makeStructured(path.join(DATA, 'pipeline/wiki-llm'), { force: process.argv.includes('--force-llm') });

// ---------------------------------------------------------------- 입력
const exs = fs.readdirSync(path.join(DATA, 'extractions')).filter((f) => f.endsWith('.json')).sort()
  .map((f) => JSON.parse(fs.readFileSync(path.join(DATA, 'extractions', f), 'utf8')));
const docs = db.select().from(schema.documents).all().sort((a, b) => a.path.localeCompare(b.path));
const dId = new Map(docs.map((d, i) => [d.path, `d${i + 1}`]));
const dPath = new Map(docs.map((d, i) => [`d${i + 1}`, d.path]));

type RuleC = { rid: string; doc: string; statement: string; scope: string; severity: string; evidence: string; speaker?: string; date?: string };
const ruleCands: RuleC[] = exs.flatMap((ex) => ex.result.rules.map((r: Omit<RuleC, 'rid' | 'doc'>) => ({ ...r, doc: ex.path }))).map((r, i) => ({ ...r, rid: `r${i + 1}` }));
const rcById = new Map(ruleCands.map((r) => [r.rid, r]));

const ents = db.select().from(schema.entities).all().filter((e) => e.type !== 'Rule' && e.type !== 'Task');
if (!ents.length) throw new Error('엔티티가 없습니다. 2단계(merge.ts)를 먼저 실행하세요.');
const entById = new Map(ents.map((e) => [e.id, e]));
const rels = db.select().from(schema.relations).all();
const prov = db.select().from(schema.provenance).where(eq(schema.provenance.targetKind, 'entity')).all();
const parties = ents.filter((e) => e.type === 'Supplier' || e.type === 'Customer');
const short = (s: string, n = 140) => (s && s.length > n ? s.slice(0, n) + '…' : s ?? '');
const A = (e: { attrs: unknown }) => (e.attrs ?? {}) as Record<string, unknown>;

const COMPANY_CTX = `고객사: 한웨이 트레이딩(상하이) / 上海汉蔚贸易有限公司 — 중국 법인(한국인 대표 박도현). 중국 공급사에서 화장품을 매입(CNY, 增值税发票)해 한국 바이어에게 수출(USD). 직원: 이서윤(재무·총무), 刘洋(소싱·물류). 기준일 2026-11-29.
AI 직원 역할: finance(재무 AI: 매입 발票 대조, 공급사 대금 지급, 出口退税, 바이어 입금 대조·미수, 환율 환산) / sourcing(소싱·물류 AI: 수출 서류 작성·대조, LOT·유통기한 배정, 한글 라벨·표시 점검).`;
const CITE_RULE = `인용: 본문 문장 끝에 근거를 [^r12](규칙 후보) 또는 [^d3](문서) 형식으로 붙입니다. 목록에 있는 ID만 쓰고, 근거가 없는 내용은 쓰지 않습니다.
다른 위키 페이지는 [[wiki:페이지ID]] 형식으로 링크합니다(목록에 있는 ID만).`;

const docList = docs.map((d) => `${dId.get(d.path)} | ${d.path}`).join('\n');
const ruleList = ruleCands.map((r) => `${r.rid} | ${dId.get(r.doc)} ${r.doc.split('/')[1]} | ${r.severity} | 대상: ${r.scope} | ${r.statement}${r.speaker ? ` | 발화: ${r.speaker}` : ''}${r.date ? ` ${r.date}` : ''} | 근거: "${short(r.evidence, 120)}"`).join('\n');
const entList = ents.filter((e) => ['Supplier', 'Customer', 'SKU', 'Batch'].includes(e.type)).map((e) => `${e.id} | ${e.type} | ${e.name}`).join('\n');

// ---------------------------------------------------------------- ① 규칙 페이지
type RuleOut = { slug: string; title: string; statement: string; severity: string; owner_role: string; scope_entities: string[]; members: string[]; confidence: number; body_md: string };
async function buildRules() {
  const system = `당신은 FDE agent의 "지식 베이스 편집자"입니다. 여러 문서에서 따로 추출된 업무 규칙 후보를 정리해 위키의 Rule 페이지로 만듭니다.
${COMPANY_CTX}
원칙:
- 같은 내용의 규칙 후보는 하나의 Rule로 묶습니다(members에 모든 후보 ID). 대화·메모·서류에서 반복 확인될수록 confidence를 높입니다.
- Rule로 만들 것: 업무 판단을 바꾸는 규칙·관행·금지·허용 한도·기준(예: 바이어 잔여 유통기한, 라벨 승인 전 선적 금지, 미백 문구 금지, 할인 관행과 발票 금액 차이, 수수료 차액 허용, 환율 기준, 리드타임 가산, 발票 미수취 시 조치, CI·报关单 불일치 시 정정, 잔금 기한과 단가 인상 경고, LOT 예외 승인, 샘플 출고 처리 관행).
- Rule로 만들지 않을 것: 거래처별 결제조건 같은 단순 사실(거래처 페이지에 들어감), 특정 서류 한 건의 상태(예: 어떤 CI가 DRAFT). 이런 후보는 dropped에 넣고 이유를 씁니다.
- 서로 충돌하거나 사람마다 다른 기준(예: 환율 기준 3종, 바이어마다 다른 LOT 허용)은 숨기지 말고 본문 '예외' 절에 모두 적고, 확정이 필요하면 그렇게 씁니다.
- 관행이 문서화된 정책과 다르거나 장부·재고에 영향을 주는 관행(예: 샘플 출고를 장부에 안 올림)은 규칙으로 기록하되 severity를 warn 이상으로 하고 영향(재고 불일치 등)을 적습니다.
- slug: 영문 소문자-하이픈(예: allday-min-shelf-life). title: 한국어 짧은 제목. statement: AI 직원이 따를 한 문장.
- severity: info(참고) | warn(확인 필요) | block(위반 시 업무 중단). owner_role: finance | sourcing.
- scope_entities: 아래 엔티티 목록의 ID 중 이 규칙이 적용되는 대상(없으면 빈 배열 = 전사 규칙).
- body_md 구성: "## 규칙" (statement를 풀어 쓰기) / "## 근거" (누가 어디서 말했는지, 문서별로) / "## 예외" (없으면 '확인된 예외 없음'). 한국어, 개조식, 6~14줄.
${CITE_RULE}`;
  const user = `## 문서 목록\n${docList}\n\n## 엔티티 목록\n${entList}\n\n## 규칙 후보 (${ruleCands.length}개)\n${ruleList}`;
  const schemaDef = {
    type: 'object', required: ['rules', 'dropped'],
    properties: {
      rules: { type: 'array', items: { type: 'object', required: ['slug', 'title', 'statement', 'severity', 'owner_role', 'scope_entities', 'members', 'confidence', 'body_md'], properties: {
        slug: { type: 'string' }, title: { type: 'string' }, statement: { type: 'string' }, severity: { type: 'string', enum: ['info', 'warn', 'block'] },
        owner_role: { type: 'string', enum: ['finance', 'sourcing'] }, scope_entities: { type: 'array', items: { type: 'string' } },
        members: { type: 'array', items: { type: 'string' } }, confidence: { type: 'number' }, body_md: { type: 'string' } } } },
      dropped: { type: 'array', items: { type: 'object', required: ['rid', 'reason'], properties: { rid: { type: 'string' }, reason: { type: 'string' } } } },
    },
  };
  const out = await S.call<{ rules: unknown; dropped: unknown }>('rules', system, user, schemaDef);
  return { rules: arr<RuleOut>(out.rules), dropped: arr<{ rid: string; reason: string }>(out.dropped) };
}

// ---------------------------------------------------------------- ② 거래처 페이지
type PartyOut = { entity_id: string; title: string; summary: string; body_md: string; confidence: number; related_rules: string[] };
function partyFacts(e: (typeof ents)[number]) {
  const a = A(e);
  const variants = (a._variants ?? {}) as Record<string, { value: unknown; docs: string[] }[]>;
  const attrLines = Object.entries(a).filter(([k]) => !['_variants', 'aliases'].includes(k)).map(([k, v]) => {
    const vs = variants[k];
    return vs ? `  - ${k}: ${vs.map((x) => `${JSON.stringify(x.value)} (${x.docs.map((p) => dId.get(p)).join(',')})`).join(' / ')}` : `  - ${k}: ${JSON.stringify(v)}`;
  });
  const recs = rels.filter((r) => r.toId === e.id || r.fromId === e.id).map((r) => {
    const o = entById.get(r.toId === e.id ? r.fromId : r.toId);
    if (!o) return null;
    const oa = A(o);
    const brief = ['date', 'amount', 'currency', 'order_date', 'etd', 'total_incl_tax', 'total_usd', 'status', 'memo'].filter((k) => oa[k] !== undefined).map((k) => `${k}=${oa[k]}`).join(', ');
    return `  - ${r.type} ${o.type} ${o.id}${brief ? ` (${short(brief, 110)})` : ''}`;
  }).filter(Boolean);
  const pdocs = [...new Set(prov.filter((p) => p.targetId === e.id).map((p) => dId.get(p.documentId.slice(4))))];
  return `### ${e.id} | ${e.type} | ${e.name}\n- 표기: ${[e.name, ...((a.aliases as string[]) ?? [])].join(' · ')}\n- 출처 문서: ${pdocs.join(', ')}\n- 속성:\n${attrLines.join('\n')}\n- 관련 레코드:\n${recs.slice(0, 18).join('\n')}`;
}
async function buildParties(rulePages: { id: string; title: string; scope: string[] }[]) {
  const system = `당신은 FDE agent의 "지식 베이스 편집자"입니다. 거래처(중국 공급사·한국 바이어)별 위키 페이지를 씁니다. 새로 입사한 직원·AI 직원이 이 페이지만 보고 거래처를 다룰 수 있어야 합니다.
${COMPANY_CTX}
원칙:
- 문서에 근거한 사실만 씁니다. 교차 검증 판단(위반·불일치 여부 판정)은 하지 않습니다 — 그건 별도 단계에서 합니다. 다만 출처마다 다르게 적힌 값은 "출처별로 표기가 다름"으로 그대로 보여 줍니다.
- 공급사 body_md: "## 개요"(법인명·표기·취급 품목·담당자) / "## 결제조건"(조건, 대조일, 발票 발행 방식, 지급 계좌 표기) / "## 특이사항"(관행·주의점, 관련 규칙 링크).
- 바이어 body_md: "## 개요"(상호·표기·등록번호·거래 이력) / "## 결제조건"(선입금 비율·잔금 기한 기준·허용 차액) / "## 품질 요구"(유통기한·라벨·표시 요구, 관련 규칙 링크).
- 거래 이력은 관련 레코드에서 주문 번호와 금액·일자를 짧게 나열합니다. 표는 쓰지 말고 개조식으로.
- summary: 한 줄 요약(한국어). related_rules: 이 거래처와 관련된 규칙 페이지 ID들.
- 한국어로, 페이지당 12~22줄.
${CITE_RULE}`;
  const user = `## 문서 목록\n${docList}\n\n## 규칙 페이지 (링크 대상)\n${rulePages.map((r) => `wiki:${r.id} | ${r.title} | 대상: ${r.scope.join(', ') || '전사'}`).join('\n')}\n\n## 규칙 후보\n${ruleList}\n\n## 거래처 사실 (${parties.length}곳)\n${parties.map(partyFacts).join('\n\n')}`;
  const schemaDef = {
    type: 'object', required: ['pages'],
    properties: { pages: { type: 'array', items: { type: 'object', required: ['entity_id', 'title', 'summary', 'body_md', 'confidence', 'related_rules'], properties: {
      entity_id: { type: 'string' }, title: { type: 'string' }, summary: { type: 'string' }, body_md: { type: 'string' }, confidence: { type: 'number' },
      related_rules: { type: 'array', items: { type: 'string' } } } } } },
  };
  const out = await S.call<{ pages: unknown }>('parties', system, user, schemaDef);
  return arr<PartyOut>(out.pages);
}

// ---------------------------------------------------------------- 인용 정규화: [^r12]/[^d3] → [^1].. + 출처 목록
type Citation = { n: number; doc: string; quote: string; via?: string };
function resolveCitations(body: string) {
  const order: string[] = [];
  const out = body.replace(/\[\^([rd]\d+)\]/g, (_, k: string) => {
    if (!rcById.has(k) && !dPath.has(k)) return '';
    if (!order.includes(k)) order.push(k);
    return `[^${order.indexOf(k) + 1}]`;
  });
  const cites: Citation[] = order.map((k, i) => {
    if (k.startsWith('r')) { const r = rcById.get(k)!; return { n: i + 1, doc: r.doc, quote: short(r.evidence, 220), via: `규칙 후보: ${short(r.statement, 120)}` }; }
    return { n: i + 1, doc: dPath.get(k)!, quote: '' };
  });
  return { body: out.replace(/[ \t]+$/gm, ''), cites };
}

// ---------------------------------------------------------------- 실행
type Page = { id: string; type: string; title: string; summary?: string; body: string; entities: string[]; owner_role: string; confidence: number; cites: Citation[]; extra?: Record<string, unknown> };

async function main() {
  console.log(`규칙 후보 ${ruleCands.length} · 거래처 ${parties.length} · 엔티티 ${ents.length}`);
  const R = await buildRules();
  const usedSlug = new Set<string>();
  const rulePages: Page[] = [];
  for (const r of R.rules) {
    let slug = r.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
    while (usedSlug.has(slug)) slug += '-2';
    usedSlug.add(slug);
    const { body, cites } = resolveCitations(r.body_md);
    // 본문이 인용하지 않았더라도 묶인 규칙 후보의 문서는 모두 출처로 남긴다
    for (const m of r.members) { const rc = rcById.get(m); if (rc && !cites.some((c) => c.doc === rc.doc)) cites.push({ n: cites.length + 1, doc: rc.doc, quote: short(rc.evidence, 220), via: `규칙 후보: ${short(rc.statement, 120)}` }); }
    rulePages.push({
      id: `rule-${slug}`, type: 'Rule', title: r.title, summary: r.statement, body, cites, owner_role: r.owner_role,
      entities: r.scope_entities.filter((x) => entById.has(x)), confidence: Math.round(r.confidence * 100) / 100,
      extra: { severity: r.severity, statement: r.statement, rule_candidates: r.members },
    });
  }
  const P = await buildParties(rulePages.map((p) => ({ id: p.id, title: p.title, scope: p.entities })));
  const partyPages: Page[] = P.filter((p) => entById.has(p.entity_id)).map((p) => {
    const e = entById.get(p.entity_id)!;
    const { body, cites } = resolveCitations(p.body_md);
    return {
      id: `${e.type === 'Supplier' ? 'supplier' : 'customer'}-${e.id.split(':')[1]}`, type: e.type, title: p.title || e.name, summary: p.summary, body, cites,
      owner_role: 'sourcing', confidence: Math.round(p.confidence * 100) / 100,
      entities: [e.id, ...p.related_rules.map((x) => x.replace(/^wiki:/, '')).filter((x) => rulePages.some((r) => r.id === x)).map((x) => `rule:${x.slice(5)}`)],
    };
  });

  // ③ 용어집 (코드) — 2단계 병합 결과를 그대로 표로
  const skus = ents.filter((e) => e.type === 'SKU').sort((a, b) => a.id.localeCompare(b.id));
  const skuDocs = [...new Set(prov.filter((p) => skus.some((s) => s.id === p.targetId)).map((p) => p.documentId.slice(4)))];
  const cell = (v: unknown) => String(v ?? '–').replace(/\|/g, '/');
  const glossarySku: Page = {
    id: 'glossary-sku-names', type: 'Glossary', title: '품목 표기 대조표 (SKU)', owner_role: 'sourcing', entities: skus.map((s) => s.id),
    summary: '발票(중문)·CI(영문)·재고표(한글 약칭)에 흩어진 품명을 SKU 코드 하나로 대조',
    confidence: Math.round(Math.min(...skus.map((s) => s.confidence ?? 0.9)) * 100) / 100,
    body: `## 정의\n- 같은 품목이 문서마다 다른 이름으로 적힌다: 발票는 중문(\`*化妆品*玻尿酸精华液30ml\`), CI·PL은 영문, 재고표·카톡은 한글 약칭.\n- 아래 표는 FDE agent가 2단계 병합에서 만든 매핑이며, 담당자(刘洋) 검수 전이다. 재고표에 없는 코드는 만들지 않았다.\n- 코드 접두사: Y=悦颜(스킨케어), H=花沐(마스크팩), C=彩韵(색조), F=芳泽(선케어·바디).\n\n| 코드 | 한글 정식명 | 중문 | 영문 | 재고표 약칭 | 관측 표기 수 |\n|---|---|---|---|---|---|\n` +
      skus.map((s) => { const a = A(s); return `| ${cell(a.sku_code ?? s.id.slice(4))} | ${cell(a.name_ko ?? s.name)} | ${cell(a.name_zh)} | ${cell(a.name_en)} | ${cell(a.alias_short)} | ${((a.aliases as string[]) ?? []).length + 1} |`; }).join('\n'),
    cites: skuDocs.map((d, i) => ({ n: i + 1, doc: d, quote: '' })),
  };
  const glossaryParty: Page = {
    id: 'glossary-party-names', type: 'Glossary', title: '거래처 표기 대조표', owner_role: 'finance', entities: parties.map((p) => p.id),
    summary: '발票 법인명·은행 수취인명·위챗 닉네임·약칭 → 거래처 하나로 대조 (입금·지급 매칭 기준)',
    confidence: Math.round(Math.min(...parties.map((s) => s.confidence ?? 0.9)) * 100) / 100,
    body: `## 정의\n- 은행 거래내역의 수취인·입금인 이름은 발票·CI의 법인명과 다를 수 있다(영문 약칭 계좌명 등). 입금·지급 대조 시 아래 표로 같은 거래처인지 판정한다.\n- '검토 필요' 거래처는 은행 수취인명이 발票 법인명과 달라 지급 대상 확인 질문이 열려 있다.\n\n| 거래처 | 구분 | 관측된 표기 | 상태 |\n|---|---|---|---|\n` +
      parties.map((p) => `| ${cell(p.name)} | ${p.type === 'Supplier' ? '공급사' : '바이어'} | ${cell([...new Set([...((A(p).aliases as string[]) ?? [])])].join(' · '))} | ${p.status === 'approved' ? '확정' : '검토 필요'} |`).join('\n'),
    cites: [...new Set(prov.filter((p) => parties.some((x) => x.id === p.targetId)).map((p) => p.documentId.slice(4)))].map((d, i) => ({ n: i + 1, doc: d, quote: '' })),
  };

  const pages = [...partyPages, ...rulePages, glossarySku, glossaryParty];
  const DIR: Record<string, string> = { Supplier: 'suppliers', Customer: 'customers', Rule: 'rules', Glossary: 'glossary', SOP: 'sop' };

  // ---------------------------------------------------------------- 기록
  fs.rmSync(WIKI_DIR, { recursive: true, force: true });
  const rows = pages.map((p) => {
    const fm = {
      id: `wiki:${p.id}`, type: p.type, title: p.title, entities: p.entities, owner_role: p.owner_role,
      sources: [...new Set(p.cites.map((c) => `doc:${c.doc}`))], confidence: p.confidence, status: 'needs_review', updated_at: NOW,
      ...(p.summary ? { summary: p.summary } : {}), ...(p.extra ?? {}),
    };
    const foot = p.cites.length ? `\n\n${p.cites.map((c) => `[^${c.n}]: ${c.doc}${c.quote ? ` — "${c.quote}"` : ''}`).join('\n')}\n` : '\n';
    const file = path.join(WIKI_DIR, DIR[p.type] ?? 'other', `${p.id}.md`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, `---\n${YAML.stringify(fm)}---\n\n# ${p.title}\n\n${p.body.trim()}${foot}`);
    return { p, fm };
  });

  db.transaction((tx) => {
    tx.delete(schema.provenance).where(or(eq(schema.provenance.targetKind, 'wiki'), like(schema.provenance.targetId, 'rule:%'))).run();
    tx.delete(schema.relations).where(like(schema.relations.fromId, 'rule:%')).run();
    tx.delete(schema.entities).where(eq(schema.entities.type, 'Rule')).run();
    tx.delete(schema.wikiPages).run();
    for (const { p, fm } of rows) {
      tx.insert(schema.wikiPages).values({ id: fm.id, type: p.type, title: p.title, body: p.body, frontmatter: { ...fm, citations: p.cites }, ownerRole: p.owner_role, status: 'needs_review', confidence: p.confidence, version: 1, updatedAt: NOW }).run();
      for (const c of p.cites) tx.insert(schema.provenance).values({ targetKind: 'wiki', targetId: fm.id, documentId: `doc:${c.doc}`, locator: `[^${c.n}]`, quote: c.quote || null }).run();
    }
    for (const p of rulePages) {
      const id = `rule:${p.id.slice(5)}`;
      tx.insert(schema.entities).values({ id, type: 'Rule', name: p.title, status: 'needs_review', confidence: p.confidence, createdAt: NOW,
        attrs: { statement: p.extra!.statement, severity: p.extra!.severity, owner_role: p.owner_role, scope_entity: p.entities.join(',') || '전사', wiki_page_id: `wiki:${p.id}` } }).run();
      for (const t of p.entities) if (['Supplier', 'Customer', 'SKU', 'Batch'].includes(entById.get(t)!.type)) tx.insert(schema.relations).values({ fromId: id, type: 'applies_to', toId: t, status: 'needs_review', sourceRef: `wiki:${p.id}` }).onConflictDoNothing().run();
      for (const m of (p.extra!.rule_candidates as string[])) { const rc = rcById.get(m); if (rc) tx.insert(schema.provenance).values({ targetKind: 'entity', targetId: id, documentId: `doc:${rc.doc}`, locator: m, quote: short(rc.evidence, 500) }).run(); }
    }
  });

  const summary = {
    stage: 4, name: '조직 지식 베이스(위키)', run_at: NOW, provider: S.provider.id, llm: S.logs,
    rule_candidates: ruleCands.length, rules: rulePages.length, dropped: R.dropped.map((d) => ({ ...d, statement: rcById.get(d.rid)?.statement, doc: rcById.get(d.rid)?.doc })),
    unused_candidates: ruleCands.filter((r) => !R.rules.some((x) => x.members.includes(r.rid)) && !R.dropped.some((d) => d.rid === r.rid)).map((r) => r.rid),
    pages: rows.map(({ p, fm }) => ({ id: fm.id, type: p.type, title: p.title, confidence: p.confidence, sources: fm.sources.length, entities: p.entities.length })),
  };
  fs.writeFileSync(path.join(DATA, 'pipeline/wiki.json'), JSON.stringify(summary, null, 2));
  console.log(`위키 ${pages.length}쪽 (거래처 ${partyPages.length}, 규칙 ${rulePages.length}, 용어집 2) · 규칙 후보 ${ruleCands.length} → 규칙 ${rulePages.length} (거래처 페이지로 이동·제외 ${R.dropped.length}, 미사용 ${summary.unused_candidates.length})`);
  for (const l of S.logs) console.log(`  LLM ${l.group}: ${l.model}${l.cached ? ' (캐시 재생)' : ` ${(l.ms / 1000).toFixed(1)}s`}`);
}
main().catch((e) => { console.error(e); process.exit(1); });

