'use client';
import '@xyflow/react/dist/style.css';
import { Fragment, useMemo, useState } from 'react';
import { Background, Controls, MiniMap, ReactFlow, Handle, Position, type Edge, type Node, type NodeProps } from '@xyflow/react';

export type GNode = { id: string; type: string; name: string; status: string; issues: { id: string; title: string; severity: string }[]; attrs: Record<string, unknown>; count?: number };
export type GEdge = { from: string; to: string; type: string; count?: number };
export const TYPE_COLOR: Record<string, string> = {
  Supplier: '#4c90f0', Customer: '#13c9ba', PurchaseOrder: '#9881f3', SalesOrder: '#d69fd6', Invoice: '#ec9a3c', SalesInvoice: '#fbb360',
  PackingList: '#c5cbd3', Shipment: '#72ca9b', CustomsDeclaration: '#e76a6e', TaxRefund: '#f5498b', Batch: '#d1980b', SKU: '#8abbff',
  Payment: '#5f6b7c', Rule: '#fbd065', Task: '#bdadff', Role: '#ffffff', Employee: '#abb3bf', Forwarder: '#abb3bf',
};
const COLS = ['Supplier', 'PurchaseOrder', 'Invoice', 'Payment', 'Batch', 'SKU', 'SalesOrder', 'Customer', 'SalesInvoice', 'PackingList', 'Shipment', 'CustomsDeclaration', 'TaxRefund', 'Rule', 'Task', 'Role', 'Employee', 'Forwarder'];
const DEFAULT_ON = ['Supplier', 'PurchaseOrder', 'Invoice', 'SalesOrder', 'Customer', 'Shipment', 'CustomsDeclaration', 'TaxRefund'];

function EntityNode({ data }: NodeProps) {
  const d = data as unknown as GNode & { selected: boolean; schema?: boolean };
  const c = TYPE_COLOR[d.type] ?? '#8f99a8';
  const hi = d.issues.some((i) => i.severity === 'high');
  return (
    <div className={`relative rounded-[3px] border bg-[#252a31] px-2.5 py-1.5 text-[11px] shadow-md ${d.selected ? 'border-[#4c90f0] ring-1 ring-[#4c90f0]' : 'border-[#383e47]'}`} style={{ width: d.schema ? 170 : 176 }}>
      <Handle type="target" position={Position.Left} style={{ background: c, width: 5, height: 5, border: 0 }} />
      <span className="absolute left-0 top-0 h-full w-[3px] rounded-l-[3px]" style={{ background: c }} />
      <div className="flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.05em]" style={{ color: c }}>
        {d.type}{d.status === 'needs_review' && <span className="text-[#fbb360] normal-case">· 검토</span>}
        {d.issues.length > 0 && <span className={`ml-auto rounded-full px-1.5 text-[9.5px] font-semibold text-white ${hi ? 'bg-[#cd4246]' : 'bg-[#c87619]'}`}>{d.issues.length}</span>}
      </div>
      <div className="truncate text-[#f6f7f9]" title={d.name}>{d.name}</div>
      {d.schema && <div className="text-[10px] text-[#8f99a8]">{d.count}개</div>}
      <Handle type="source" position={Position.Right} style={{ background: c, width: 5, height: 5, border: 0 }} />
    </div>
  );
}
const nodeTypes = { entity: EntityNode };

