import Link from 'next/link';
import { getOverview, getScore, getTasks, getWikiPages, KIND_LABEL } from '@/lib/data';
import { Badge, BarRow, Card, Dot, PageHeader, Stat, td, link, type Tone } from '@/components/ui';

export const dynamic = 'force-dynamic';

const AUD: Record<string, Tone> = { 이서윤: 'teal', 류양: 'violet', 대표: 'amber', '동행 담당자': 'blue' };

export default function Home() {
  const o = getOverview();
  const m = o.merge;
  const byKind = Object.entries(Object.groupBy(o.docs, (d) => d.kind));
  const warnRules = o.rules.filter((r) => r.severity !== 'info');
  const doneN = o.stages.filter((s) => s.done).length;
  const typeRows = m ? Object.entries(m.entities.by_type).sort((a, b) => b[1].before - a[1].before) : [];
  const maxBefore = Math.max(1, ...typeRows.map(([, v]) => v.before));
  const openQ = o.questions.filter((q) => q.status === 'open');
  const score = getScore() as { summary: { issues: string; tasks: string; entities: number; extra_issues: number } } | null;
  const tasks = getTasks();
  const approvedWiki = getWikiPages().filter((w) => w.status === 'approved').length;

  return (
    <div className="grid grid-cols-[280px_1fr] gap-4 items-start">
      {/* 좌측 패싯 패널 */}
      <aside className="space-y-3 sticky top-[64px]">
        <Card pad={false}>
          <div className="h-1 bg-[var(--green)]" style={{ width: `${(doneN / o.stages.length) * 100}%` }} />
          <div className="px-3 pt-3 pb-2">
            <div className="text-[15px] font-semibold">지식 베이스 구축</div>
            <div className="text-[11px] text-[var(--muted)]">파이프라인 {doneN}/{o.stages.length} 단계 완료</div>
          </div>
          <ol className="pb-2">
            {o.stages.map((s) => (
              <li key={s.n} className="flex items-center gap-2.5 px-3 py-1.5 border-t border-[var(--line-soft)]">
                <span className={`grid place-items-center size-5 rounded-full text-[10px] font-semibold ${s.done ? 'bg-[#1d3b2c] text-[#72ca9b] border border-[#2b6b49]' : 'border border-[var(--line)] text-[var(--muted)]'}`}>{s.done ? '✓' : s.n}</span>
                <div className="min-w-0 flex-1">
                  <div className={`text-[12px] ${s.done ? '' : 'text-[var(--muted)]'}`}>{s.name}</div>
                  <div className="text-[11px] text-[var(--muted)] truncate">{s.method} · {s.detail}</div>
                </div>
              </li>
            ))}
          </ol>
        </Card>

        <Card title="문서 종류" right={`${o.docs.length}건`}>
          <ul>
            {byKind.map(([k, ds]) => {
              const done = ds!.filter((d) => d.extraction).length;
              return <li key={k}><BarRow label={KIND_LABEL[k] ?? k} value={done} max={Math.max(...byKind.map(([, x]) => x!.length))} right={`${done}/${ds!.length}`} /></li>;
            })}
          </ul>
        </Card>

        {m && (
          <Card title="LLM 호출 (2단계)" right="재생 가능">
            <ul className="space-y-1.5 text-[12px]">
              {m.llm.map((l) => (
                <li key={l.group} className="flex items-center gap-2">
                  <Dot tone="blue" /><span className="w-16">{l.group}</span>
                  <span className="mono text-[var(--muted)] truncate">{l.model}</span>
                  <span className="ml-auto text-[var(--muted)] tabular-nums">{l.cached ? '캐시' : `${(l.ms / 1000).toFixed(0)}s`}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] text-[var(--muted)]">1단계 토큰 입력 {o.totals.inTok.toLocaleString()} · 출력 {o.totals.outTok.toLocaleString()}</p>
          </Card>
        )}
      </aside>

      {/* 우측 본문 */}
      <div className="min-w-0 space-y-4">
        <PageHeader title="구축 현황" sub="FDE agent가 문서를 흡수해 엔티티·관계·규칙으로 정리하고, 모르는 것만 사람에게 묻는 과정"
          right={<span className="text-[11px] text-[var(--muted)]">{m ? `최근 실행 ${m.run_at.slice(0, 16).replace('T', ' ')}` : ''}</span>} />

        <div className="grid grid-cols-6 gap-2">
          <Stat label="원본 문서" value={o.docs.length} sub={`${byKind.length}종`} tone="gray" />
          <Stat label="엔티티 후보" value={o.totals.entities} sub="1단계 · 중복 포함" tone="violet" />
          <Stat label="병합 후 엔티티" value={m?.entities.after ?? '–'} sub={m ? `−${Math.round((1 - m.entities.after / m.entities.before) * 100)}% 중복 제거` : '2단계 후'} tone="blue" />
          <Stat label="관계" value={m?.relations.after ?? o.totals.relations} sub={m ? `후보 ${m.relations.before}에서 정리` : '후보'} tone="teal" />
          <Stat label="규칙 후보" value={o.totals.rules} sub={`경고·차단 ${warnRules.length}`} tone="amber" />
          <Stat label="발견된 이슈" value={o.issues.length} sub={`높음 ${o.issues.filter((i) => i.severity === 'high').length} · 질문 ${openQ.length}`} tone="red" />
        </div>

        {m && (
          <div className="grid grid-cols-[1.15fr_1fr] gap-4">
            <Card title="엔티티 병합 — 타입별 후보 → 정규화" right={`${m.entities.before} → ${m.entities.after}`}>
              <table className="w-full text-[12px]">
                <tbody>
                  {typeRows.map(([t, v]) => (
                    <tr key={t}>
                      <td className="py-[3px] pr-2 w-36 text-[var(--fg-2)]">{t}</td>
                      <td className="py-[3px]">
                        <div className="relative h-3.5 rounded-sm bg-[#1a1e24]">
                          <div className="absolute inset-y-0 left-0 rounded-sm bg-[#4a525d]" style={{ width: `${(v.before / maxBefore) * 100}%` }} />
                          <div className="absolute inset-y-0 left-0 rounded-sm bg-[var(--accent)]" style={{ width: `${Math.max(0.6, (v.after / maxBefore) * 100)}%` }} />
                        </div>
                      </td>
                      <td className="py-[3px] pl-2 w-20 text-right tabular-nums"><span className="text-[var(--muted)]">{v.before}</span> → <b>{v.after}</b></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-[var(--muted)]">
                <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-sm bg-[#4a525d]" />후보</span>
                <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-sm bg-[var(--accent)]" />병합 후</span>
                <span>· 코드 키 {m.methods.code ?? 0} · LLM 판단 {m.methods.llm ?? 0} · 미해결 언급 {m.unresolved.length}</span>
                <Link href="/entities" className={`ml-auto ${link}`}>병합 상세 →</Link>
              </div>
            </Card>

            <Card title="FDE → 사람 질문" right={`열림 ${openQ.length}`} pad={false}>
              <ul>
                {openQ.map((q) => (
                  <li key={q.id} className="px-3 py-2.5 border-b border-[var(--line-soft)] last:border-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Badge tone={q.kind === 'entity_merge' ? 'blue' : 'violet'}>{q.kind === 'entity_merge' ? '병합 확인' : q.kind === 'sku_mapping' ? '품목 매핑' : q.kind === 'issue_check' ? '이슈 확인' : '연결 확인'}</Badge>
                      <Badge tone={AUD[q.audience ?? ''] ?? 'gray'}>→ {q.audience}</Badge>
                      <span className="ml-auto text-[10px] text-[var(--muted)]">{q.stage}단계</span>
                    </div>
                    <p className="text-[12px] leading-relaxed text-[var(--fg-2)]">{q.prompt}</p>
                    <div className="mt-1.5 flex gap-1.5">
                      {(q.options ?? []).map((op) => <span key={op} className="rounded-[2px] border border-[var(--line)] bg-[var(--panel-2)] px-2 py-[1px] text-[11px] text-[var(--fg-2)]">{op}</span>)}
                    </div>
                  </li>
                ))}
                {!openQ.length && <li className="px-3 py-4 text-[12px] text-[var(--muted)]">열린 질문이 없습니다.</li>}
              </ul>
            </Card>
          </div>
        )}

        <div className="grid grid-cols-[1.4fr_1fr] gap-4">
          <Card title="교차 검증 — 주요 이슈" right={<Link href="/issues" className={link}>전체 {o.issues.length} →</Link>} pad={false}>
            <table className="w-full text-[12px]">
              <tbody>
                {[...o.issues].sort((a, b) => ['high', 'warn', 'info'].indexOf(a.severity) - ['high', 'warn', 'info'].indexOf(b.severity)).slice(0, 9).map((i) => (
                  <tr key={i.id} className="hover:bg-[var(--hover)]">
                    <td className={`${td} w-14`}><Badge tone={i.severity === 'high' ? 'red' : i.severity === 'warn' ? 'amber' : 'gray'}>{i.severity === 'high' ? '높음' : i.severity === 'warn' ? '확인' : '참고'}</Badge></td>
                    <td className={td}>{i.title}</td>
                    <td className={`${td} whitespace-nowrap text-[11px] text-[var(--muted)]`}>{i.method === 'llm' ? 'LLM' : '코드'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <div className="space-y-4">
            {score && (
              <Card title="정답지 채점 (5단계)" right="평가 전용 · FDE에는 비공개">
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[['이슈 탐지', score.summary.issues], ['Task 후보', score.summary.tasks], ['엔티티', `${Math.round(score.summary.entities * 100)}%`]].map(([k, v]) => (
                    <div key={k} className="rounded-[2px] bg-[#1a1e24] border border-[var(--line-soft)] py-2"><div className="text-[18px] font-semibold tabular-nums">{v}</div><div className="text-[10.5px] text-[var(--muted)]">{k}</div></div>
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-[var(--muted)]">정답지 밖 탐지 {score.summary.extra_issues}건(데이터로 뒷받침됨) · SKU는 문서에 등장한 24종 기준</p>
              </Card>
            )}
            {tasks && (
              <Card title="AI 직원 제안" right={<Link href="/agents" className={link}>상세 →</Link>}>
                <ul className="space-y-2">
                  {tasks.roles.map((r) => (
                    <li key={r.role} className="flex items-center gap-3 text-[12px]">
                      <Badge tone={r.role === 'finance' ? 'teal' : 'violet'}>{r.label}</Badge>
                      <span className="text-[var(--fg-2)]">Task {r.tasks} · 데이터 준비 {r.ready}</span>
                      <span className="ml-auto tabular-nums font-semibold">{Math.round(r.coverage * 100)}%</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[11px] text-[var(--muted)]">실제 가동은 관련 규칙이 승인된 업무부터 — <Link href="/approvals?tab=knowledge" className={link}>지식 승인 대기 {o.wikiCount - approvedWiki}건</Link></p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
