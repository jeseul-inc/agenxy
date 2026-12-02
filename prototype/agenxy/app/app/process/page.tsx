import Link from 'next/link';
import { getEntities, getIssues, getRelations } from '@/lib/data';
import { Card, PageHeader, link } from '@/components/ui';
import { KIND_LABEL } from '@/components/labels';

export const dynamic = 'force-dynamic';

type Cell = { s: 'ok' | 'warn' | 'high' | 'run' | 'hold' | 'none'; t: string; issue?: string };
const STYLE: Record<Cell['s'], string> = {
  ok: 'bg-[#1d3b2c] border-[#2b6b49] text-[#72ca9b]', warn: 'bg-[#46301a] border-[#7a5124] text-[#fbb360]', high: 'bg-[#4a2225] border-[#8a3a3e] text-[#fa999c]',
  run: 'bg-[#1c3456] border-[#2d5b9a] text-[#8abbff]', hold: 'bg-[#46301a]/60 border-[#7a5124] text-[#fbb360]', none: 'bg-transparent border-[var(--line-soft)] text-[#5f6b7c]',
};
const SO_STAGES = ['주문 접수', 'LOT 배정', 'CI·PL', '선적(B/L)', '수출 통관', '바이어 입금', '외화 환전', '수출 환급'];
const PO_STAGES = ['발주', '선금·지급', '세금계산서', '잔금·완납'];
const SO_KIND: Record<string, number> = { shelf_life_violation: 1, label_compliance_hold: 2, customs_doc_mismatch: 4, receivable_overdue: 5, tolerable_variance: 5, fx_basis_conflict: 6, export_refund_pending: 7 };
const PO_KIND: Record<string, number> = { missing_fapiao: 2, amount_mismatch: 3, deadline_breach: 3 };

