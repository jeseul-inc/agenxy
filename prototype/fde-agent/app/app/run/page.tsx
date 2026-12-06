import fs from 'fs';
import path from 'path';
import { DATA_DIR, getExtractions, getRunEvents, getTasks, getWikiPages } from '@/lib/data';
import { PageHeader } from '@/components/ui';
import RunReplay, { type REvent } from '@/components/RunReplay';

export const dynamic = 'force-dynamic';

// 실제 실행 기록을 시간순 이벤트로 재구성한다 (1회 실행 → 재생)
export default function Run() {
  const ev: REvent[] = [];
  for (const x of getExtractions().sort((a, b) => a.extracted_at.localeCompare(b.extracted_at))) {
    const r = x.result;
    ev.push({ stage: 1, kind: 'read_doc', tone: 'blue', title: x.path, detail: `${x.model.replace('claude-', '')} · 엔티티 ${r.entities.length} · 규칙 ${r.rules.length} · ${(x.ms / 1000).toFixed(0)}s`, delta: { docs: 1, entities: r.entities.length, rules: r.rules.length } });
    for (const rule of r.rules.filter((y) => y.severity === 'block')) ev.push({ stage: 1, kind: 'rule', tone: 'amber', title: `[${rule.scope}] ${rule.statement}` });
  }
  const runs = getRunEvents().sort((a, b) => a.runId.localeCompare(b.runId) || a.seq - b.seq);
  const p = (e: (typeof runs)[number]) => e.payload as Record<string, unknown>;
  for (const e of runs.filter((r) => r.runId.startsWith('merge-'))) {
    const d = p(e);
    if (e.type === 'stage_start') ev.push({ stage: 2, kind: 'stage', tone: 'violet', title: `엔티티 병합 시작 — 후보 ${d.candidates}, 코드 키 ${d.keyed}` });
    if (e.type === 'llm_call') ev.push({ stage: 2, kind: 'llm', tone: 'violet', title: `LLM 판단: ${d.group}`, detail: String(d.model) });
    if (e.type === 'merge') ev.push({ stage: 2, kind: 'merge', tone: 'green', title: `${d.name}`, detail: `표기 ${(d.forms as string[]).length}종 → 1 (${(d.forms as string[]).slice(0, 4).join(' · ')})`, delta: { merged: 1 } });
    if (e.type === 'ask_user') ev.push({ stage: 2, kind: 'ask', tone: 'amber', title: `→ ${d.audience}: ${String(d.prompt).slice(0, 90)}…`, delta: { questions: 1 } });
    if (e.type === 'stage_done') ev.push({ stage: 2, kind: 'done', tone: 'green', title: `병합 완료 — ${d.before} → ${d.after} 엔티티, 관계 ${d.relations}`, delta: { merged: Number(d.after) - ev.filter((x) => x.kind === 'merge').length } });
  }
  for (const e of runs.filter((r) => r.runId.startsWith('validate-'))) {
    const d = p(e);
    if (e.type === 'stage_start') ev.push({ stage: 3, kind: 'stage', tone: 'violet', title: '교차 검증 시작 — 코드 대조 9종 + LLM 검토' });
    if (e.type === 'issue') ev.push({ stage: 3, kind: d.severity === 'high' ? 'ISSUE' : 'issue', tone: d.severity === 'high' ? 'red' : d.severity === 'warn' ? 'amber' : 'gray', title: String(d.title), detail: d.method === 'llm' ? 'LLM 검토' : '코드 대조', delta: { issues: 1 } });
    if (e.type === 'stage_done') ev.push({ stage: 3, kind: 'done', tone: 'green', title: `교차 검증 완료 — 이슈 ${d.issues} (코드 ${d.code}, LLM ${d.llm})` });
  }
  const wiki = getWikiPages();
  ev.push({ stage: 4, kind: 'stage', tone: 'violet', title: `지식 베이스 작성 — 규칙 후보 → 위키 페이지` });
  for (const w of wiki) ev.push({ stage: 4, kind: 'write_wiki', tone: 'blue', title: w.title, detail: `${w.type} · 출처 ${w.fm.sources.length} · needs_review`, delta: { wiki: 1 } });
  const t = getTasks();
  for (const task of t?.tasks ?? []) ev.push({ stage: 4, kind: 'task', tone: 'violet', title: task.name, detail: `${task.role === 'finance' ? '재무 AI' : '소싱·물류 AI'} · 충족률 ${Math.round(task.coverage * 100)}%`, delta: { tasks: 1 } });
  for (const r of t?.roles ?? []) ev.push({ stage: 4, kind: 'propose', tone: 'green', title: `AI 직원 제안: ${r.title ?? r.label}`, detail: `Task ${r.tasks} · 평균 충족률 ${Math.round(r.coverage * 100)}%` });
  for (const e of runs.filter((r) => r.runId.startsWith('finance-demo'))) {
    const d = p(e);
    if (e.type === 'agent_start') ev.push({ stage: 5, kind: 'agent', tone: 'violet', title: `재무 AI 시작 — 승인된 지식 ${d.approved_pages}쪽만 사용 (승인 전 ${d.pending_pages}쪽 제외)` });
    if (e.type === 'event_in') ev.push({ stage: 5, kind: 'event', tone: 'blue', title: String(d.title), detail: `${String(d.at).slice(0, 16).replace('T', ' ')} · ${d.channel}` });
    if (e.type === 'check') ev.push({ stage: 5, kind: `check:${d.result}`, tone: d.result === 'ok' ? 'green' : d.result === 'warn' ? 'amber' : 'red', title: String(d.item), detail: String(d.detail).slice(0, 110) });
    if (e.type === 'warning') ev.push({ stage: 5, kind: 'warning', tone: d.level === 'high' ? 'red' : 'amber', title: String(d.text).slice(0, 130) });
    if (e.type === 'draft') ev.push({ stage: 5, kind: 'draft', tone: 'green', title: `승인 큐에 초안 등록: ${d.title}`, delta: { drafts: 1 } });
  }
  const merge = fs.existsSync(path.join(DATA_DIR, 'pipeline/merge.json'));
  return (
    <>
      <PageHeader title="FDE 진행 재생" sub={`실제 실행 기록(추출 JSON·run_events)을 시간순으로 다시 보여 줍니다. 이벤트 ${ev.length}개${merge ? '' : ' (2단계 이후 기록 없음)'} · 프로토타입 실행 모델 Claude`} />
      <RunReplay events={ev} />
    </>
  );
}
