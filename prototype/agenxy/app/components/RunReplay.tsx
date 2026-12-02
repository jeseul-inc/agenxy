'use client';
import { useEffect, useRef, useState } from 'react';

export type REvent = { stage: number; kind: string; title: string; detail?: string; tone?: 'red' | 'amber' | 'green' | 'blue' | 'violet' | 'gray'; delta?: Partial<Record<Counter, number>> };
type Counter = 'docs' | 'entities' | 'rules' | 'merged' | 'issues' | 'questions' | 'wiki' | 'tasks' | 'drafts';
const LABEL: Record<Counter, string> = { docs: '읽은 문서', entities: '엔티티 후보', rules: '규칙 후보', merged: '병합 엔티티', issues: '이슈', questions: '사람에게 질문', wiki: '위키', tasks: 'Task', drafts: 'AI 초안' };
const STAGE = ['', '문서별 추출', '엔티티 병합', '교차 검증', '위키·Task', '재무 AI 데모'];
const TONE: Record<string, string> = { red: '#e76a6e', amber: '#ec9a3c', green: '#32a467', blue: '#4c90f0', violet: '#9881f3', gray: '#5f6b7c' };

export default function RunReplay({ events }: { events: REvent[] }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const feed = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!playing || i >= events.length) return;
    const t = setTimeout(() => { setI(i + 1); if (i + 1 >= events.length) setPlaying(false); }, (events[i]?.stage === 1 ? 140 : 380) / speed);
    return () => clearTimeout(t);
  }, [playing, i, speed, events]);
  useEffect(() => { feed.current?.scrollTo({ top: feed.current.scrollHeight, behavior: 'smooth' }); }, [i]);
  const shown = events.slice(0, i);
  const counters = shown.reduce<Record<string, number>>((m, e) => { for (const [k, v] of Object.entries(e.delta ?? {})) m[k] = (m[k] ?? 0) + (v ?? 0); return m; }, {});
  const stage = shown.at(-1)?.stage ?? 0;

  return (
    <div className="grid grid-cols-[260px_1fr] gap-4">
      <aside className="space-y-3">
        <div className="rounded-[3px] border border-[var(--line)] bg-[var(--panel)] p-3">
          <div className="flex gap-1.5">
            <button onClick={() => { if (i >= events.length) setI(0); setPlaying((p) => !p); }} className="h-8 flex-1 rounded-[3px] bg-[var(--accent)] text-[12.5px] font-medium text-white hover:brightness-110">{playing ? '일시정지' : i >= events.length ? '다시 재생' : i ? '계속' : '재생'}</button>
            <button onClick={() => { setPlaying(false); setI(events.length); }} className="h-8 rounded-[3px] border border-[var(--line)] px-2.5 text-[12px] text-[var(--fg-2)]">끝으로</button>
            <button onClick={() => { setPlaying(false); setI(0); }} className="h-8 rounded-[3px] border border-[var(--line)] px-2.5 text-[12px] text-[var(--fg-2)]">처음</button>
          </div>
          <div className="mt-2 flex items-center gap-1 text-[11px] text-[var(--muted)]">속도 {[1, 2, 4].map((s) => <button key={s} onClick={() => setSpeed(s)} className={`rounded-[2px] px-1.5 ${speed === s ? 'bg-[var(--accent-soft)] text-white' : ''}`}>{s}×</button>)}
            <span className="ml-auto tabular-nums">{i}/{events.length}</span></div>
          <div className="mt-2 h-1 rounded bg-[#1a1e24] overflow-hidden"><div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${(i / events.length) * 100}%` }} /></div>
        </div>
        <div className="rounded-[3px] border border-[var(--line)] bg-[var(--panel)]">
          {STAGE.slice(1).map((s, n) => (
            <div key={s} className={`flex items-center gap-2 px-3 h-8 border-b border-[var(--line-soft)] last:border-0 text-[12px] ${stage === n + 1 ? 'bg-[var(--accent-soft)] text-white' : stage > n + 1 ? 'text-[var(--fg-2)]' : 'text-[#5f6b7c]'}`}>
              <span className={`grid place-items-center size-4 rounded-full text-[9px] ${stage > n + 1 ? 'bg-[#1d3b2c] text-[#72ca9b]' : 'border border-[var(--line)]'}`}>{stage > n + 1 ? '✓' : n + 1}</span>{s}
              {stage === n + 1 && playing && <span className="ml-auto size-1.5 rounded-full bg-[var(--accent)] animate-pulse" />}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {(Object.keys(LABEL) as Counter[]).map((k) => (
            <div key={k} className="rounded-[3px] border border-[var(--line)] bg-[var(--panel)] px-2.5 py-1.5">
              <div className="text-[10px] text-[var(--muted)]">{LABEL[k]}</div><div className="text-[17px] font-semibold tabular-nums">{counters[k] ?? 0}</div>
            </div>
          ))}
        </div>
      </aside>
      <div ref={feed} className="h-[calc(100vh-150px)] overflow-y-auto rounded-[3px] border border-[var(--line)] bg-[#161a1f] p-3 mono text-[12px]">
        {!shown.length && <div className="text-[var(--muted)] font-sans text-[12.5px] p-2">재생을 누르면 FDE agent가 문서를 읽고 → 엔티티를 병합하고 → 교차 검증하고 → 위키·Task를 만들고 → 재무 AI가 새 사건을 처리하는 과정을 실제 실행 기록으로 다시 보여 줍니다.</div>}
        {shown.map((e, n) => (
          <div key={n} className="flex gap-2 py-[3px] border-b border-[#1f242b]">
            <span className="w-14 shrink-0 text-[#5f6b7c]">{String(n + 1).padStart(3, '0')}</span>
            <span className="w-20 shrink-0" style={{ color: TONE[e.tone ?? 'gray'] }}>{e.kind}</span>
            <span className="min-w-0 font-sans"><span className="text-[var(--fg)]">{e.title}</span>{e.detail && <span className="text-[var(--muted)]"> — {e.detail}</span>}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