export default function Process() {
  const ents = getEntities(); const rels = getRelations(); const issues = getIssues();
  const E = new Map(ents.map((e) => [e.id, e]));
  const A = (id?: string) => ((id ? E.get(id)?.attrs : {}) ?? {}) as Record<string, unknown>;
  const out = (id: string, t: string) => rels.filter((r) => r.fromId === id && r.type === t).map((r) => r.toId);
  const inn = (id: string, t: string) => rels.filter((r) => r.toId === id && r.type === t).map((r) => r.fromId);
  const pays = ents.filter((e) => e.type === 'Payment').map((p) => ({ ...(p.attrs as Record<string, unknown>), text: `${p.name} ${A(p.id).memo ?? ''}` })) as { date: string; direction: string; amount: number; currency: string; fx_rate?: number; text: string }[];
  const issueAt = (id: string, map: Record<string, number>, stage: number) => issues.find((i) => (i.entityIds ?? []).includes(id) && map[i.kind] === stage);
  const withIssue = (c: Cell, id: string, map: Record<string, number>, stage: number): Cell => {
    const i = issueAt(id, map, stage);
    return i ? { s: i.severity === 'info' ? 'ok' : i.severity === 'high' ? 'high' : 'warn', t: i.severity === 'info' ? `${c.t} · 허용` : KIND_LABEL[i.kind] ?? i.kind, issue: i.title } : c;
  };

  const soRows = ents.filter((e) => e.type === 'SalesOrder').sort((a, b) => a.id.localeCompare(b.id)).map((so) => {
    const id = so.id.slice(3), a = A(so.id), cus = E.get(out(so.id, 'sold_to')[0]);
    const ci = inn(so.id, 'invoiced_as')[0], pl = ci ? `pl:${ci.slice(3)}` : null, ship = out(so.id, 'shipped_as')[0], cd = ship ? out(ship, 'declared_in')[0] : null;
    const total = Number(A(ci).total_usd ?? a.foreign_total ?? 0);
    const recs = pays.filter((p) => p.direction === 'in' && p.currency === 'USD' && p.text.includes(id));
    const got = recs.reduce((s, p) => s + p.amount, 0);
    const conv = recs.filter((r) => pays.some((p) => p.direction === 'out' && p.currency === 'USD' && Math.abs(p.amount - r.amount) < 0.01));
    const refund = E.get(`refund:${id}`);
    const hold = a.status === 'draft' || a.status === 'hold' || JSON.stringify(a._variants ?? {}).includes('hold');
    const lots = [...new Set(((A(pl ?? '').lines as { batch_lot?: string }[]) ?? []).map((l) => l.batch_lot).filter(Boolean))];
    const cells: Cell[] = [
      { s: 'ok', t: (a.order_date as string) ?? '접수' },
      lots.length ? { s: 'ok', t: lots.join(' ') } : { s: 'none', t: '–' },
      ci ? (hold && !ship ? { s: 'hold', t: 'DRAFT' } : { s: 'ok', t: ci.slice(3) }) : { s: 'none', t: '–' },
      ship ? { s: 'ok', t: String(A(ship).etd ?? '') } : hold ? { s: 'hold', t: '선적 보류' } : { s: 'none', t: '–' },
      cd ? { s: 'ok', t: String(A(cd).export_date ?? '신고') } : { s: 'none', t: '–' },
      !ship ? { s: 'none', t: '–' } : got >= total - 0.01 ? { s: 'ok', t: `USD ${got.toLocaleString()}` } : got ? { s: 'run', t: `${Math.round((got / total) * 100)}% 입금` } : { s: 'run', t: '미입금' },
      conv.length ? { s: 'ok', t: `${conv.length}회` } : { s: 'none', t: '–' },
      refund && A(refund.id).status === 'received' ? { s: 'ok', t: String(A(refund.id).date) } : cd ? { s: 'run', t: '대기' } : { s: 'none', t: '–' },
    ];
    return { id: so.id, label: id, sub: cus?.name ?? '', cells: cells.map((c, n) => withIssue(c, so.id, SO_KIND, n)) };
  });
  const poRows = ents.filter((e) => e.type === 'PurchaseOrder').sort((a, b) => a.id.localeCompare(b.id)).map((po) => {
    const id = po.id.slice(3), a = A(po.id), sup = E.get(out(po.id, 'placed_with')[0]), inv = inn(po.id, 'covers')[0];
    const ps = pays.filter((p) => p.direction === 'out' && p.currency === 'CNY' && p.text.includes(id));
    const paid = ps.reduce((s, p) => s + p.amount, 0), total = Number(A(inv).total ?? a.total_incl_tax ?? 0);
    const cells: Cell[] = [
      { s: 'ok', t: (a.order_date as string) ?? '발주' },
      ps.length ? { s: 'ok', t: `${ps.length}회 CNY ${Math.round(paid).toLocaleString()}` } : { s: 'run', t: '미지급' },
      inv ? { s: 'ok', t: String(A(inv).issue_date ?? '') } : { s: 'run', t: '대기' },
      total && paid >= total * 0.99 ? { s: 'ok', t: '완납' } : total ? { s: 'run', t: `잔액 ${Math.round(total - paid).toLocaleString()}` } : { s: 'run', t: '금액 미확정' },
    ];
    return { id: po.id, label: id, sub: sup?.name.split(' ')[0] ?? '', cells: cells.map((c, n) => withIssue(c, po.id, PO_KIND, n)) };
  });
  const stageIssues = (stages: string[], rows: { cells: Cell[] }[]) => stages.map((_, n) => rows.filter((r) => ['warn', 'high'].includes(r.cells[n].s)).length);
  const flow = [...PO_STAGES.map((s, n) => ({ s, n: stageIssues(PO_STAGES, poRows)[n], side: '매입' })), ...SO_STAGES.map((s, n) => ({ s, n: stageIssues(SO_STAGES, soRows)[n], side: '수출' }))];

  const matrix = (title: string, stages: string[], rows: typeof soRows) => (
    <Card title={title} right={`${rows.length}건`} pad={false}>
      <table className="w-full table-fixed text-[11.5px]">
        <colgroup><col className="w-[150px]" />{stages.map((s) => <col key={s} />)}</colgroup>
        <thead><tr><th className="h-8 px-3 text-left text-[11px] font-semibold text-[var(--muted)] bg-[var(--panel-2)] border-b border-[var(--line)]">건</th>{stages.map((s) => <th key={s} className="px-1.5 text-left text-[11px] font-semibold text-[var(--muted)] bg-[var(--panel-2)] border-b border-[var(--line)] whitespace-nowrap">{s}</th>)}</tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.id} className="border-b border-[var(--line-soft)]">
            <td className="px-3 py-1.5"><div className="font-medium mono text-[12px]">{r.label}</div><div className="text-[11px] text-[var(--muted)] truncate">{r.sub}</div></td>
            {r.cells.map((c, n) => (
              <td key={n} className="px-1 py-1.5">
                <div title={c.issue ?? c.t} className={`relative h-8 rounded-[2px] border px-1.5 flex items-center text-[11px] truncate ${STYLE[c.s]}`}>
                  {(c.s === 'warn' || c.s === 'high') && <span className="mr-1">⚠</span>}{c.s === 'ok' && <span className="mr-1">✓</span>}<span className="truncate">{c.t}</span>
                </div>
              </td>
            ))}
          </tr>
        ))}</tbody>
      </table>
    </Card>
  );

  return (
    <div className="space-y-4">
      <PageHeader title="업무 프로세스 맵" sub="문서에서 복원한 실제 업무 흐름. 칸마다 그 단계의 근거 문서·거래가 있는지, 교차 검증 이슈가 걸렸는지를 표시합니다." right={<Link href="/issues" className={`text-[12px] ${link}`}>이슈 전체 보기 →</Link>} />
      <Card title="흐름 — 중국 매입 → 한국 수출" right="빨간 숫자 = 그 단계에서 막힌 건수" pad={false}>
        <div className="flex items-stretch overflow-x-auto px-3 py-4 gap-0">
          {flow.map((f, n) => (
            <div key={n} className="flex items-center">
              <div className={`relative min-w-[86px] rounded-[3px] border px-2 py-2 ${f.side === '매입' ? 'border-[#5a4a91] bg-[#33294f]/40' : 'border-[#2d5b9a] bg-[#1c3456]/40'}`}>
                <div className="text-[9.5px] uppercase tracking-[0.06em] text-[var(--muted)]">{f.side}</div>
                <div className="text-[12px] font-medium whitespace-nowrap">{f.s}</div>
                {f.n > 0 && <span className="absolute -top-2 -right-2 grid place-items-center size-5 rounded-full bg-[#cd4246] text-[10px] font-semibold text-white">{f.n}</span>}
              </div>
              {n < flow.length - 1 && <svg width="14" height="12" className="shrink-0 text-[#5f6b7c]"><path d="M1 6h11m-3-3 3 3-3 3" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>}
            </div>
          ))}
        </div>
      </Card>
      {matrix('수출 주문 (바이어)', SO_STAGES, soRows)}
      {matrix('매입 발주 (공급사)', PO_STAGES, poRows)}
      <div className="flex gap-3 text-[11px] text-[var(--muted)]">
        {(['ok', 'run', 'hold', 'warn', 'high'] as const).map((s) => <span key={s} className="inline-flex items-center gap-1.5"><span className={`inline-block size-3 rounded-[2px] border ${STYLE[s]}`} />{{ ok: '완료', run: '진행·대기', hold: '보류', warn: '이슈(확인)', high: '이슈(높음)' }[s]}</span>)}
      </div>
    </div>
  );
}
