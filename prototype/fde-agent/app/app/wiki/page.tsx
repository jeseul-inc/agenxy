import Link from 'next/link';
import { getWikiPages } from '@/lib/data';
import { Badge, Card, PageHeader, Stat, td, th, link } from '@/components/ui';
import { ROLE_LABEL, SEV_LABEL, SEV_TONE, STATUS, TYPE_LABEL, WikiTree } from '@/components/wiki';

export const dynamic = 'force-dynamic';

export default function WikiIndex() {
  const pages = getWikiPages();
  if (!pages.length) return <><PageHeader title="조직 지식 베이스" /><Card>위키가 아직 생성되지 않았습니다 (pipeline/wiki.ts).</Card></>;
  const rules = pages.filter((p) => p.type === 'Rule');
  const approved = pages.filter((p) => p.status === 'approved').length;
  const sources = new Set(pages.flatMap((p) => p.fm.sources)).size;
  const cites = pages.reduce((s, p) => s + (p.fm.citations?.length ?? 0), 0);
  const order = ['Rule', 'Supplier', 'Customer', 'Glossary'];
  const sorted = [...pages].sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type) || ['block', 'warn', 'info'].indexOf(a.fm.severity ?? 'info') - ['block', 'warn', 'info'].indexOf(b.fm.severity ?? 'info'));

  return (
    <div className="grid grid-cols-[240px_1fr] gap-4 items-start">
      <aside className="sticky top-[64px] max-h-[calc(100vh-84px)] overflow-y-auto"><WikiTree pages={pages} /></aside>
      <div className="min-w-0 space-y-4">
        <PageHeader title="조직 지식 베이스" sub="FDE agent가 문서·대화·메모에서 정리한 거래처 지식과 업무 규칙. 모든 문장은 원문 출처로 연결됩니다." />
        <div className="rounded-[3px] border border-[#7a5124] bg-[#46301a]/60 px-3 py-2 text-[12px] text-[#fbd7a8] flex items-center gap-2">
          <Badge tone="amber">정책</Badge>
          <span>status가 <b>approved</b>가 아닌 페이지의 규칙은 AI 직원 업무에 사용하지 않습니다. 현재 승인 {approved}/{pages.length}쪽 — 대표·담당자 검토 후 승인 큐에서 확정합니다.</span>
        </div>
        <div className="grid grid-cols-5 gap-2">
          <Stat label="위키 페이지" value={pages.length} sub={Object.entries(Object.groupBy(pages, (p) => p.type)).map(([t, ps]) => `${TYPE_LABEL[t]} ${ps!.length}`).join(' · ')} tone="blue" />
          <Stat label="업무 규칙" value={rules.length} sub={`차단 ${rules.filter((r) => r.fm.severity === 'block').length} · 확인 ${rules.filter((r) => r.fm.severity === 'warn').length}`} tone="red" />
          <Stat label="검토 필요" value={pages.length - approved} sub="승인 전 · AI 사용 금지" tone="amber" />
          <Stat label="출처 문서" value={sources} sub={`각주 ${cites}개`} tone="teal" />
          <Stat label="역할별 규칙" value={`${rules.filter((r) => r.ownerRole === 'finance').length} / ${rules.filter((r) => r.ownerRole === 'sourcing').length}`} sub="재무 AI / 소싱·물류 AI" tone="violet" />
        </div>

        <Card title="전체 페이지" right="규칙 → 거래처 → 용어집" pad={false}>
          <table className="w-full text-[12px]">
            <thead><tr><th className={th}>제목</th><th className={th}>종류</th><th className={th}>요약</th><th className={th}>담당 역할</th><th className={`${th} text-right`}>신뢰도</th><th className={`${th} text-right`}>출처</th><th className={th}>상태</th></tr></thead>
            <tbody>
              {sorted.map((p) => (
                <tr key={p.id} className="hover:bg-[var(--hover)]">
                  <td className={`${td} whitespace-nowrap`}><Link className={link} href={`/wiki/${p.slug}`}>{p.title}</Link></td>
                  <td className={`${td} whitespace-nowrap`}>{p.type === 'Rule' ? <Badge tone={SEV_TONE[p.fm.severity ?? 'info']}>규칙 · {SEV_LABEL[p.fm.severity ?? 'info']}</Badge> : <Badge>{TYPE_LABEL[p.type]}</Badge>}</td>
                  <td className={`${td} text-[var(--fg-2)]`}>{p.fm.summary}</td>
                  <td className={`${td} whitespace-nowrap text-[var(--muted)]`}>{ROLE_LABEL[p.ownerRole ?? '']}</td>
                  <td className={`${td} text-right tabular-nums`}>{p.confidence?.toFixed(2)}</td>
                  <td className={`${td} text-right tabular-nums`}>{p.fm.sources.length}</td>
                  <td className={td}><Badge tone={STATUS[p.status]?.tone}>{STATUS[p.status]?.label ?? p.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}