export default function GraphView({ nodes, edges, schemaNodes, schemaEdges }: { nodes: GNode[]; edges: GEdge[]; schemaNodes: GNode[]; schemaEdges: GEdge[] }) {
  const [mode, setMode] = useState<'instance' | 'schema'>('instance');
  const [on, setOn] = useState<string[]>(DEFAULT_ON);
  const [sel, setSel] = useState<string | null>('so:SO-2610-A');
  const types = COLS.filter((t) => nodes.some((n) => n.type === t));
  const src = mode === 'instance' ? nodes.filter((n) => on.includes(n.type)) : schemaNodes;
  const ids = new Set(src.map((n) => n.id));
  const es = (mode === 'instance' ? edges : schemaEdges).filter((e) => ids.has(e.from) && ids.has(e.to));
  const neighbors = useMemo(() => new Set(sel ? es.filter((e) => e.from === sel || e.to === sel).flatMap((e) => [e.from, e.to]) : []), [sel, es]);

  const rfNodes: Node[] = useMemo(() => {
    // 인스턴스 보기: 매입 레인 / 수출 레인 / 지식·기타 레인으로 나눠 배치 (가로로 너무 길어지지 않게)
    const LANES = [['Supplier', 'PurchaseOrder', 'Invoice', 'Payment', 'Batch'], ['Customer', 'SalesOrder', 'SalesInvoice', 'PackingList', 'Shipment', 'CustomsDeclaration', 'TaxRefund'], ['Rule', 'SKU', 'Task', 'Role', 'Employee', 'Forwarder']];
    const laneY: number[] = []; let y0 = 0;
    for (const lane of LANES) { laneY.push(y0); const rows = Math.max(0, ...lane.filter((t) => on.includes(t)).map((t) => src.filter((n) => n.type === t).length)); if (rows) y0 += rows * 58 + 70; }
    const byCol = new Map<string, number>();
    return src.map((n) => {
      const row = byCol.get(n.type) ?? 0; byCol.set(n.type, row + 1);
      let x: number, y: number;
      if (mode === 'instance') {
        const li = LANES.findIndex((l) => l.includes(n.type));
        const col = LANES[li].filter((t) => on.includes(t)).indexOf(n.type);
        x = col * 215 + (li === 0 ? 215 : 0); y = laneY[li] + row * 58;
      } else { const col = COLS.indexOf(n.type); x = (col % 6) * 230; y = Math.floor(col / 6) * 170 + (col % 2) * 40; }
      const dim = sel && mode === 'instance' && sel !== n.id && !neighbors.has(n.id);
      return { id: n.id, type: 'entity', position: { x, y }, data: { ...n, selected: n.id === sel, schema: mode === 'schema' }, style: { opacity: dim ? 0.45 : 1 } };
    });
  }, [src, mode, on, sel, neighbors]);
  const rfEdges: Edge[] = es.map((e, i) => {
    const hot = sel && (e.from === sel || e.to === sel);
    return { id: `${e.from}-${e.type}-${e.to}-${i}`, source: e.from, target: e.to, label: mode === 'schema' || hot ? `${e.type}${e.count ? ` ${e.count}` : ''}` : undefined,
      style: { stroke: hot ? '#4c90f0' : '#4a525d', strokeWidth: hot ? 1.6 : 1, opacity: sel && !hot && mode === 'instance' ? 0.25 : 0.9 },
      labelStyle: { fill: '#abb3bf', fontSize: 10 }, labelBgStyle: { fill: '#1c2127' }, animated: !!hot };
  });
  const cur = [...nodes, ...schemaNodes].find((n) => n.id === sel);

  return (
    <div className="grid grid-cols-[1fr_300px] gap-3 h-[calc(100vh-170px)]">
      <div className="relative rounded-[3px] border border-[var(--line)] bg-[#161a1f] overflow-hidden">
        <div className="absolute z-10 left-2 top-2 flex flex-wrap items-center gap-1 max-w-[90%]">
          <div className="flex rounded-[3px] border border-[var(--line)] bg-[var(--panel)] overflow-hidden text-[11px] mr-2">
            {(['instance', 'schema'] as const).map((m) => <button key={m} onClick={() => { setMode(m); setSel(null); }} className={`px-2.5 h-6 ${mode === m ? 'bg-[var(--accent)] text-white' : 'text-[var(--fg-2)] hover:bg-[var(--hover)]'}`}>{m === 'instance' ? '인스턴스' : '온톨로지(타입)'}</button>)}
          </div>
          {mode === 'instance' && types.map((t) => (
            <button key={t} onClick={() => setOn((o) => (o.includes(t) ? o.filter((x) => x !== t) : [...o, t]))}
              className={`h-6 rounded-[2px] border px-1.5 text-[10.5px] ${on.includes(t) ? 'border-[var(--line)] bg-[var(--panel)] text-[var(--fg)]' : 'border-transparent text-[#5f6b7c]'}`}>
              <span className="inline-block size-1.5 rounded-full mr-1 align-middle" style={{ background: TYPE_COLOR[t] }} />{t} {nodes.filter((n) => n.type === t).length}
            </button>
          ))}
        </div>
        <ReactFlow nodes={rfNodes} edges={rfEdges} nodeTypes={nodeTypes} fitView fitViewOptions={{ padding: 0.08 }} minZoom={0.15} colorMode="dark" proOptions={{ hideAttribution: true }}
          onNodeClick={(_, n) => setSel(n.id)} onPaneClick={() => setSel(null)} style={{ background: '#161a1f' }}>
          <Background color="#2d323a" gap={22} />
          <Controls position="bottom-left" />
          <MiniMap pannable zoomable nodeColor={(n) => TYPE_COLOR[(n.data as unknown as GNode).type] ?? '#888'} maskColor="rgba(22,26,31,.7)" style={{ background: '#1c2127' }} />
        </ReactFlow>
      </div>
      <aside className="rounded-[3px] border border-[var(--line)] bg-[var(--panel)] overflow-y-auto">
        <div className="h-9 flex items-center px-3 border-b border-[var(--line)] bg-[var(--panel-2)] text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--fg-2)]">선택한 노드</div>
        {!cur ? <p className="p-3 text-[12px] text-[var(--muted)]">노드를 누르면 속성·연결·이슈를 보여 줍니다.</p> : (
          <div className="p-3 text-[12px] space-y-3">
            <div>
              <div className="text-[10px] uppercase tracking-[0.05em]" style={{ color: TYPE_COLOR[cur.type] }}>{cur.type}</div>
              <div className="text-[14px] font-semibold">{cur.name}</div>
              <div className="mono text-[11px] text-[var(--muted)]">{cur.id}</div>
            </div>
            {cur.issues.length > 0 && (
              <div><div className="text-[11px] text-[var(--muted)] mb-1">이슈 {cur.issues.length}</div>
                <ul className="space-y-1">{cur.issues.map((i) => <li key={i.id} className={`rounded-[2px] border px-2 py-1 ${i.severity === 'high' ? 'border-[#8a3a3e] bg-[#4a2225]/50' : 'border-[#7a5124] bg-[#46301a]/50'}`}><a href="/issues" className="hover:underline">{i.title}</a></li>)}</ul></div>
            )}
            <div><div className="text-[11px] text-[var(--muted)] mb-1">연결 {es.filter((e) => e.from === cur.id || e.to === cur.id).length}</div>
              <ul className="space-y-0.5">{es.filter((e) => e.from === cur.id || e.to === cur.id).slice(0, 16).map((e, i) => {
                const other = e.from === cur.id ? e.to : e.from;
                return <li key={i} className="truncate"><span className="text-[#8abbff]">{e.from === cur.id ? `${e.type} →` : `← ${e.type}`}</span> <button className="hover:underline" onClick={() => setSel(other)}>{[...nodes, ...schemaNodes].find((n) => n.id === other)?.name ?? other}</button></li>;
              })}</ul></div>
            {mode === 'instance' && (
              <div><div className="text-[11px] text-[var(--muted)] mb-1">속성</div>
                <dl className="grid grid-cols-[96px_1fr] gap-y-0.5">{Object.entries(cur.attrs).filter(([k, v]) => !['_variants', 'aliases', 'lines'].includes(k) && v !== null && typeof v !== 'object').slice(0, 14).map(([k, v]) => <Fragment key={k}><dt className="text-[var(--muted)] truncate">{k}</dt><dd className="truncate" title={String(v)}>{String(v)}</dd></Fragment>)}</dl></div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
