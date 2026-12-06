import fs from 'fs';
import path from 'path';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getExtraction, KIND_LABEL, RAW_DIR } from '@/lib/data';
import { Badge, Card, PageHeader, link, type Tone } from '@/components/ui';
import { docName } from '@/lib/ko';

export const dynamic = 'force-dynamic';

const dec = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };
const SEV: Record<string, Tone> = { block: 'red', warn: 'amber', info: 'gray' };

export default async function DocDetail({ params }: { params: Promise<{ id: string[] }> }) {
  const rel = (await params).id.map(dec).join('/');
  const abs = path.join(RAW_DIR, rel);
  if (!abs.startsWith(RAW_DIR + path.sep) || !fs.existsSync(abs)) notFound();
  const ext = path.extname(rel);
  const ex = getExtraction(rel);
  const src = `/api/raw/${rel.split('/').map(encodeURIComponent).join('/')}`;
  const text = ext === '.txt' || ext === '.csv' ? fs.readFileSync(abs, 'utf8').replace(/^﻿/, '') : null;

  return (
    <>
      <Link href="/documents" className={`text-[12px] ${link}`}>← 문서 목록</Link>
      <div className="mt-1" />
      <PageHeader title={docName(rel)} sub={ex?.result.summary ?? '추출 결과 없음'}
        right={ex && <span className="mono text-[11px] text-[var(--muted)]">{ex.model} · {(ex.ms / 1000).toFixed(1)}s · {ex.usage.input_tokens.toLocaleString()}→{ex.usage.output_tokens.toLocaleString()} tok</span>} />
      <div className="grid grid-cols-2 gap-4 items-start">
        <Card title={`원본 · ${KIND_LABEL[ex?.kind ?? ''] ?? '문서'}`} right={rel.split('/')[0]} className="sticky top-[64px]">
          {ext === '.pdf' && <iframe src={src} className="w-full h-[76vh] rounded-[2px] border border-[var(--line)] bg-white" />}
          {ext === '.png' && /* eslint-disable-next-line @next/next/no-img-element */ <img src={src} alt={rel} className="w-full rounded-[2px] border border-[var(--line)]" />}
          {text !== null && <pre className="mono text-[11.5px] whitespace-pre-wrap max-h-[76vh] overflow-auto leading-relaxed text-[var(--fg-2)] bg-[#1a1e24] rounded-[2px] p-3">{text}</pre>}
        </Card>

        <div className="space-y-3">
          {!ex ? <Card>아직 추출되지 않았습니다.</Card> : (
            <>
              <Card title="엔티티 후보" right={ex.result.entities.length} pad={false}>
                <ul>
                  {ex.result.entities.slice(0, 60).map((e, i) => (
                    <li key={i} className="px-3 py-2 border-b border-[var(--line-soft)] last:border-0">
                      <div className="flex items-center gap-2">
                        <Badge tone="violet">{e.type}</Badge><b className="text-[12.5px]">{e.name}</b>
                        {e.confidence !== undefined && <span className="ml-auto text-[11px] tabular-nums text-[var(--muted)]">{e.confidence}</span>}
                      </div>
                      {e.aliases && e.aliases.length > 1 && <div className="text-[11px] text-[var(--muted)] mt-0.5">표기: {e.aliases.join(' / ')}</div>}
                      {e.evidence && <div className="text-[11px] text-[var(--muted)] mt-0.5 border-l-2 border-[var(--line)] pl-2">“{e.evidence}”</div>}
                    </li>
                  ))}
                  {ex.result.entities.length > 60 && <li className="px-3 py-2 text-[11px] text-[var(--muted)]">… 외 {ex.result.entities.length - 60}개</li>}
                </ul>
              </Card>
              {ex.result.rules.length > 0 && (
                <Card title="규칙 후보" right={ex.result.rules.length} pad={false}>
                  <ul>
                    {ex.result.rules.map((r, i) => (
                      <li key={i} className="px-3 py-2 border-b border-[var(--line-soft)] last:border-0 text-[12px]">
                        <div className="flex items-center gap-2"><Badge tone={SEV[r.severity] ?? 'gray'}>{r.severity}</Badge><b>{r.scope}</b></div>
                        <div className="mt-1">{r.statement}</div>
                        {r.evidence && <div className="text-[11px] text-[var(--muted)] mt-0.5 border-l-2 border-[var(--line)] pl-2">“{r.evidence}”</div>}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
              <Card title="관계 · 관찰" right={`${ex.result.relations.length} · ${ex.result.observations.length}`}>
                <ul className="space-y-0.5 mono text-[11px]">
                  {ex.result.relations.slice(0, 25).map((r, i) => <li key={i} className="text-[var(--muted)]">{r.from_ref} ─<span className="text-[#8abbff]">{r.type}</span>→ {r.to_ref}</li>)}
                </ul>
                <ul className="space-y-1 text-[12px] mt-3">
                  {ex.result.observations.map((o, i) => <li key={i} className="flex gap-2"><Badge>{o.kind}</Badge><span>{o.text}</span></li>)}
                </ul>
              </Card>
            </>
          )}
        </div>
      </div>
    </>
  );
}
