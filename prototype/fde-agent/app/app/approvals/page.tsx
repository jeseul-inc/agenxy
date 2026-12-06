import Link from 'next/link';
import { getApprovals, getWikiPages } from '@/lib/data';
import { decideAction } from '@/app/actions';
import { Badge, Card, PageHeader, Stat, link, type Tone } from '@/components/ui';

export const dynamic = 'force-dynamic';

type Draft = {
  event: { id: string; at: string; channel: string; title: string; payload: Record<string, unknown> };
  title: string; summary: string; checks: { item: string; result: string; detail: string }[]; entries: { side: string; account: string; amount: number; memo?: string }[];
  warnings: { level: string; text: string; due?: string }[]; proposals: { action: string; requires_approval: boolean; approver: string }[];
  citations: string[]; not_used: { wiki: string; reason: string }[]; resolves: string[];
};
const RES: Record<string, Tone> = { ok: 'green', warn: 'amber', fail: 'red' };
const LV: Record<string, Tone> = { high: 'red', warn: 'amber', info: 'gray' };
const ST: Record<string, { l: string; t: Tone }> = { pending: { l: '대기', t: 'amber' }, approved: { l: '승인됨', t: 'green' }, rejected: { l: '반려', t: 'red' } };

function Decide({ id, status }: { id: string; status: string }) {
  if (status !== 'pending') return null;
  return (
    <form action={decideAction} className="flex gap-1.5">
      <input type="hidden" name="id" value={id} />
      <button name="decision" value="approved" className="h-7 rounded-[3px] bg-[#238551] px-3 text-[12px] font-medium text-white hover:bg-[#1c6e42]">승인</button>
      <button name="decision" value="rejected" className="h-7 rounded-[3px] border border-[var(--line)] bg-[var(--panel-2)] px-3 text-[12px] text-[var(--fg-2)] hover:bg-[var(--hover)]">반려</button>
    </form>
  );
}

