import { getEntities, getIssues, getRelations } from '@/lib/data';
import { PageHeader } from '@/components/ui';
import GraphView, { type GEdge, type GNode } from '@/components/GraphView';

export const dynamic = 'force-dynamic';

export default function Graph() {
  const ents = getEntities();
  const rels = getRelations();
  const issues = getIssues();
  const nodes: GNode[] = ents.map((e) => ({
    id: e.id, type: e.type, name: e.type === 'Payment' ? e.name.slice(0, 40) : e.name, status: e.status, attrs: (e.attrs ?? {}) as Record<string, unknown>,
    issues: issues.filter((i) => (i.entityIds ?? []).includes(e.id)).map((i) => ({ id: i.id, title: i.title, severity: i.severity })),
  }));
  const edges: GEdge[] = rels.map((r) => ({ from: r.fromId, to: r.toId, type: r.type }));
  // 온톨로지(타입) 보기: 엔티티 타입 = 노드, 관계 타입 = 엣지 (실제 개수 포함)
  const typeOf = new Map(ents.map((e) => [e.id, e.type]));
  const types = [...new Set(ents.map((e) => e.type))];
  const schemaNodes: GNode[] = types.map((t) => ({ id: `type:${t}`, type: t, name: t, status: 'approved', attrs: {}, count: ents.filter((e) => e.type === t).length,
    issues: issues.filter((i) => (i.entityIds ?? []).some((id) => typeOf.get(id) === t)).map((i) => ({ id: i.id, title: i.title, severity: i.severity })) }));
  const agg = new Map<string, GEdge>();
  for (const r of rels) {
    const k = `type:${typeOf.get(r.fromId)}|${r.type}|type:${typeOf.get(r.toId)}`;
    const e = agg.get(k) ?? { from: `type:${typeOf.get(r.fromId)}`, to: `type:${typeOf.get(r.toId)}`, type: r.type, count: 0 };
    e.count!++; agg.set(k, e);
  }
  return (
    <>
      <PageHeader title="엔티티·온톨로지 그래프" sub={`병합된 엔티티 ${ents.length}개와 관계 ${rels.length}개. 노드의 빨간 숫자는 연결된 이슈 수입니다. 노드를 누르면 이웃만 강조합니다.`} />
      <GraphView nodes={nodes} edges={edges} schemaNodes={schemaNodes} schemaEdges={[...agg.values()]} />
    </>
  );
}
