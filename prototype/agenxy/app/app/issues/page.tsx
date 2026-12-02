import Link from 'next/link';
import { getIssues, type IssueRow } from '@/lib/data';
import { Badge, BarRow, Card, PageHeader, Stat, link } from '@/components/ui';
import { docName } from '@/lib/ko';
import { KIND_LABEL, SEV } from '@/components/labels';

export const dynamic = 'force-dynamic';

const ROLE: Record<string, string> = { finance: '재무 AI', sourcing: '소싱·물류 AI' };

function DataTable({ i }: { i: IssueRow }) {
  const d = (i.data ?? {}) as Record<string, unknown>;
  const rows = (d.rows ?? d.lines ?? d.skus) as Record<string, unknown>[] | undefined;
  if (!Array.isArray(rows) || !rows.length) return null;
  const cols = Object.keys(rows[0]).filter((k) => !['cd_name', 'pl_name'].includes(k));
  return (
    <table className="mt-2 w-full text-[11.5px]">
      <thead><tr>{cols.map((c) => <th key={c} className="text-left font-medium text-[var(--muted)] border-b border-[var(--line)] px-2 py-1">{c}</th>)}</tr></thead>
      <tbody>{rows.map((r, n) => {
        const bad = (r.pl_qty !== undefined && r.pl_qty !== r.cd_qty) || r.book !== r.bank;
        return <tr key={n} className={bad && (r.pl_qty !== undefined || r.bank !== undefined) ? 'bg-[#4a2225]/40' : ''}>{cols.map((c) => <td key={c} className="px-2 py-1 border-b border-[var(--line-soft)] tabular-nums">{Array.isArray(r[c]) ? (r[c] as string[]).join(', ') : String(r[c] ?? '–')}</td>)}</tr>;
      })}</tbody>
    </table>
  );
}

export default async function Issues({ searchParams }: { searchParams: Promise<{ kind?: string; sev?: string; role?: string }> }) {
  const all = getIssues();
  const f = await searchParams;
  const list = all.filter((i) => (!f.kind || i.kind === f.kind) && (!f.sev || i.severity === f.sev) && (!f.role || i.role === f.role));
  const facet = (key: 'kind' | 'severity' | 'role', label: (v: string) => string, param: string) => {
    const counts = Object.entries(all.reduce<Record<string, number>>((m, i) => ((m[i[key] ?? ''] = (m[i[key] ?? ''] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);
    const max = Math.max(...counts.map(([, n]) => n));
    return counts.map(([v, n]) => {
      const on = (f as Record<string, string | undefined>)[param] === v;
      const q = new URLSearchParams({ ...(f as Record<string, string>) }); if (on) q.delete(param); else q.set(param, v);
      return <li key={v}><Link href={`/issues?${q}`} className={`block rounded-[2px] px-1 ${on ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--hover)]'}`}><BarRow label={label(v)} value={n} max={max} tone={key === 'severity' ? SEV[v]?.tone : 'blue'} /></Link></li>;
    });
  };
  const n = (s: string) => all.filter((i) => i.severity === s).length;

  return (
    <div className="grid grid-cols-[240px_1fr] gap-4 items-start">
      <aside className="space-y-3 sticky top-[64px]">
        <Card title="심각도"><ul>{facet('severity', (v) => SEV[v]?.label ?? v, 'sev')}</ul></Card>
        <Card title="유형" right={Object.keys(KIND_LABEL).length}><ul>{facet('kind', (v) => KIND_LABEL[v] ?? v, 'kind')}</ul></Card>
        <Card title="담당 AI 역할"><ul>{facet('role', (v) => ROLE[v] ?? v, 'role')}</ul></Card>
        {(f.kind || f.sev || f.role) && <Link href="/issues" className={`block text-[12px] ${link}`}>필터 지우기</Link>}
      </aside>
      <div className="min-w-0 space-y-4">
        <PageHeader title="이슈·교차 검증" sub="문서끼리 대조해 찾은 불일치·위반·기한 문제 (3단계). 코드 대조가 기본이고, 대화에만 있는 기한·약속은 LLM이 검토합니다." />
        <div className="grid grid-cols-5 gap-2">
          <Stat label="이슈" value={all.length} sub={`코드 ${all.filter((i) => i.method === 'code').length} · LLM ${all.filter((i) => i.method === 'llm').length}`} tone="blue" />
          <Stat label="높음" value={n('high')} sub="즉시 조치" tone="red" />
          <Stat label="확인" value={n('warn')} tone="amber" />
          <Stat label="참고·허용" value={n('info')} sub="규칙상 허용 포함" tone="gray" />
          <Stat label="사람에게 질문" value={all.reduce((s, i) => s + i.questions.length, 0)} sub="답을 받으면 규칙에 반영" tone="violet" />
        </div>
        <div className="space-y-3">
          {list.map((i) => (
            <Card key={i.id} pad={false} className={i.severity === 'high' ? 'border-l-2 border-l-[var(--red)]' : i.severity === 'warn' ? 'border-l-2 border-l-[var(--amber)]' : ''}>
              <div className="px-4 py-3">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Badge tone={SEV[i.severity]?.tone}>{SEV[i.severity]?.label}</Badge>
                  <Badge tone="blue">{KIND_LABEL[i.kind] ?? i.kind}</Badge>
                  <Badge tone={i.method === 'llm' ? 'violet' : 'gray'}>{i.method === 'llm' ? 'LLM 검토' : '코드 대조'}</Badge>
                  <span className="text-[11px] text-[var(--muted)]">→ {ROLE[i.role ?? ''] ?? ''}</span>
                  <span className="ml-auto mono text-[10.5px] text-[#5f6b7c]">{i.id}</span>
                </div>
                <h3 className="text-[14px] font-semibold">{i.title}</h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--fg-2)]">{i.detail}</p>
                <DataTable i={i} />
                <div className="mt-2.5 grid grid-cols-[1fr_1fr] gap-3">
                  <div className="rounded-[2px] border border-[#2d5b9a] bg-[#1c3456]/40 px-2.5 py-1.5 text-[12px]"><span className="text-[#8abbff] font-medium">권장 조치 · </span>{i.suggestedAction}</div>
                  {i.questions[0] ? (
                    <div className="rounded-[2px] border border-[#5a4a91] bg-[#33294f]/40 px-2.5 py-1.5 text-[12px]"><span className="text-[#bdadff] font-medium">질문 → {i.questions[0].audience} · </span>{i.questions[0].prompt}{i.questions[0].answer && <span className="text-[#72ca9b]"> — 답: {i.questions[0].answer}</span>}</div>
                  ) : <div />}
                </div>
                {i.evidence.length > 0 && (
                  <ul className="mt-2.5 space-y-0.5 text-[11.5px]">
                    {i.evidence.map((e, n) => <li key={n} className="truncate text-[var(--muted)]"><Link className={link} href={`/documents/${e.doc}`}>{docName(e.doc)}</Link>{e.quote && <> — “{e.quote}”</>}</li>)}
                  </ul>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
