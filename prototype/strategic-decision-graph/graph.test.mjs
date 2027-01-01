import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { buildGraph } from './extract.mjs';
import { newComparison, nodeTypes } from './model.mjs';
import { documents } from './sources.mjs';
import { applyFeedback, dependencyClosure, verifyGraph } from './verify.mjs';

const docs = documents();
const graph = buildGraph(docs);
const byId = new Map(graph.nodes.map(node => [node.id, node]));
const from = (id, type) => graph.edges.filter(edge => edge.from === id && edge.type === type);
const results = verifyGraph(graph);
const event = (id, target, action, fields = {}) => ({ id, target, action, baseRevision: graph.revision, ...fields });

test('tracked sources cover all record types and round-trip stable IDs and quoted spans', () => {
  assert.equal(graph.documents.length, 7);
  assert.deepEqual(new Set(graph.nodes.map(node => node.type)), new Set(nodeTypes));
  assert.deepEqual(buildGraph(docs), graph);
  for (const item of [...graph.nodes, ...graph.edges]) {
    const { document, start, end, quote, url } = item.source;
    const doc = docs.find(doc => doc.key === document);
    assert.equal(quote, doc.lines.slice(start - 1, end).join('\n'));
    assert.ok(url.includes(graph.revision));
    assert.equal(item.version, graph.revision);
    assert.ok(item.generatedBy);
  }
  assert.equal(results.filter(item => item.code === 'broken-reference').length, 0);
});

test('v2 PRD I3 preserves the choice, rejected alternative, reason, falsifier and original commit', () => {
  assert.equal(byId.get('v2.0.0#I3').type, 'decision');
  assert.deepEqual(from('v2.0.0#I3', 'adopted').map(edge => edge.to), ['v2.0.0#I3:option:b']);
  assert.match(from('v2.0.0#I3', 'rejected')[0].attrs.reason, /LangChain/);
  assert.match(byId.get(from('v2.0.0#I3', 'revisit_if')[0].to).text, /골든 시나리오 불일치/);
  const references = from('v2.0.0#I3:rationale', 'supported_by');
  assert.ok(references.some(edge => byId.get(edge.to).attrs.targetUrl?.endsWith('/commit/a9bf921')));
  assert.ok(references.some(edge => edge.to === 'ideation-260803#19'));
  assert.ok(from('v2.0.0#I3', 'depends_on').some(edge => edge.origin === 'inferred' && edge.status === 'unchecked'));
  assert.ok(!results.some(item => item.nodeId === 'v2.0.0#I3' && item.status === 'FAIL'));
});

test('missing falsifier and one unverified empirical hypothesis remain visible', () => {
  assert.equal(byId.has('v2.0.0#I1:falsifier'), false);
  assert.ok(results.some(item => item.nodeId === 'v2.0.0#I1' && item.code === 'missing-falsifier'));
  assert.ok(results.some(item => item.code === 'missing-evidence'));
  assert.ok(results.some(item => item.nodeId === 'demand-260712#decision:calibrated-conditional' &&
    item.code === 'unverified-hypothesis' && item.category === 'empirical'));
  assert.equal(byId.get('v1.3.5#B-D1').attrs.sourceId, 'B-D1');
  assert.equal(byId.get('v1.4.3#AC-1').type, 'criterion');
});

test('broken or wrong-type evidence links are distinguished from semantic review', () => {
  const clone = structuredClone(graph);
  const target = 'v2.0.0#I3:rationale';
  clone.edges.find(edge => edge.from === 'v2.0.0#I3' && edge.to === target).to = 'missing-id';
  clone.edges.find(edge => edge.from === target && edge.type === 'supported_by').to = 'v2.0.0#I3:falsifier';
  const checks = verifyGraph(clone);
  assert.ok(checks.some(check => check.code === 'broken-reference' && check.related.includes('missing-id')));
  assert.ok(checks.some(check => check.code === 'evidence-type'));
  assert.ok(results.some(check => check.code === 'semantic-support' && check.status === 'NOT_CHECKED'));
});

test('I12 measurement below the documented threshold passes and a lower hypothetical threshold fails', () => {
  assert.equal(results.find(check => check.code === 'numeric-constraint').details, '0.39 % <= 60 %');
  assert.equal(results.find(check => check.code === 'numeric-constraint').status, 'PASS');
  const target = 'v2.0.0#constraint:history-budget';
  const revised = applyFeedback(graph, [event('human:constraint', target, 'amend', { replacement: '가정 수정', limit: 0.2 })]);
  assert.equal(verifyGraph(revised).find(check => check.code === 'numeric-constraint').status, 'FAIL');
  assert.equal(revised.nodes.find(node => node.id === target).attrs.limit, 0.2);
  assert.equal(byId.get(target).attrs.limit, 60);
  assert.ok(revised.nodes.find(node => node.id === 'v2.0.0#I12').review.length);
});

test('premise change propagates across documents and review invalidates only the selected decision', () => {
  const premise = 'ideation-260803#premise:python-reference';
  const challenge = event('human:change', premise, 'challenge', { reason: '참조 조건 재확인' });
  const initial = applyFeedback(graph, [challenge]);
  const i1 = initial.nodes.find(node => node.id === 'v2.0.0#I1');
  const i3 = initial.nodes.find(node => node.id === 'v2.0.0#I3');
  assert.equal(i1.review[0].inferred, false);
  assert.equal(i3.review[0].inferred, true);
  const reviewed = applyFeedback(graph, [challenge, event('human:review', i3.id, 'review')]);
  assert.equal(reviewed.nodes.find(node => node.id === i3.id).review, undefined);
  assert.ok(reviewed.nodes.find(node => node.id === i1.id).review.length);
  const fresh = applyFeedback(graph, [challenge, event('human:review', i3.id, 'review'), event('human:new', premise, 'challenge')]);
  assert.equal(fresh.nodes.find(node => node.id === i3.id).review[0].event, 'human:new');
  assert.deepEqual(applyFeedback(graph, [{ ...challenge, baseRevision: 'old' }]).feedback, []);
});

test('feedback can propose another documented option without erasing original adoption', () => {
  const target = 'v2.0.0#I3';
  const revised = applyFeedback(graph, [event('human:option', target, 'amend', {
    replacement: '원본 의존을 재검토한다.', selection: target + ':option:a', reason: '검증 비용 변경',
  })]);
  assert.ok(revised.edges.some(edge => edge.from === target && edge.type === 'adopted' &&
    edge.to.endsWith(':option:a') && edge.origin === 'human'));
  assert.ok(revised.edges.some(edge => edge.from === target && edge.type === 'adopted' &&
    edge.to.endsWith(':option:b') && edge.status === 'superseded'));
  assert.equal(from(target, 'adopted')[0].status, 'recorded');
});

test('dependency traversal terminates for cycles and the A–D comparison preserves run provenance', () => {
  const edges = [
    { from: 'b', type: 'depends_on', to: 'a' },
    { from: 'a', type: 'depends_on', to: 'b' },
  ];
  assert.deepEqual(dependencyClosure(edges, ['a'], true), new Set(['a', 'b']));
  const run = { id: 'run-1', arm: 'B', implementation: 'agenxy-workflow', startedAt: '2026-12-08', result: null };
  const input = { taskId: 'engine', input: {}, rubric: 'fixed', sourceRevision: graph.revision, configuration: {}, runs: [run] };
  assert.deepEqual(Object.keys(newComparison(input).arms), ['A', 'B', 'C', 'D']);
  assert.throws(() => newComparison({ ...input, runs: [run, run] }));
});
