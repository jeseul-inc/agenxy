import Link from 'next/link';
import { marked } from 'marked';
import type { WikiPage } from '@/lib/data';
import { Card, Dot, type Tone } from '@/components/ui';

export const TYPE_LABEL: Record<string, string> = { Supplier: '공급사', Customer: '바이어', Rule: '업무 규칙', Glossary: '용어집', SOP: '절차(SOP)' };
export const SEV_TONE: Record<string, Tone> = { block: 'red', warn: 'amber', info: 'gray' };
export const SEV_LABEL: Record<string, string> = { block: '차단', warn: '확인', info: '참고' };
export const ROLE_LABEL: Record<string, string> = { finance: '재무 AI', sourcing: '소싱·물류 AI' };
export const STATUS: Record<string, { label: string; tone: Tone }> = {
  needs_review: { label: '검토 필요', tone: 'amber' }, approved: { label: '승인됨', tone: 'green' }, draft: { label: '초안', tone: 'gray' },
};
const ORDER = ['Supplier', 'Customer', 'Rule', 'Glossary', 'SOP'];
const SEV_ORDER = ['block', 'warn', 'info'];

export function WikiTree({ pages, current }: { pages: WikiPage[]; current?: string }) {
  const groups = ORDER.map((t) => [t, pages.filter((p) => p.type === t)] as const).filter(([, ps]) => ps.length);
  return (
    <Card title="지식 베이스" right={`${pages.length}쪽`} pad={false}>
      <Link href="/wiki" className={`flex items-center h-8 px-3 text-[12px] border-b border-[var(--line-soft)] ${!current ? 'bg-[var(--accent-soft)] text-white' : 'text-[var(--fg-2)] hover:bg-[var(--hover)]'}`}>전체 개요</Link>
      {groups.map(([t, ps]) => (
        <div key={t} className="pb-1">
          <div className="px-3 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7583] flex justify-between"><span>{TYPE_LABEL[t] ?? t}</span><span>{ps.length}</span></div>
          {[...ps].sort((a, b) => SEV_ORDER.indexOf(a.fm.severity ?? 'info') - SEV_ORDER.indexOf(b.fm.severity ?? 'info') || a.title.localeCompare(b.title)).map((p) => (
            <Link key={p.id} href={`/wiki/${p.slug}`} title={p.title}
              className={`relative flex items-center gap-2 px-3 py-[5px] text-[12px] ${current === p.slug ? 'bg-[var(--accent-soft)] text-white' : 'text-[var(--fg-2)] hover:bg-[var(--hover)]'}`}>
              {current === p.slug && <span className="absolute left-0 inset-y-1 w-[2px] bg-[var(--accent)]" />}
              {p.type === 'Rule' ? <Dot tone={SEV_TONE[p.fm.severity ?? 'info']} /> : <span className="size-2 rounded-[1px] border border-[#5f6b7c]" />}
              <span className="truncate">{p.title}</span>
            </Link>
          ))}
        </div>
      ))}
    </Card>
  );
}

// 본문 렌더링: [[wiki:id]] → 내부 링크, [^n] → 출처 각주 링크. 나머지는 마크다운.
export function renderWiki(body: string, pages: WikiPage[]) {
  const title = new Map(pages.map((p) => [p.slug, p.title]));
  const md = body
    .replace(/^#\s.*\n/, '')
    .replace(/\[\[wiki:([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (_, id: string, label?: string) => `[${label ?? title.get(id) ?? id}](/wiki/${id})`)
    .replace(/\[\^(\d+)\]/g, (_, n: string) => `<sup class="fn"><a href="#fn-${n}">${n}</a></sup>`);
  return marked.parse(md, { async: false, gfm: true }) as string;
}
