import Link from 'next/link';
import { getMerge } from '@/lib/data';
import { Badge, BarRow, Card, PageHeader, Stat, td, th, link, type Tone } from '@/components/ui';
import { docName } from '@/lib/ko';

export const dynamic = 'force-dynamic';

const METHOD: Record<string, { label: string; tone: Tone }> = {
  code: { label: '코드 키', tone: 'gray' }, 'code-prefix': { label: '코드(LOT 보정)', tone: 'gray' },
  llm: { label: 'LLM 판단', tone: 'violet' }, singleton: { label: '단독', tone: 'gray' },
};

export default async function Entities({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const m = getMerge();
  const { type } = await searchParams;
  if (!m) return <><PageHeader title="엔티티·병합" /><Card>2단계(엔티티 병합)가 아직 실행되지 않았습니다.</Card></>;
  const types = Object.entries(m.entities.by_type).sort((a, b) => b[1].after - a[1].after);
  const sel = type && m.entities.by_type[type] ? type : null;
  const rows = m.clusters.filter((c) => !sel || c.type === sel)
    .sort((a, b) => (a.status === b.status ? 0 : a.status === 'needs_review' ? -1 : 1) || b.forms.length - a.forms.length || a.id.localeCompare(b.id));
  const unresolved = m.unresolved.filter((u) => !sel || u.type === sel);
  const maxAfter = Math.max(...types.map(([, v]) => v.after));

  return (
    <div className="grid grid-cols-[240px_1fr] gap-4 items-start">
      <aside className="space-y-3 sticky top-[64px]">
        <Card title="엔티티 타입" right={`${m.entities.after}`}>
          <ul>
            <li><Link href="/entities" className={`block rounded-[2px] px-1 ${!sel ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--hover)]'}`}><BarRow label="전체" value={m.entities.after} max={m.entities.after} tone="gray" /></Link></li>
            {types.map(([t, v]) => (
              <li key={t}>
                <Link href={`/entities?type=${t}`} className={`block rounded-[2px] px-1 ${sel === t ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--hover)]'}`}>
                  <BarRow label={t} value={v.after} max={maxAfter} right={<><span className="text-[#5f6b7c]">{v.before}→</span>{v.after}</>} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="판단 방식">
          <ul className="text-[12px] space-y-1">
            {Object.entries(m.methods).map(([k, n]) => <li key={k} className="flex justify-between"><Badge tone={METHOD[k]?.tone}>{METHOD[k]?.label ?? k}</Badge><span className="tabular-nums text-[var(--muted)]">{n}</span></li>)}
          </ul>
          <p className="mt-2 text-[11px] leading-relaxed text-[var(--muted)]">번호·코드가 있으면 코드로 확정하고, 표기만 다른 거래처·품명·번호 없는 언급만 LLM이 판단합니다.</p>
        </Card>
      </aside>

      <div className="min-w-0 space-y-4">
        <PageHeader title="엔티티·병합" sub="문서별 후보를 실제 대상 단위로 묶은 결과 (2단계). 확신이 없는 병합은 질문으로 넘깁니다." />
        <div className="grid grid-cols-5 gap-2">
          <Stat label="후보" value={m.entities.before} tone="gray" />
          <Stat label="병합 후" value={m.entities.after} tone="blue" />
          <Stat label="검토 필요" value={m.status.needs_review ?? 0} sub="질문 대기" tone="amber" />
          <Stat label="관계" value={m.relations.after} sub={`후보 ${m.relations.before} · 무효 ${m.relations.dropped_invalid}`} tone="teal" />
          <Stat label="미해결 언급" value={m.unresolved.length} sub="엔티티로 만들지 않음" tone="red" />
        </div>

        <Card title={sel ? `${sel} — ${rows.length}` : `전체 엔티티 — ${rows.length}`} right="표기 변형이 많은 순" pad={false}>
          <table className="w-full table-fixed text-[12px]">
            <colgroup><col className="w-[150px]" /><col className="w-[220px]" /><col /><col className="w-[110px]" /><col className="w-[64px]" /><col className="w-[84px]" /><col className="w-[110px]" /></colgroup>
            <thead><tr><th className={th}>ID</th><th className={th}>대표 이름</th><th className={th}>관측된 표기</th><th className={th}>판단</th><th className={`${th} text-right`}>신뢰도</th><th className={th}>상태</th><th className={`${th} text-right`}>출처</th></tr></thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className="hover:bg-[var(--hover)]">
                  <td className={`${td} mono text-[var(--muted)] truncate`} title={c.id}>{c.id}</td>
                  <td className={`${td} font-medium`}>{c.name}</td>
                  <td className={td}>
                    <div className="flex flex-wrap gap-1">
                      {c.forms.slice(0, 4).map((f) => <span key={f} title={f} className="max-w-[240px] truncate rounded-[2px] bg-[#1a1e24] border border-[var(--line-soft)] px-1.5 text-[11px] text-[var(--fg-2)]">{f}</span>)}
                      {c.forms.length > 4 && <span className="text-[11px] text-[var(--muted)]">+{c.forms.length - 4}</span>}
                    </div>
                  </td>
                  <td className={td}><Badge tone={METHOD[c.method]?.tone}>{METHOD[c.method]?.label ?? c.method}</Badge></td>
                  <td className={`${td} text-right tabular-nums`}>{c.confidence.toFixed(2)}</td>
                  <td className={td}>{c.status === 'approved' ? <Badge tone="green">확정</Badge> : <Badge tone="amber">검토 필요</Badge>}</td>
                  <td className={`${td} text-right relative whitespace-nowrap`}>
                    <details className="inline-block text-left">
                      <summary className={`cursor-pointer list-none ${link} tabular-nums`}>{new Set(c.members.map((x) => x.doc)).size}문서 · {c.members.length}건</summary>
                      <ul className="absolute right-3 z-10 mt-1 w-96 max-h-72 overflow-auto rounded-[3px] border border-[var(--line)] bg-[var(--panel-2)] p-2 shadow-xl">
                        {c.members.map((x) => <li key={x.doc + x.ref} className="py-0.5 truncate"><Link className={link} href={`/documents/${x.doc}`}>{docName(x.doc)}</Link> <span className="text-[var(--muted)]">· {x.name}</span></li>)}
                      </ul>
                    </details>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        {unresolved.length > 0 && (
          <Card title="미해결 언급 — 엔티티로 만들지 않은 것" right={unresolved.length} pad={false}>
            <table className="w-full text-[12px]">
              <thead><tr><th className={th}>타입</th><th className={th}>표기</th><th className={th}>사유</th><th className={th}>문서</th></tr></thead>
              <tbody>
                {unresolved.map((u) => (
                  <tr key={u.doc + u.ref}>
                    <td className={td}><Badge>{u.type}</Badge></td>
                    <td className={`${td} whitespace-nowrap`}>{u.name}</td>
                    <td className={`${td} text-[var(--fg-2)]`}>{u.reason}</td>
                    <td className={`${td} whitespace-nowrap`}><Link className={link} href={`/documents/${u.doc}`}>{docName(u.doc)}</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>
    </div>
  );
}
