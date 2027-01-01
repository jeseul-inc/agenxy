import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { normalizeRequest } from '../contract.mjs';
import { experiment } from '../experiment.mjs';
import { recordedResponses } from '../provider.mjs';
import { protocol, scenarios } from './verification-corpus.mjs';

const sourceHash = async path => createHash('sha256').update(await readFile(new URL(path, import.meta.url))).digest('hex');

function structuredOutput(scenario) {
  const makeAlternative = ([key, title, approach, rationale, metric, value, unit], index) => ({
    id: 'A' + (index + 1), key, title, approach, rationale, refs: ['E' + (index + 1)],
    values: [{ metric, unit, value, refs: [scenario.id === 'constraints' ? 'E' + (index + 1) : 'AS1'] }],
    ratings: [{ criterion: 'K1', score: 4 - index, rationale, refs: ['E' + (index + 1)] }],
  });
  return {
    alternatives: [scenario.alternative, scenario.comparison].map(makeAlternative),
    claims: [{ id: 'CL1', text: scenario.claim, refs: ['E1'], kind: 'fact' }],
    decision: {
      id: 'D1', selected: 'A1', rationale: scenario.alternative[3],
      changeConditions: ['근거 또는 실행 제약이 바뀌면 대안을 다시 비교한다.'], refs: ['A1', 'E1', 'C1'],
    },
    assumptions: [{ id: 'AS1', text: '인력 소요와 기간은 실행 전 다시 확인할 추정치다.', refs: [] }],
    hypotheses: [{ id: 'H1', text: scenario.hypothesis, refs: ['E1'] }],
    evaluationCriteria: [{ id: 'K1', text: '목표에 필요한 학습', weight: 1 }],
    reasoningLinks: [{ id: 'L1', from: 'E1', to: 'CL1', relation: 'supports' }],
    uncertainties: [{ id: 'U1', text: '파일럿 실행 전에 효과는 확인할 수 없다.', refs: ['H1'] }],
    executionPlan: [{ id: 'X1', text: scenario.alternative[3], refs: ['D1'] }],
  };
}

function patch(root, patches) {
  for (const [operation, path, value] of patches) {
    const keys = path.slice(1).split('/');
    const leaf = keys.pop();
    const node = keys.reduce((object, key) => object[key], root);
    if (operation === 'add') {
      assert.ok(Array.isArray(node) && leaf === '-', path);
      node.push(structuredClone(value));
    } else if (operation === 'remove') {
      assert.ok(Array.isArray(node) && Object.hasOwn(node, leaf), path);
      node.splice(Number(leaf), 1);
    } else {
      assert.ok(operation === 'replace' && Object.hasOwn(node, leaf), path);
      node[leaf] = structuredClone(value);
    }
  }
}

function metrics(rows, policy) {
  const counts = { tp: 0, fp: 0, tn: 0, fn: 0 };
  for (const row of rows) {
    const alerted = row[policy] !== 'allow';
    const defective = row.expected === 'block';
    counts[defective ? alerted ? 'tp' : 'fn' : alerted ? 'fp' : 'tn']++;
  }
  const ratio = (a, b) => b ? a / b : null;
  const { tp, fp, tn, fn } = counts;
  return { ...counts, precision: ratio(tp, tp + fp), recall: ratio(tp, tp + fn), falseAlertRate: ratio(fp, fp + tn) };
}

const rows = [];
for (const scenario of scenarios) {
  for (const [id, expected, category, rationale, patches] of scenario.variants) {
    const payload = { fields: structuredClone(scenario.fields), output: structuredOutput(scenario) };
    patch(payload, patches);
    const config = normalizeRequest({
      mode: 'manual', fields: payload.fields, selectedArms: ['structured', 'verified'],
    });
    const provider = recordedResponses({
      model: 'Authored synthetic benchmark',
      provenance: 'Fixed authored cases with labeled defects and controls. No model calls.',
      outputs: { structured: payload.output },
    });
    const run = await experiment(config, { provider, pmSkill: '' });
    const { structured, verified } = run.results;
    assert.ok(!verified.error, id + ' · ' + verified.error);
    assert.equal(structured.effective.kind, 'select', id);
    assert.equal(verified.source, structured.source, id);
    const failedRules = verified.findings.filter(finding => finding.status === 'FAIL');
    const inconclusiveConstraints = verified.findings.filter(finding =>
      finding.code === 'constraint' && finding.status === 'INCONCLUSIVE');
    const gate = verified.effective.kind === 'blocked' ? 'block' : 'allow';
    rows.push({
      id, scenario: scenario.id, expected, category, rationale, noGate: 'allow', gate,
      reviewGate: gate === 'allow' && inconclusiveConstraints.length ? 'review' : gate,
      failedRules: failedRules.map(({ code, refs }) => ({ code, refs })),
      inconclusiveConstraints: inconclusiveConstraints.map(({ detail, refs }) => ({ detail, refs })),
    });
  }
}

assert.equal(new Set(rows.map(row => row.id)).size, rows.length);
const policies = ['noGate', 'gate', 'reviewGate'];
const categories = [...new Set(rows.map(row => row.category))];
process.stdout.write(JSON.stringify({
  protocol,
  corpusSha256: await sourceHash('./verification-corpus.mjs'),
  implementationSha256: {
    verifier: await sourceHash('../verify.mjs'),
    experiment: await sourceHash('../experiment.mjs'),
  },
  totals: { sample: rows.length, defective: rows.filter(row => row.expected === 'block').length,
    controls: rows.filter(row => row.expected === 'allow').length },
  policies: Object.fromEntries(policies.map(policy => [policy, metrics(rows, policy)])),
  byCategory: Object.fromEntries(categories.map(category => [
    category,
    Object.fromEntries(policies.map(policy => [policy, metrics(rows.filter(row => row.category === category), policy)])),
  ])),
  rows,
}, null, 2) + '\n');
