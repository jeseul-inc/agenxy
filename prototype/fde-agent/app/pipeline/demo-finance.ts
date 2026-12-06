// 재무 AI 데모: 신규 사건(발票 수신·입금·기한 점검) → 지식 베이스의 "승인된" 규칙만으로 대조 초안 + 기한 경고 → 승인 큐
// 사용: npx tsx --env-file=../.env.local pipeline/demo-finance.ts [--force-llm]
// 정책: status=approved가 아닌 위키 페이지는 근거로 쓰지 않는다(관련 있으면 '사용하지 않은 지식'으로만 표시).
import fs from 'fs';
import path from 'path';
import { eq, like } from 'drizzle-orm';
import { makeStructured, arr } from './structured';
import { db, schema } from '../db/client';

const ROOT = path.join(process.cwd(), '..');
const DATA = path.join(ROOT, 'data/hanwi-trading');
const NOW = new Date().toISOString();
const S = makeStructured(path.join(DATA, 'pipeline/demo-llm'), { force: process.argv.includes('--force-llm') });
const { events } = JSON.parse(fs.readFileSync(path.join(DATA, 'demo/incoming.json'), 'utf8')) as { events: { id: string; at: string; channel: string; type: string; title: string; payload: Record<string, unknown> }[] };

const ents = db.select().from(schema.entities).all();
const E = new Map(ents.map((e) => [e.id, e]));
const rels = db.select().from(schema.relations).all();
const wiki = db.select().from(schema.wikiPages).all();
const issues = db.select().from(schema.issues).all();
const questions = db.select().from(schema.questions).all();
const approved = wiki.filter((w) => w.status === 'approved');
const pending = wiki.filter((w) => w.status !== 'approved');
const A = (id: string) => (E.get(id)?.attrs ?? {}) as Record<string, unknown>;
const facts = (id: string) => {
  const e = E.get(id); if (!e) return '';
  const a = { ...A(id) }; delete a._variants;
  const nb = rels.filter((r) => r.fromId === id || r.toId === id).map((r) => `${r.fromId} -${r.type}→ ${r.toId}`).slice(0, 12);
  return `### ${id} (${e.type}) ${e.name}\n${JSON.stringify(a).slice(0, 700)}\n${nb.join('\n')}`;
};
const pays = (needle: string) => ents.filter((e) => e.type === 'Payment' && `${e.name} ${A(e.id).memo ?? ''}`.includes(needle)).map((e) => `${A(e.id).date} ${A(e.id).direction} ${A(e.id).amount} ${A(e.id).currency} | ${e.name}`);