export default async function Approvals({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const tab = (await searchParams).tab === 'knowledge' ? 'knowledge' : 'ai';
  const all = getApprovals();
  const wiki = new Map(getWikiPages().map((w) => [w.id, w]));
  const ai = all.filter((a) => a.kind === 'ai_draft').sort((a, b) => (a.createdAt ?? '').localeCompare(b.createdAt ?? ''));
  const kn = all.filter((a) => a.kind === 'wiki_page').sort((a, b) => (a.status === b.status ? 0 : a.status === 'pending' ? -1 : 1));
  const T = (k: string, label: string, n: number) => <Link href={`/approvals?tab=${k}`} className={`h-8 px-3 inline-flex items-center gap-2 border-b-2 text-[12.5px] ${tab === k ? 'border-[var(--accent)] text-white' : 'border-transparent text-[var(--muted)] hover:text-[var(--fg)]'}`}>{label}<span className="rounded-full bg-[var(--panel-2)] px-1.5 text-[10.5px]">{n}</span></Link>;

  return (
    <>
      <PageHeader title="승인 큐" sub="AI 직원은 초안까지만 만들고, 돈이 나가거나 외부에 연락하거나 지식을 확정하는 일은 사람이 승인합니다." />
      <div className="grid grid-cols-4 gap-2 mb-4">
        <Stat label="AI 초안 대기" value={ai.filter((a) => a.status === 'pending').length} sub="재무 AI 데모 3건" tone="teal" />
        <Stat label="지식 승인 대기" value={kn.filter((a) => a.status === 'pending').length} sub="위키 페이지" tone="amber" />
        <Stat label="승인된 지식" value={kn.filter((a) => a.status === 'approved').length} sub="AI가 근거로 쓸 수 있음" tone="green" />
        <Stat label="반려" value={all.filter((a) => a.status === 'rejected').length} tone="gray" />
      </div>
      <div className="mb-3 flex gap-1 border-b border-[var(--line)]">{T('ai', 'AI 직원 초안', ai.length)}{T('knowledge', '지식 승인', kn.length)}</div>

      {tab === 'ai' && (
        <div className="space-y-4">
          {ai.map((a) => {
            const d = a.draft as unknown as Draft;
            return (
              <Card key={a.id} pad={false}>
                <div className="px-4 py-3 border-b border-[var(--line)] flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
                      <Badge tone="teal">재무 AI</Badge><span>{d.event.at.slice(0, 16).replace('T', ' ')} · {d.event.channel}</span><span>· 사건: {d.event.title}</span>
                      <Badge tone={ST[a.status].t}>{ST[a.status].l}</Badge>{a.decidedBy && <span>{a.decidedBy}</span>}
                    </div>
                    <h3 className="mt-1 text-[14.5px] font-semibold">{d.title}</h3>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--fg-2)]">{d.summary}</p>
                  </div>
                  <Decide id={a.id} status={a.status} />
                </div>
                <div className="grid grid-cols-[1.3fr_1fr]">
                  <div className="p-4 border-r border-[var(--line)] space-y-3">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)] mb-1">대조</div>
                      <table className="w-full text-[12px]"><tbody>{d.checks.map((c, n) => (
                        <tr key={n} className="border-b border-[var(--line-soft)] align-top"><td className="py-1 pr-2 w-14"><Badge tone={RES[c.result] ?? 'gray'}>{c.result}</Badge></td><td className="py-1 pr-2 font-medium whitespace-nowrap">{c.item}</td><td className="py-1 text-[var(--fg-2)]">{c.detail}</td></tr>
                      ))}</tbody></table>
                    </div>
                    {d.entries.length > 0 && (
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)] mb-1">회계 처리 초안 (CNY)</div>
                        <table className="w-full text-[12px] mono"><tbody>{d.entries.map((e, n) => (
                          <tr key={n} className="border-b border-[var(--line-soft)]"><td className={`py-1 w-8 ${e.side === '借' ? 'text-[#8abbff]' : 'text-[#fbb360]'}`}>{e.side === '借' ? '차변' : e.side === '贷' ? '대변' : e.side}</td><td className="py-1">{e.account}</td><td className="py-1 text-right tabular-nums">{e.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td><td className="py-1 pl-3 text-[var(--muted)] font-sans text-[11px]">{e.memo}</td></tr>
                        ))}</tbody></table>
                      </div>
                    )}
                  </div>
                  <div className="p-4 space-y-3 text-[12px]">
                    {d.warnings.length > 0 && <div><div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)] mb-1">경고</div>
                      <ul className="space-y-1">{d.warnings.map((w, n) => <li key={n} className="flex gap-1.5"><Badge tone={LV[w.level] ?? 'gray'}>{w.due ?? w.level}</Badge><span className="text-[var(--fg-2)]">{w.text}</span></li>)}</ul></div>}
                    <div><div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)] mb-1">제안 (실행 전 승인 필요)</div>
                      <ul className="space-y-1">{d.proposals.map((p, n) => <li key={n} className="flex gap-1.5"><span className={p.requires_approval ? 'text-[#fbb360]' : 'text-[#72ca9b]'}>{p.requires_approval ? '◆' : '◇'}</span><span>{p.action} <span className="text-[var(--muted)]">→ {p.approver}</span></span></li>)}</ul></div>
                    <div><div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)] mb-1">근거로 쓴 지식 (승인됨)</div>
                      <div className="flex flex-wrap gap-1">{d.citations.map((c) => <Link key={c} href={`/wiki/${c.replace('wiki:', '')}`} className="rounded-[2px] border border-[#2b6b49] bg-[#1d3b2c]/60 px-1.5 text-[11px] text-[#72ca9b] hover:underline">{wiki.get(c)?.title ?? c}</Link>)}</div></div>
                    {d.not_used.length > 0 && <div><div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)] mb-1">쓰지 않은 지식 (승인 전·관련 낮음)</div>
                      <ul className="space-y-0.5 text-[11.5px] text-[var(--muted)]">{d.not_used.slice(0, 4).map((u) => <li key={u.wiki}><span className="text-[var(--fg-2)]">{wiki.get(u.wiki)?.title ?? u.wiki}</span> — {u.reason}</li>)}</ul></div>}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === 'knowledge' && (
        <Card pad={false}>
          <table className="w-full text-[12px]">
            <thead><tr>{['지식', '종류', '요약', '신뢰도', '출처', '상태', ''].map((h) => <th key={h} className="h-8 px-3 text-left text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--muted)] bg-[var(--panel-2)] border-b border-[var(--line)]">{h}</th>)}</tr></thead>
            <tbody>{kn.map((a) => {
              const w = wiki.get(a.targetId ?? ''); const d = a.draft as Record<string, unknown>;
              return (
                <tr key={a.id} className="border-b border-[var(--line-soft)] hover:bg-[var(--hover)]">
                  <td className="px-3 py-1.5 whitespace-nowrap"><Link className={link} href={`/wiki/${(a.targetId ?? '').replace('wiki:', '')}`}>{w?.title ?? a.targetId}</Link></td>
                  <td className="px-3"><Badge>{String(d.type)}</Badge></td>
                  <td className="px-3 text-[var(--fg-2)]">{String(d.summary ?? '')}</td>
                  <td className="px-3 tabular-nums">{Number(d.confidence ?? 0).toFixed(2)}</td>
                  <td className="px-3 tabular-nums">{String(d.sources)}</td>
                  <td className="px-3 whitespace-nowrap"><Badge tone={ST[a.status].t}>{ST[a.status].l}</Badge>{a.decidedBy && <div className="text-[10.5px] text-[var(--muted)]">{a.decidedBy}</div>}</td>
                  <td className="px-3 py-1.5"><Decide id={a.id} status={a.status} /></td>
                </tr>
              );
            })}</tbody>
          </table>
        </Card>
      )}
    </>
  );
}
