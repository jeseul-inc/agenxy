'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { TENANTS, type Tenant } from '@/lib/tenants';
import { setTenantAction } from '@/app/actions';

export default function TenantSwitcher({ current }: { current: Tenant }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  const pick = async (id: string) => {
    await setTenantAction(id);
    setOpen(false);
    router.push('/');
    router.refresh();
  };
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((v) => !v)}
        className={`h-6 inline-flex items-center gap-1.5 rounded-[3px] border px-2 text-[12px] text-[var(--fg-2)] ${open ? 'border-[var(--accent)] bg-[var(--hover)]' : 'border-[var(--line)] bg-[var(--panel)] hover:bg-[var(--hover)]'}`}>
        <span className={`size-1.5 rounded-full ${current.stage === 'live' ? 'bg-[var(--green)]' : 'bg-[var(--amber)]'}`} />
        {current.name}
        <svg viewBox="0 0 16 16" className="size-3 text-[var(--muted)]" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m4 6 4 4 4-4" /></svg>
      </button>
      {open && (
        <div className="absolute left-0 top-8 z-30 w-[340px] rounded-[3px] border border-[var(--line)] bg-[var(--panel-2)] shadow-[0_8px_24px_rgba(0,0,0,.5)]">
          <div className="px-3 pt-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7583]">고객사 전환</div>
          <ul className="pb-1">
            {TENANTS.map((t) => (
              <li key={t.id}>
                <button onClick={() => pick(t.id)}
                  className={`w-full text-left flex items-start gap-2.5 px-3 py-2 hover:bg-[var(--hover)] ${t.id === current.id ? 'bg-[var(--accent-soft)]' : ''}`}>
                  <span className={`mt-1.5 size-1.5 shrink-0 rounded-full ${t.stage === 'live' ? 'bg-[var(--green)]' : 'bg-[var(--amber)]'}`} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-[12.5px] text-[var(--fg)]">{t.name}{t.id === current.id && <span className="text-[10px] text-[#8abbff]">현재</span>}</span>
                    <span className="block text-[11px] text-[var(--muted)] truncate">{t.nameLocal} · {t.industry}</span>
                  </span>
                  <span className={`mt-0.5 shrink-0 rounded-[2px] border px-1.5 text-[10px] ${t.stage === 'live' ? 'border-[#2b6b49] bg-[#1d3b2c] text-[#72ca9b]' : 'border-[#7a5124] bg-[#46301a] text-[#fbb360]'}`}>
                    {t.stage === 'live' ? `구축 중 · 문서 ${t.docs}` : '온보딩 전'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="border-t border-[var(--line)] px-3 py-2 text-[12px] text-[#5f6b7c] flex items-center justify-between">
            <span>+ 새 고객사 온보딩</span><span className="text-[10px] border border-[var(--line)] rounded-[2px] px-1">준비중</span>
          </div>
        </div>
      )}
    </div>
  );
}