// 사건별로 AI가 조회하는 사내 데이터 (FDE가 만든 엔티티·이슈·질문)
function contextFor(ev: (typeof events)[number]) {
  if (ev.type === 'purchase_fapiao_received') {
    const po = String(ev.payload.remark).match(/PO-\d{4}-[A-Z]/)?.[0] ?? '';
    return [facts(`po:${po}`), facts('sup:fangze'), `지급 내역(${po}):\n${pays(po).join('\n')}`,
      `관련 이슈:\n${issues.filter((i) => i.id.includes(po) || i.entityIds?.includes('sup:fangze')).map((i) => `${i.id} | ${i.title}`).join('\n')}`,
      `열린 질문:\n${questions.filter((q) => q.status === 'open' && JSON.stringify(q.context ?? {}).includes('fangze')).map((q) => `${q.id} → ${q.audience}: ${q.prompt}`).join('\n')}`].join('\n\n');
  }
  if (ev.type === 'buyer_receipt') {
    const so = String(ev.payload.memo).match(/SO-\d{4}-[A-Z]/)?.[0] ?? '';
    return [facts(`so:${so}`), facts('cus:glowlab'), facts(`ci:HW-CI-${so.slice(3)}`), `기존 입금(${so}):\n${pays(so).join('\n') || '없음'}`,
      `관련 이슈:\n${issues.filter((i) => i.id.includes(so)).map((i) => `${i.id} | ${i.title} | ${i.detail}`).join('\n')}`].join('\n\n');
  }
  // 일일 점검: 미지급 잔액이 있는 매입 건
  const pos = ents.filter((e) => e.type === 'PurchaseOrder').map((po) => {
    const paid = ents.filter((p) => p.type === 'Payment' && A(p.id).direction === 'out' && `${p.name} ${A(p.id).memo ?? ''}`.includes(po.id.slice(3))).reduce((s, p) => s + Number(A(p.id).amount ?? 0), 0);
    const total = Number(A(po.id).total_incl_tax ?? 0);
    const sup = rels.find((r) => r.fromId === po.id && r.type === 'placed_with')?.toId;
    return `${po.id} | ${E.get(sup ?? '')?.name} | 합계 ${total} | 지급 ${Math.round(paid * 100) / 100} | 잔액 ${Math.round((total - paid) * 100) / 100} | 발票 ${rels.find((r) => r.toId === po.id && r.type === 'covers') ? `${A(rels.find((r) => r.toId === po.id && r.type === 'covers')!.fromId).issue_date} 발행` : '없음'}`;
  });
  return [`매입 건 지급 현황:\n${pos.join('\n')}`, `관련 이슈:\n${issues.filter((i) => i.kind === 'deadline_breach').map((i) => `${i.id} | ${i.title} | ${i.detail}`).join('\n')}`].join('\n\n');
}

const SYSTEM = `당신은 한웨이 트레이딩(상하이)의 "재무 AI" 직원입니다. 새로 들어온 사건을 처리해 사람(이서윤·대표)이 승인할 초안을 만듭니다.
규칙:
- 판단 근거는 아래 "승인된 지식"만 씁니다. 승인 전 지식은 근거로 쓰지 말고, 관련이 있으면 not_used에 이유와 함께 적습니다(예: "승인 전이라 자동 적용하지 않음 — 사람 판단 필요").
- 돈이 나가거나 외부에 연락하는 일, 장부 확정은 모두 requires_approval=true 인 제안으로만 냅니다. 직접 실행하지 않습니다.
- checks: 대조 항목별 결과(ok | warn | fail)와 수치. 금액·날짜는 계산해서 정확히.
- entries: 회계 처리 초안(차변/대변, 계정과목은 중국 회계 기준 한자 + 한국어 병기, CNY). 해당 없으면 빈 배열.
- warnings: 기한·리스크 경고(D-day 포함). resolves: 이 처리로 종결 제안할 이슈 ID.
- 한국어, 간결하게. citations에는 사용한 승인된 위키 페이지 ID.`;
const SCHEMA = {
  type: 'object', required: ['title', 'summary', 'checks', 'entries', 'warnings', 'proposals', 'citations', 'not_used', 'resolves'],
  properties: {
    title: { type: 'string' }, summary: { type: 'string' },
    checks: { type: 'array', items: { type: 'object', required: ['item', 'result', 'detail'], properties: { item: { type: 'string' }, result: { type: 'string', enum: ['ok', 'warn', 'fail'] }, detail: { type: 'string' }, wiki: { type: 'string' } } } },
    entries: { type: 'array', items: { type: 'object', required: ['side', 'account', 'amount'], properties: { side: { type: 'string', enum: ['借', '贷'] }, account: { type: 'string' }, amount: { type: 'number' }, memo: { type: 'string' } } } },
    warnings: { type: 'array', items: { type: 'object', required: ['level', 'text'], properties: { level: { type: 'string', enum: ['info', 'warn', 'high'] }, text: { type: 'string' }, due: { type: 'string' } } } },
    proposals: { type: 'array', items: { type: 'object', required: ['action', 'requires_approval', 'approver'], properties: { action: { type: 'string' }, requires_approval: { type: 'boolean' }, approver: { type: 'string' } } } },
    citations: { type: 'array', items: { type: 'string' } },
    not_used: { type: 'array', items: { type: 'object', required: ['wiki', 'reason'], properties: { wiki: { type: 'string' }, reason: { type: 'string' } } } },
    resolves: { type: 'array', items: { type: 'string' } },
  },
};

