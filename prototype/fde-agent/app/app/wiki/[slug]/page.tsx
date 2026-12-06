import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getEntities, getWikiPages } from '@/lib/data';
import { Badge, Card, link } from '@/components/ui';
import { docName } from '@/lib/ko';
import { ROLE_LABEL, SEV_LABEL, SEV_TONE, STATUS, TYPE_LABEL, WikiTree, renderWiki } from '@/components/wiki';

export const dynamic = 'force-dynamic';

export default async function WikiPageView({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pages = getWikiPages();
  const p = pages.find((x) => x.slug === slug);
  if (!p) notFound();
  const ents = new Map(getEntities().map((e) => [e.id, e]));
  const html = renderWiki(p.body, pages);
  const backlinks = pages.filter((x) => x.id !== p.id && x.body.includes(`[[wiki:${slug}`));
  const fm = p.fm;
  const st = STATUS[p.status] ?? { label: p.status, tone: 'gray' as const };

  return (
    <div className="grid grid-cols-[240px_1fr_300px] gap-4 items-start">
      <aside className="sticky top-[64px] max-h-[calc(100vh-84px)] overflow-y-auto"><WikiTree pages={pages} current={slug} /></aside>

      <article className="min-w-0 rounded-[3px] border border-[var(--line)] bg-[var(--panel)]">
        <header className="border-b border-[var(--line)] px-6 pt-5 pb-4">
          <div className="flex items-center gap-1.5 mb-2 text-[11px] text-[var(--muted)]">
            <Link href="/wiki" className={link}>지식 베이스</Link><span>/</span><span>{TYPE_LABEL[p.type]}</span>
          </div>
          <h1 className="text-[20px] font-semibold tracking-tight">{p.title}</h1>
          {fm.summary && <p className="mt-1.5 text-[13px] text-[var(--fg-2)]">{fm.summary}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <Badge tone={st.tone}>{st.label}</Badge>
            {fm.severity && <Badge tone={SEV_TONE[fm.severity]}>{SEV_LABEL[fm.severity]} · {fm.severity}</Badge>}
            <Badge tone="violet">{ROLE_LABEL[fm.owner_role] ?? fm.owner_role}</Badge>
            <span className="text-[11px] text-[var(--muted)] ml-1">신뢰도 {fm.confidence?.toFixed(2)} · 출처 {fm.sources.length}건 · v{p.version}</span>
          </div>
        </header>
        {p.status !== 'approved' && (
          <div className="mx-6 mt-4 rounded-[2px] border border-[#7a5124] bg-[#46301a]/50 px-3 py-2 text-[12px] text-[#fbd7a8]">
            승인 전 페이지입니다. 이 페이지의 규칙은 AI 직원이 업무에 사용하지 않습니다.
          </div>
        )}
        <div className="wiki-body px-6 py-4" dangerouslySetInnerHTML={{ __html: html }} />
        {fm.citations?.length > 0 && (
          <section className="border-t border-[var(--line)] px-6 py-4">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)] mb-2">출처</h2>
            <ol className="space-y-1.5 text-[12px]">
              {fm.citations.map((c) => (
                <li key={c.n} id={`fn-${c.n}`} className="flex gap-2 scroll-mt-20 target:bg-[var(--accent-soft)] rounded-[2px]">
                  <span className="mono w-6 shrink-0 text-right text-[var(--muted)]">{c.n}</span>
                  <div className="min-w-0">
                    <Link className={link} href={`/documents/${c.doc}`}>{docName(c.doc)}</Link>
                    {c.quote && <span className="text-[var(--fg-2)]"> — “{c.quote}”</span>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
      </article>

      <aside className="sticky top-[64px] space-y-3">
        <Card title="frontmatter" right="시스템이 읽는 값">
          <dl className="grid grid-cols-[78px_1fr] gap-y-1.5 text-[12px]">
            <dt className="text-[var(--muted)]">id</dt><dd className="mono break-all">{fm.id}</dd>
            <dt className="text-[var(--muted)]">type</dt><dd>{fm.type}</dd>
            <dt className="text-[var(--muted)]">status</dt><dd><Badge tone={st.tone}>{fm.status}</Badge></dd>
            <dt className="text-[var(--muted)]">owner_role</dt><dd>{fm.owner_role}</dd>
            <dt className="text-[var(--muted)]">confidence</dt><dd className="tabular-nums">{fm.confidence}</dd>
            <dt className="text-[var(--muted)]">updated_at</dt><dd className="mono">{fm.updated_at.slice(0, 16).replace('T', ' ')}</dd>
          </dl>
          {fm.statement && <p className="mt-3 border-t border-[var(--line-soft)] pt-2 text-[12px] text-[var(--fg-2)]"><span className="text-[var(--muted)]">statement · </span>{fm.statement}</p>}
        </Card>
        <Card title="연결된 엔티티" right={fm.entities.length}>
          <ul className="flex flex-wrap gap-1">
            {fm.entities.map((id) => {
              const e = ents.get(id);
              const rule = id.startsWith('rule:') ? pages.find((x) => x.slug === `rule-${id.slice(5)}`) : null;
              const inner = <span className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--line)] bg-[#1a1e24] px-1.5 py-[1px] text-[11px]"><span className="text-[var(--muted)]">{e?.type ?? id.split(':')[0]}</span>{e?.name ?? id}</span>;
              return <li key={id}>{rule ? <Link href={`/wiki/${rule.slug}`}>{inner}</Link> : e ? <Link href={`/entities?type=${e.type}`}>{inner}</Link> : inner}</li>;
            })}
            {!fm.entities.length && <li className="text-[12px] text-[var(--muted)]">전사 규칙</li>}
          </ul>
        </Card>
        {backlinks.length > 0 && (
          <Card title="이 페이지를 참조하는 곳" right={backlinks.length}>
            <ul className="space-y-1 text-[12px]">{backlinks.map((b) => <li key={b.id}><Link className={link} href={`/wiki/${b.slug}`}>{b.title}</Link> <span className="text-[var(--muted)]">· {TYPE_LABEL[b.type]}</span></li>)}</ul>
          </Card>
        )}
        <Card title="출처 문서" right={fm.sources.length}>
          <ul className="space-y-1 text-[12px]">{fm.sources.map((s) => <li key={s} className="truncate"><Link className={link} href={`/documents/${s.slice(4)}`}>{docName(s.slice(4))}</Link></li>)}</ul>
        </Card>
      </aside>
    </div>
  );
}
