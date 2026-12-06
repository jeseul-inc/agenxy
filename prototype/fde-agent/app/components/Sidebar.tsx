'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// 16px 단색 아이콘 (stroke)
const I: Record<string, string> = {
  home: 'M3 7.5 8 3l5 4.5V13H9.5v-3h-3v3H3z',
  docs: 'M4 2h5l3 3v9H4zM9 2v3h3M6 8h4M6 10.5h4',
  access: 'M8 2 3 4v4c0 3 2.2 5 5 6 2.8-1 5-3 5-6V4zM6 8l1.5 1.5L10.5 6.5',
  graph: 'M4 4h.01M12 4h.01M8 12h.01M4 4l4 8 4-8M4 4h8',
  issue: 'M8 2 14 13H2zM8 6.5v3M8 11.2v.01',
  wiki: 'M3 3h4.5c.8 0 .5.5.5 1v10c0-.6-.5-1-1-1H3zM13 3H8.5c-.8 0-.5.5-.5 1v10c0-.6.5-1 1-1H13z',
  agent: 'M5 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0M2.5 14c.8-2.4 3-3.5 5.5-3.5s4.7 1.1 5.5 3.5',
  queue: 'M3 4h10M3 8h10M3 12h6',
  play: 'M5 3.5v9l7-4.5z',
  net: 'M8 3.5h.01M3.5 12h.01M12.5 12h.01M8 3.5 3.5 12h9z',
  ask: 'M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2zM6.5 6a1.5 1.5 0 1 1 2 1.4c-.4.2-.5.4-.5.9M8 9.2v.01',
  flow: 'M2 5h4v3H2zM10 8h4v3h-4zM6 6.5h2v3h2',
};
function Icon({ d }: { d: string }) {
  return <svg viewBox="0 0 16 16" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
}

const groups: { label: string; items: { href: string; label: string; icon: string; ready: boolean; badge?: string }[] }[] = [
  { label: '개요', items: [
    { href: '/', label: '구축 현황', icon: 'home', ready: true },
    { href: '/run', label: 'FDE 진행 재생', icon: 'play', ready: true },
  ] },
  { label: 'FDE 흡수', items: [
    { href: '/access', label: '접근 현황', icon: 'access', ready: true },
    { href: '/documents', label: '문서·추출', icon: 'docs', ready: true },
    { href: '/entities', label: '엔티티·병합', icon: 'graph', ready: true },
    { href: '/graph', label: '온톨로지 그래프', icon: 'net', ready: true },
    { href: '/issues', label: '이슈·교차 검증', icon: 'issue', ready: true },
    { href: '/questions', label: '사람에게 질문', icon: 'ask', ready: true },
  ] },
  { label: '지식 베이스', items: [
    { href: '/wiki', label: '조직 지식 베이스', icon: 'wiki', ready: true },
    { href: '/process', label: '업무 프로세스 맵', icon: 'flow', ready: true },
  ] },
  { label: 'AI 직원', items: [
    { href: '/agents', label: 'AI 직원 제안', icon: 'agent', ready: true },
    { href: '/approvals', label: '승인 큐', icon: 'queue', ready: true },
  ] },
];

export default function Sidebar() {
  const path = usePathname();
  const active = (href: string) => (href === '/' ? path === '/' : path.startsWith(href));
  return (
    <aside className="w-[212px] shrink-0 border-r border-[var(--line)] bg-[var(--chrome)] flex flex-col sticky top-11 h-[calc(100vh-44px)] overflow-y-auto">
      <nav className="py-2">
        {groups.map((g) => (
          <div key={g.label} className="mb-1">
            <div className="px-4 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7583]">{g.label}</div>
            {g.items.map((i) =>
              i.ready ? (
                <Link key={i.label} href={i.href}
                  className={`relative mx-2 flex items-center gap-2.5 rounded-[3px] px-2 h-8 text-[13px] ${active(i.href) ? 'bg-[var(--accent-soft)] text-white' : 'text-[var(--fg-2)] hover:bg-[var(--hover)]'}`}>
                  {active(i.href) && <span className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded bg-[var(--accent)]" />}
                  <span className={active(i.href) ? 'text-[#8abbff]' : 'text-[var(--muted)]'}><Icon d={I[i.icon]} /></span>{i.label}
                </Link>
              ) : (
                <span key={i.label} className="mx-2 flex items-center gap-2.5 rounded-[3px] px-2 h-8 text-[13px] text-[#5f6b7c] cursor-default">
                  <Icon d={I[i.icon]} />{i.label}<span className="ml-auto text-[10px] border border-[var(--line)] rounded-[2px] px-1">준비중</span>
                </span>
              ),
            )}
          </div>
        ))}
      </nav>
    </aside>
  );
}
