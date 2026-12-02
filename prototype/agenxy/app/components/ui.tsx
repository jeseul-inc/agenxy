import type { ReactNode } from 'react';

export type Tone = 'gray' | 'green' | 'blue' | 'amber' | 'violet' | 'red' | 'teal';

export function PageHeader({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <header className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h1 className="text-[18px] font-semibold tracking-tight">{title}</h1>
        {sub && <p className="text-[12px] text-[var(--muted)] mt-0.5">{sub}</p>}
      </div>
      {right}
    </header>
  );
}

export function Card({ title, right, children, className = '', pad = true }: { title?: ReactNode; right?: ReactNode; children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={`rounded-[3px] border border-[var(--line)] bg-[var(--panel)] shadow-[0_1px_2px_rgba(0,0,0,.35)] ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--panel-2)] px-3 h-9">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--fg-2)]">{title}</h2>
          {right && <div className="text-[11px] text-[var(--muted)]">{right}</div>}
        </div>
      )}
      <div className={pad ? 'p-3' : ''}>{children}</div>
    </section>
  );
}

export function Stat({ label, value, sub, tone }: { label: string; value: ReactNode; sub?: ReactNode; tone?: Tone }) {
  const bar = tone ? TONE_BAR[tone] : 'bg-[var(--line)]';
  return (
    <div className="relative rounded-[3px] border border-[var(--line)] bg-[var(--panel)] px-3 py-2.5 overflow-hidden">
      <span className={`absolute left-0 top-0 h-full w-[3px] ${bar}`} />
      <div className="text-[11px] uppercase tracking-[0.05em] text-[var(--muted)]">{label}</div>
      <div className="text-[22px] font-semibold mt-0.5 tabular-nums leading-tight">{value}</div>
      {sub && <div className="text-[11px] text-[var(--muted)] mt-0.5">{sub}</div>}
    </div>
  );
}

const TONE: Record<Tone, string> = {
  gray: 'bg-[#383e47] text-[#c5cbd3] border-[#4a525d]',
  green: 'bg-[#1d3b2c] text-[#72ca9b] border-[#2b6b49]',
  blue: 'bg-[#1c3456] text-[#8abbff] border-[#2d5b9a]',
  amber: 'bg-[#46301a] text-[#fbb360] border-[#7a5124]',
  violet: 'bg-[#33294f] text-[#bdadff] border-[#5a4a91]',
  red: 'bg-[#4a2225] text-[#fa999c] border-[#8a3a3e]',
  teal: 'bg-[#123c3a] text-[#7ae1d8] border-[#1f6d67]',
};
export const TONE_BAR: Record<Tone, string> = {
  gray: 'bg-[#5f6b7c]', green: 'bg-[var(--green)]', blue: 'bg-[var(--accent)]', amber: 'bg-[var(--amber)]', violet: 'bg-[var(--violet)]', red: 'bg-[var(--red)]', teal: 'bg-[var(--teal)]',
};
export function Badge({ children, tone = 'gray' }: { children: ReactNode; tone?: Tone }) {
  return <span className={`inline-flex items-center gap-1 rounded-[2px] border px-1.5 py-[1px] text-[11px] font-medium leading-4 whitespace-nowrap ${TONE[tone]}`}>{children}</span>;
}
export function Dot({ tone = 'gray' }: { tone?: Tone }) {
  return <span className={`inline-block size-2 rounded-full ${TONE_BAR[tone]}`} />;
}
// 패싯 필터 스타일의 가로 막대 (레퍼런스: Apollo 좌측 패널)
export function BarRow({ label, value, max, tone = 'blue', right }: { label: ReactNode; value: number; max: number; tone?: Tone; right?: ReactNode }) {
  return (
    <div className="flex items-center gap-2 py-[3px] text-[12px]">
      <span className="min-w-0 flex-1 truncate text-[var(--fg-2)]">{label}</span>
      <div className="w-16 shrink-0 h-1.5 rounded-sm bg-[#1a1e24] overflow-hidden"><div className={`h-full ${TONE_BAR[tone]}`} style={{ width: `${Math.max(2, (value / Math.max(1, max)) * 100)}%` }} /></div>
      <span className="w-14 text-right tabular-nums text-[var(--muted)]">{right ?? value}</span>
    </div>
  );
}
export const th = 'h-8 px-3 text-left text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--muted)] bg-[var(--panel-2)] border-b border-[var(--line)] whitespace-nowrap';
export const td = 'px-3 py-1.5 border-b border-[var(--line-soft)] align-top';
export const link = 'text-[#8abbff] hover:underline';
export const tierTone = (t?: string | null): Tone => (t === 'mcp' ? 'blue' : t === 'browser' ? 'violet' : t === 'computer' ? 'amber' : 'gray');
