import Link from 'next/link';
import { getDocuments, KIND_LABEL, TIER_LABEL } from '@/lib/data';
import { Badge, BarRow, Card, PageHeader, td, th, link, tierTone } from '@/components/ui';
import { docName } from '@/lib/ko';

export const dynamic = 'force-dynamic';

export default async function Documents({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const all = getDocuments();
  const { kind } = await searchParams;
  const docs = kind ? all.filter((d) => d.kind === kind) : all;
  const kinds = Object.entries(Object.groupBy(all, (d) => d.kind));
  const tiers = Object.entries(Object.groupBy(all, (d) => d.sourceTier ?? 'none'));
  const maxK = Math.max(...kinds.map(([, x]) => x!.length));
  const sum = (f: (d: (typeof docs)[number]) => number) => docs.reduce((s, d) => s + f(d), 0);

  return (
    <div className="grid grid-cols-[240px_1fr] gap-4 items-start">
      <aside className="space-y-3 sticky top-[64px]">
        <Card title="문서 종류" right={all.length}>
          <ul>
            <li><Link href="/documents" className={`block rounded-[2px] px-1 ${!kind ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--hover)]'}`}><BarRow label="전체" value={all.length} max={all.length} tone="gray" /></Link></li>
            {kinds.map(([k, ds]) => (
              <li key={k}><Link href={`/documents?kind=${k}`} className={`block rounded-[2px] px-1 ${kind === k ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--hover)]'}`}><BarRow label={KIND_LABEL[k] ?? k} value={ds!.length} max={maxK} /></Link></li>
            ))}
          </ul>
        </Card>
        <Card title="수집 경로 (연동 사다리)">
          <ul>{tiers.map(([t, ds]) => <li key={t}><BarRow label={<Badge tone={tierTone(t)}>{TIER_LABEL[t] ?? '미지정'}</Badge>} value={ds!.length} max={all.length} tone={tierTone(t)} /></li>)}</ul>
        </Card>
      </aside>

      <div className="min-w-0">
        <PageHeader title="문서·추출" sub="원본 문서와 문서별 추출 결과. 행을 누르면 원본과 추출 내용을 나란히 확인합니다." />
        <Card title={`${kind ? KIND_LABEL[kind] ?? kind : '전체 문서'} — ${docs.length}`} right={`엔티티 ${sum((d) => d.extraction?.result.entities.length ?? 0)} · 규칙 ${sum((d) => d.extraction?.result.rules.length ?? 0)}`} pad={false}>
          <table className="w-full text-[12px]">
            <thead>
              <tr><th className={th}>종류</th><th className={th}>파일</th><th className={th}>수집 경로</th><th className={th}>실행 모델</th><th className={`${th} text-right`}>엔티티</th><th className={`${th} text-right`}>관계</th><th className={`${th} text-right`}>규칙</th><th className={`${th} text-right`}>관찰</th></tr>
            </thead>
            <tbody>
              {docs.map((d) => {
                const r = d.extraction?.result;
                return (
                  <tr key={d.id} className="hover:bg-[var(--hover)]">
                    <td className={`${td} whitespace-nowrap text-[var(--fg-2)]`}>{KIND_LABEL[d.kind] ?? d.kind}</td>
                    <td className={td}><Link className={link} href={`/documents/${d.path}`}>{docName(d.path)}</Link></td>
                    <td className={td}><Badge tone={tierTone(d.sourceTier)}>{TIER_LABEL[d.sourceTier ?? ''] ?? '–'}</Badge></td>
                    <td className={`${td} mono text-[var(--muted)]`}>{d.extraction?.model.replace('claude-', '') ?? '–'}</td>
                    <td className={`${td} text-right tabular-nums`}>{r?.entities.length ?? '–'}</td>
                    <td className={`${td} text-right tabular-nums`}>{r?.relations.length ?? '–'}</td>
                    <td className={`${td} text-right tabular-nums ${r?.rules.length ? 'text-[#fbb360]' : ''}`}>{r?.rules.length ?? '–'}</td>
                    <td className={`${td} text-right tabular-nums`}>{r?.observations.length ?? '–'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}
