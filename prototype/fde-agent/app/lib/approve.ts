// 승인 처리 — 화면(서버 액션)과 시연 설정 스크립트가 함께 쓴다.
// wiki_page 승인 → 위키 페이지 status=approved, 연결된 Rule 엔티티도 approved (이때부터 AI 직원이 사용 가능)
import { eq } from 'drizzle-orm';
import { db, schema } from '../db/client';

export function decide(id: string, decision: 'approved' | 'rejected', by: string, note?: string) {
  const a = db.select().from(schema.approvals).where(eq(schema.approvals.id, id)).get();
  if (!a) throw new Error(`승인 항목 없음: ${id}`);
  const at = new Date().toISOString();
  db.transaction((tx) => {
    tx.update(schema.approvals).set({ status: decision, decidedBy: by, decidedAt: at, note: note ?? null }).where(eq(schema.approvals.id, id)).run();
    if (a.kind === 'wiki_page' && a.targetId) {
      const status = decision === 'approved' ? 'approved' : 'needs_review';
      const page = tx.select().from(schema.wikiPages).where(eq(schema.wikiPages.id, a.targetId)).get();
      if (page) tx.update(schema.wikiPages).set({ status, frontmatter: { ...(page.frontmatter as Record<string, unknown>), status, approved_by: decision === 'approved' ? by : null, approved_at: decision === 'approved' ? at : null } }).where(eq(schema.wikiPages.id, a.targetId)).run();
      if (a.targetId.startsWith('wiki:rule-')) tx.update(schema.entities).set({ status }).where(eq(schema.entities.id, `rule:${a.targetId.slice(10)}`)).run();
    }
  });
}

export function answerQuestion(id: string, answer: string, by: string) {
  db.update(schema.questions).set({ answer, answeredBy: by, status: 'answered' }).where(eq(schema.questions.id, id)).run();
}
