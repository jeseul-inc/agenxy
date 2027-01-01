import { dependencyEdges } from './model.mjs';

export function dependencyClosure(edges, roots, reverse = false, explicitOnly = false) {
  const adjacency = new Map();
  for (const edge of edges) {
    if (!dependencyEdges.has(edge.type) || (explicitOnly && edge.origin !== 'explicit')) continue;
    const [from, to] = reverse ? [edge.to, edge.from] : [edge.from, edge.to];
    const neighbors = adjacency.get(from) ?? [];
    neighbors.push(to);
    adjacency.set(from, neighbors);
  }
  const seen = new Set(roots);
  const frontier = [...seen];
  for (const current of frontier) {
    for (const next of adjacency.get(current) ?? []) {
      if (seen.has(next)) continue;
      seen.add(next);
      frontier.push(next);
    }
  }
  return seen;
}

const compare = {
  '<=': (actual, limit) => actual <= limit,
  '>=': (actual, limit) => actual >= limit,
  '=': (actual, limit) => actual === limit,
  '<': (actual, limit) => actual < limit,
  '>': (actual, limit) => actual > limit,
};

export function verifyGraph(graph) {
  const byId = new Map(graph.nodes.map(node => [node.id, node]));
  const outgoing = new Map();
  const checks = [];
  const add = (code, nodeId, status, category, title, related = [], details = null) =>
    checks.push({ code, nodeId, status, category, title, related, details });
  const edgeIds = new Set();
  for (const edge of graph.edges) {
    if (edgeIds.has(edge.id)) add('duplicate-relation', edge.from, 'FAIL', 'formal', '관계 ID가 중복됩니다.', [edge.id]);
    edgeIds.add(edge.id);
    const from = byId.get(edge.from);
    const to = byId.get(edge.to);
    if (!from || !to) {
      add('broken-reference', edge.from, 'FAIL', 'formal', '참조할 기록이 없습니다.', [edge.from, edge.to]);
      continue;
    }
    if (edge.type === 'supported_by' && !['evidence', 'observation', 'decision', 'result', 'premise'].includes(to.type)) {
      add('evidence-type', edge.from, 'FAIL', 'formal', '근거 참조가 근거로 사용할 수 없는 종류를 가리킵니다.', [to.id]);
      continue;
    }
    const group = outgoing.get(from.id) ?? [];
    group.push(edge);
    outgoing.set(from.id, group);
    if (edge.type !== 'evaluated_against' || to.type !== 'constraint') continue;
    const { metric, unit, operator, limit } = to.attrs;
    const { metric: measured, unit: measuredUnit, value } = from.attrs;
    const valid = measured === metric && unit === measuredUnit && Object.hasOwn(compare, operator) &&
      Number.isFinite(value) && Number.isFinite(limit);
    const check = valid ? compare[operator](value, limit) ? 'PASS' : 'FAIL' : 'INCONCLUSIVE';
    const description = valid ? value + ' ' + unit + ' ' + operator + ' ' + limit + ' ' + unit : '비교 가능한 수치·단위가 필요합니다.';
    const parents = graph.edges.filter(candidate => candidate.type === 'constrained_by' && candidate.to === to.id);
    add('numeric-constraint', parents[0]?.from ?? from.id, check, 'formal', '명시된 수치와 제약 비교',
      [from.id, to.id], description);
  }
  if (byId.size !== graph.nodes.length) add('duplicate-id', null, 'FAIL', 'formal', '노드 ID가 중복됩니다.');
  for (const node of graph.nodes.filter(entry => entry.type === 'decision')) {
    const relations = outgoing.get(node.id) ?? [];
    const citations = relations.filter(edge => edge.type === 'supported_by' && edge.origin === 'explicit');
    const grounded = citations.some(edge => {
      const candidate = byId.get(edge.to);
      return !candidate.attrs.citationRequired ||
        (outgoing.get(candidate.id) ?? []).some(link => link.type === 'supported_by' && link.origin === 'explicit');
    });
    if (node.attrs.contract === 'R9') {
      if (!grounded) add('missing-evidence', node.id, 'FAIL', 'formal', '선택 근거 또는 추적 가능한 근거 참조가 이 그래프에 없습니다.',
        citations.map(edge => edge.to));
      if (!relations.some(edge => edge.type === 'revisit_if' && edge.origin === 'explicit')) {
        add('missing-falsifier', node.id, 'FAIL', 'formal', '명시된 반증 조건이 이 그래프에 없습니다.');
      }
    }
    if (citations.length) add('semantic-support', node.id, 'NOT_CHECKED', 'semantic', '근거가 선택을 실제로 정당화하는지는 검토가 필요합니다.',
      citations.map(edge => edge.to));
    const prerequisites = dependencyClosure(graph.edges, [node.id]);
    for (const id of prerequisites) {
      const dependency = byId.get(id);
      if (dependency?.type === 'hypothesis' && dependency.status !== 'verified') {
        add('unverified-hypothesis', node.id, 'INCONCLUSIVE', dependency.source.document === 'demand' ? 'empirical' : 'semantic',
          '검증이 끝나지 않은 가설에 의존합니다.', [id]);
      }
    }
    if (node.review?.length) add('review-required', node.id, 'INCONCLUSIVE', 'formal', '전제 변경 또는 반박으로 재검토가 필요합니다.',
      node.review.map(entry => entry.target));
  }
  return checks;
}

export function applyFeedback(base, events) {
  const nodes = structuredClone(base.nodes);
  const edges = structuredClone(base.edges);
  const byId = new Map(nodes.map(node => [node.id, node]));
  const pending = new Map();
  const open = (decision, event, inferred) => {
    const previous = pending.get(decision) ?? new Map();
    previous.set(event.target, { event: event.id, target: event.target, inferred });
    pending.set(decision, previous);
  };
  for (const event of events) {
    const target = byId.get(event.target);
    if (!target || base.revision !== event.baseRevision) continue;
    if (event.action === 'review') {
      pending.delete(target.id);
      continue;
    }
    if (event.action === 'amend') {
      target.text = event.replacement;
      target.version = event.id;
      target.status = 'needs_review';
      target.generatedBy = 'human';
      target.amendedBy = event.id;
      if (event.limit !== undefined) target.attrs.limit = event.limit;
      if (event.value !== undefined) target.attrs.value = event.value;
      if (event.selection) {
        for (const edge of edges) {
          if (edge.from === target.id && (edge.type === 'adopted' || (edge.type === 'rejected' && edge.to === event.selection))) {
            if (edge.status !== 'superseded') edge.status = 'superseded';
          }
        }
        const candidate = byId.get(event.selection);
        edges.push({
          id: event.id + ':adopted', from: target.id, to: candidate.id, type: 'adopted', origin: 'human',
          status: 'needs_review', version: event.id, generatedBy: 'human',
          source: candidate.source, sources: [candidate.source], attrs: { reason: event.reason, feedbackId: event.id },
        });
      }
    }
    const explicit = dependencyClosure(base.edges, [target.id], true, true);
    for (const id of dependencyClosure(base.edges, [target.id], true)) {
      if (byId.get(id)?.type === 'decision') open(id, event, !explicit.has(id));
    }
  }
  for (const [id, reasons] of pending) byId.get(id).review = [...reasons.values()];
  return { ...base, nodes, edges, feedback: events.filter(event => event.baseRevision === base.revision) };
}
