import Link from 'next/link';
import { getTasks, liveRoleStats, LLM_TARGET } from '@/lib/data';
import { Badge, Card, PageHeader, link } from '@/components/ui';

export const dynamic = 'force-dynamic';

function Gauge({ v, label }: { v: number; label: string }) {
  const r = 34, c = 2 * Math.PI * r;
  return (
    <div className="relative size-[88px] shrink-0">
      <svg viewBox="0 0 88 88" className="size-full -rotate-90"><circle cx="44" cy="44" r={r} fill="none" stroke="#2f343c" strokeWidth="8" /><circle cx="44" cy="44" r={r} fill="none" stroke={v >= 0.8 ? '#32a467' : v >= 0.7 ? '#4c90f0' : '#ec9a3c'} strokeWidth="8" strokeDasharray={`${c * v} ${c}`} strokeLinecap="butt" /></svg>
      <div className="absolute inset-0 grid place-items-center text-center"><div><div className="text-[20px] font-semibold tabular-nums leading-none">{Math.round(v * 100)}%</div><div className="text-[10px] text-[var(--muted)] mt-0.5">{label}</div></div></div>
    </div>
  );
}
const Bar = ({ v, c }: { v: number; c: string }) => <div className="h-1.5 w-full rounded-sm bg-[#1a1e24] overflow-hidden"><div className="h-full" style={{ width: `${v * 100}%`, background: c }} /></div>;
const AUTO: Record<string, string> = { manual: '수동', assisted: '초안+승인', automatable: '자동화 가능' };

export default function Agents() {
  const t = getTasks();
  if (!t) return <><PageHeader title="AI 직원 제안" /><Card>Task 정의(pipeline/tasks.ts)가 아직 실행되지 않았습니다.</Card></>;
  const roles = liveRoleStats(t.roles, t.tasks);
  return (
    <>
      <PageHeader title="AI 직원 제안" sub="FDE agent가 지식 베이스·이슈·접근 현황을 바탕으로 제안하는 AI 직원. 충족률은 입력 데이터·접근 자동화·규칙 정의의 평균이고, 실제 가동은 관련 규칙이 승인된 업무부터 시작합니다."
        right={<Link href="/approvals" className={`text-[12px] ${link}`}>승인 큐로 →</Link>} />
      <div className="grid grid-cols-2 gap-4 items-start">
        {roles.map((r) => (
          <Card key={r.role} pad={false} className={r.role === 'finance' ? 'border-t-2 border-t-[var(--teal)]' : 'border-t-2 border-t-[var(--violet)]'}>
            <div className="p-4 flex gap-4 border-b border-[var(--line)]">
              <Gauge v={r.coverage} label="충족률" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Badge tone={r.role === 'finance' ? 'teal' : 'violet'}>{r.label}</Badge>
                  <Badge tone="gray">운영 목표 모델 · {LLM_TARGET.split(' (')[0]}</Badge>
                </div>
                <h2 className="mt-1.5 text-[16px] font-semibold">{r.title}</h2>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--fg-2)]">{r.pitch}</p>
              </div>
            </div>
            <div className="grid grid-cols-4 border-b border-[var(--line)] text-center">
              {[['맡을 업무', r.tasks], ['데이터 준비', `${r.ready}/${r.tasks}`], ['규칙 승인', `${r.rulesApproved}/${r.rulesTotal}`], ['지금 가동', `${r.live}/${r.tasks}`]].map(([k, v], n) => (
                <div key={k} className={`py-2.5 ${n ? 'border-l border-[var(--line)]' : ''}`}><div className="text-[18px] font-semibold tabular-nums">{v}</div><div className="text-[10.5px] text-[var(--muted)]">{k}</div></div>
              ))}
            </div>
            <ul>
              {r.taskRows.map((task) => (
                <li key={task.slug} className="px-4 py-2.5 border-b border-[var(--line-soft)]">
                  <div className="flex items-center gap-2">
                    <span className={`size-2 rounded-full ${task.live ? 'bg-[var(--green)]' : task.ready ? 'bg-[var(--accent)]' : 'bg-[var(--amber)]'}`} title={task.live ? '가동' : task.ready ? '규칙 승인 대기' : '데이터 보완 필요'} />
                    <span className="text-[13px] font-medium">{task.name}</span>
                    <span className="text-[11px] text-[var(--muted)]">· {task.frequency} · {AUTO[task.automation_level] ?? task.automation_level}{task.approval_required ? ' · 사람 승인' : ''}</span>
                    <span className="ml-auto text-[12px] tabular-nums font-semibold">{Math.round(task.coverage * 100)}%</span>
                  </div>
                  <div className="mt-1.5 grid grid-cols-3 gap-2 text-[10.5px] text-[var(--muted)]">
                    <div>데이터 <Bar v={task.components.data} c="#4c90f0" /></div>
                    <div>접근 자동화 <Bar v={task.components.access} c="#13c9ba" /></div>
                    <div>규칙 {task.approved}/{task.governed_by.length} 승인 <Bar v={task.governed_by.length ? task.approved / task.governed_by.length : 0} c="#32a467" /></div>
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--muted)]">트리거: {task.trigger} → {task.output}</div>
                  {task.gaps.length > 0 && <div className="mt-1 flex flex-wrap gap-1">{task.gaps.map((g) => <span key={g} className="rounded-[2px] border border-[#7a5124] bg-[#46301a]/50 px-1.5 text-[10.5px] text-[#fbd7a8]">{g}</span>)}</div>}
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-0">
              <div className="p-4 border-r border-[var(--line)]">
                <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)] mb-1.5">첫 주에 할 일</div>
                <ol className="list-decimal pl-4 space-y-1 text-[12px] text-[var(--fg-2)]">{r.first_week?.map((x) => <li key={x}>{x}</li>)}</ol>
              </div>
              <div className="p-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)] mb-1.5">하지 않는 것·승인 규칙</div>
                <ul className="list-disc pl-4 space-y-1 text-[12px] text-[var(--fg-2)]">{r.guardrails?.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            </div>
          </Card>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-[var(--muted)]">충족률·Task 정의는 프로토타입 실행 모델(Claude)이 만든 결과입니다. 운영 목표 모델(Qwen·Kimi)로 바꾸면 같은 문서로 다시 실행해 정답지로 비교합니다.</p>
    </>
  );
}