async function main() {
  const knowledge = approved.map((w) => `<page id="${w.id}" title="${w.title}">\n${w.body.replace(/\[\^\d+\]/g, '')}\n</page>`).join('\n');
  const pendingList = pending.map((w) => `${w.id} | ${w.title} | ${(w.frontmatter as Record<string, unknown>).summary ?? ''}`).join('\n');
  const results: { ev: (typeof events)[number]; out: Record<string, unknown> & { citations: string[] } }[] = [];
  for (const ev of events) {
    const user = `## 사건\n${ev.at} · ${ev.channel}\n${ev.title}\n${JSON.stringify(ev.payload, null, 1)}\n\n## 사내 데이터 조회 결과\n${contextFor(ev)}\n\n## 승인된 지식 (${approved.length}쪽)\n${knowledge}\n\n## 승인 전 지식 (근거로 사용 금지)\n${pendingList}`;
    const out = await S.call<Record<string, unknown>>(`finance-${ev.id}`, SYSTEM, user, SCHEMA, 16000);
    const cites = arr<string>(out.citations).filter((c) => approved.some((w) => w.id === c)); // 승인되지 않은 인용은 제거
    results.push({ ev, out: { ...out, citations: cites } });
  }
  const runId = 'finance-demo';
  db.transaction((tx) => {
    tx.delete(schema.approvals).where(eq(schema.approvals.kind, 'ai_draft')).run();
    tx.delete(schema.runEvents).where(like(schema.runEvents.runId, `${runId}%`)).run();
    let seq = 0;
    const log = (type: string, payload: Record<string, unknown>) => tx.insert(schema.runEvents).values({ runId, seq: seq++, ts: NOW, type, payload }).run();
    log('agent_start', { role: 'finance', approved_pages: approved.length, pending_pages: pending.length });
    for (const { ev, out } of results) {
      log('event_in', { event: ev.id, at: ev.at, channel: ev.channel, title: ev.title });
      log('lookup', { event: ev.id, citations: out.citations });
      for (const c of arr<{ item: string; result: string; detail: string }>(out.checks)) log('check', { event: ev.id, ...c });
      for (const w of arr<{ level: string; text: string }>(out.warnings)) log('warning', { event: ev.id, ...w });
      const id = `apv:ai:${ev.id}`;
      tx.insert(schema.approvals).values({ id, kind: 'ai_draft', role: 'finance', title: String(out.title), status: 'pending', createdAt: ev.at, targetId: ev.id,
        taskId: ev.type === 'purchase_fapiao_received' ? 'task:purchase-fapiao' : ev.type === 'buyer_receipt' ? 'task:buyer-receipt' : 'task:supplier-payment',
        draft: { event: ev, ...out } }).run();
      log('draft', { event: ev.id, approval_id: id, title: out.title });
    }
    log('agent_done', { drafts: results.length });
  });
  fs.writeFileSync(path.join(DATA, 'pipeline/demo-finance.json'), JSON.stringify({ run_at: NOW, llm: S.logs, approved_pages: approved.map((w) => w.id), results: results.map((r) => ({ event: r.ev.id, ...r.out })) }, null, 2));
  for (const { ev, out } of results) console.log(`■ ${ev.title} → ${out.title}\n  ${out.summary}\n  인용: ${(out.citations as string[]).join(', ')} | 미사용: ${arr<{ wiki: string }>(out.not_used).map((x) => x.wiki).join(', ')}`);
  for (const l of S.logs) console.log(`  LLM ${l.group}: ${l.model}${l.cached ? ' (캐시)' : ` ${(l.ms / 1000).toFixed(1)}s`}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
