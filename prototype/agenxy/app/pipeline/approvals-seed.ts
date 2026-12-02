// 위키 페이지마다 "지식 승인" 요청을 승인 큐에 올린다 (멱등).
// --demo-approve: 재무 AI 데모 전제 조건으로 일부 페이지를 대표 승인 처리한다(시연 설정임을 기록).
// 사용: npx tsx pipeline/approvals-seed.ts [--demo-approve]
import { eq, inArray } from 'drizzle-orm';
import { db, schema } from '../db/client';
import { decide } from '../lib/approve';

const NOW = new Date().toISOString();
const pages = db.select().from(schema.wikiPages).all();
const existing = new Set(db.select().from(schema.approvals).where(eq(schema.approvals.kind, 'wiki_page')).all().map((a) => a.id));
for (const p of pages) {
  const id = `apv:${p.id}`;
  if (existing.has(id)) continue;
  db.insert(schema.approvals).values({ id, kind: 'wiki_page', targetId: p.id, role: p.ownerRole ?? 'finance', title: `지식 승인 — ${p.title}`, status: 'pending', createdAt: NOW,
    draft: { type: p.type, summary: (p.frontmatter as Record<string, unknown>).summary ?? null, confidence: p.confidence, sources: ((p.frontmatter as Record<string, unknown>).sources as string[] ?? []).length } }).run();
}
// 승인되지 않은 위키를 다시 만들었을 때 남은 고아 요청 정리
const ids = pages.map((p) => `apv:${p.id}`);
const orphans = db.select().from(schema.approvals).where(eq(schema.approvals.kind, 'wiki_page')).all().filter((a) => !ids.includes(a.id)).map((a) => a.id);
if (orphans.length) db.delete(schema.approvals).where(inArray(schema.approvals.id, orphans)).run();

if (process.argv.includes('--demo-approve')) {
  // 재무 AI 데모에 쓰는 지식: 결제조건(거래처 페이지)과 입금·지급·발票 규칙. 환율 기준은 질문이 열려 있어 승인하지 않는다.
  const DEMO = ['wiki:customer-glowlab', 'wiki:supplier-fangze', 'wiki:supplier-yueyan', 'wiki:rule-buyer-shortfall-bank-fee-tolerance', 'wiki:rule-yueyan-balance-deadline', 'wiki:rule-chase-missing-purchase-fapiao', 'wiki:rule-glowlab-overdue-phone-reminder'];
  for (const w of DEMO) if (pages.some((p) => p.id === w)) decide(`apv:${w}`, 'approved', '박도현(대표)', '시연 설정: 재무 AI 데모 전 대표 승인으로 가정');
  console.log(`데모 승인 ${DEMO.length}건`);
}
const all = db.select().from(schema.approvals).all();
console.log(`승인 큐: ${all.length}건 (대기 ${all.filter((a) => a.status === 'pending').length}, 승인 ${all.filter((a) => a.status === 'approved').length})`);
