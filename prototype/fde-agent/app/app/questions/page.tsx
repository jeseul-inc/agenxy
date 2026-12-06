import Link from 'next/link';
import { getQuestions } from '@/lib/data';
import { answerAction } from '@/app/actions';
import { Badge, Card, PageHeader, Stat, link, type Tone } from '@/components/ui';
import { docName } from '@/lib/ko';

export const dynamic = 'force-dynamic';

const AUD: Record<string, Tone> = { 이서윤: 'teal', 류양: 'violet', 대표: 'amber', '동행 담당자': 'blue' };
const KIND: Record<string, string> = { entity_merge: '병합 확인', sku_mapping: '품목 매핑', record_link: '연결 확인', issue_check: '이슈 확인' };

export default function Questions() {
  const qs = getQuestions().sort((a, b) => (a.status === b.status ? (a.stage ?? 0) - (b.stage ?? 0) : a.status === 'open' ? -1 : 1));
  const open = qs.filter((q) => q.status === 'open');
  const by = (k: string) => open.filter((q) => q.audience === k).length;
  return (
    <>
      <PageHeader title="FDE ↔ 사람 질문" sub="FDE agent는 문서로 확정할 수 없는 것만 묻습니다. 답을 받으면 병합·규칙·이슈에 반영합니다. (초기 구성 시 동행 담당자가 함께 대응)" />
      <div className="grid grid-cols-5 gap-2 mb-4">
        <Stat label="열린 질문" value={open.length} sub={`전체 ${qs.length}`} tone="blue" />
        <Stat label="→ 대표" value={by('대표')} tone="amber" />
        <Stat label="→ 이서윤(재무)" value={by('이서윤')} tone="teal" />
        <Stat label="→ 류양(소싱)" value={by('류양')} tone="violet" />
        <Stat label="답변 완료" value={qs.length - open.length} tone="green" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {qs.map((q) => {
          const ctx = (q.context ?? {}) as Record<string, unknown>;
          const forms = ctx.forms as { form: string; docs: string[] }[] | undefined;
          return (
            <Card key={q.id} pad={false} className={q.status === 'open' ? '' : 'opacity-70'}>
              <div className="px-4 py-3">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Badge tone="blue">{KIND[q.kind ?? ''] ?? q.kind}</Badge>
                  <Badge tone={AUD[q.audience ?? ''] ?? 'gray'}>→ {q.audience}</Badge>
                  <span className="text-[11px] text-[var(--muted)]">{q.stage}단계</span>
                  {q.issueId && <Link href="/issues" className={`ml-auto text-[11px] ${link}`}>관련 이슈</Link>}
                </div>
                <p className="text-[13px] leading-relaxed">{q.prompt}</p>
                {forms && (
                  <ul className="mt-2 space-y-0.5 text-[11.5px]">
                    {forms.map((f) => <li key={f.form} className="flex gap-2"><span className="rounded-[2px] bg-[#1a1e24] border border-[var(--line-soft)] px-1.5">{f.form}</span><span className="text-[var(--muted)] truncate">{f.docs.map((d) => docName(d)).join(', ')}</span></li>)}
                  </ul>
                )}
                {Array.isArray((ctx as { low_confidence?: unknown[] }).low_confidence) && ((ctx as { table?: unknown[] }).table?.length ?? 0) > 0 && (
                  <p className="mt-2 text-[11.5px] text-[var(--muted)]">매핑표: <Link className={link} href="/wiki/glossary-sku-names">품목 표기 대조표 (SKU)</Link></p>
                )}
                {q.status === 'open' ? (
                  <form action={answerAction} className="mt-2.5 flex flex-wrap gap-1.5">
                    <input type="hidden" name="id" value={q.id} /><input type="hidden" name="by" value={q.audience ?? '동행 담당자'} />
                    {(q.options ?? []).map((o) => <button key={o} name="answer" value={o} className="h-7 rounded-[3px] border border-[var(--line)] bg-[var(--panel-2)] px-2.5 text-[12px] text-[var(--fg-2)] hover:border-[var(--accent)] hover:text-white">{o}</button>)}
                  </form>
                ) : <div className="mt-2 text-[12px] text-[#72ca9b]">답변: {q.answer} <span className="text-[var(--muted)]">— {q.answeredBy}</span></div>}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
