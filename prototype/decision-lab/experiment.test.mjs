import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { cases, inputFields } from './cases.mjs';
import { normalizeRequest, parseOutput } from './contract.mjs';
import { experiment } from './experiment.mjs';
import { fixtureOutput } from './fixtures.mjs';
import { recordedResponses } from './provider.mjs';
import { inspect } from './verify.mjs';

const pmSkill = 'Test PM prompt';
const selectedArms = ['narrative', 'pm', 'structured', 'verified'];
const requestFor = (example, mode = 'fixture') => ({
  mode, caseId: example.id, selectedArms,
  fields: Object.fromEntries(inputFields.map(field => [field, example[field]])),
});
const find = (result, code) => result.findings.find(item => item.code === code);

test('all six synthetic cases produce contract-valid results without a provider', async () => {
  assert.equal(cases.length, 6);
  for (const example of cases) {
    const config = normalizeRequest(requestFor(example));
    const run = await experiment(config, { pmSkill });
    assert.deepEqual(Object.keys(run.results), selectedArms);
    for (const result of Object.values(run.results)) assert.ok(!result.error, result.error);
    assert.equal(run.generations.pm.raw, run.generations.narrative.raw, 'fixtures exercise both displays with the same data');
    assert.equal(run.results.verified.source, 'structured');
    assert.equal(run.results.structured.state.validationResults.length, 0);
    assert.ok(run.results.verified.state.validationResults.length);
    assert.equal(run.generations.structured.model, null);
  }
});

test('fault injection detects missing references, fact/hypothesis mixing and inconsistent bounds', async () => {
  const config = normalizeRequest(requestFor(cases.find(item => item.id === 'conflicts')));
  const run = await experiment(config, { pmSkill });
  const raw = run.results.structured;
  const verified = run.results.verified;
  assert.deepEqual(raw.metrics, verified.metrics);
  assert.equal(raw.effective.kind, 'select');
  assert.equal(verified.effective.kind, 'blocked');
  assert.equal(raw.metrics.failedRules, 5);
  assert.deepEqual(find(verified, 'references').refs, ['E999']);
  assert.deepEqual(find(verified, 'facts-without-evidence').refs, ['CL10']);
  assert.deepEqual(find(verified, 'fact-hypothesis').refs, ['CL11']);
  assert.deepEqual(find(verified, 'contradiction').refs, ['C1', 'C2']);
  assert.equal(find(verified, 'semantic').status, 'NOT_CHECKED');
  assert.ok(verified.scores.every(score => score.eligible === 'FAIL'));
});

test('inconsistent references and duplicate IDs are detected without inventing missing scores', () => {
  const example = cases[0];
  const { input } = normalizeRequest(requestFor(example));
  const output = fixtureOutput(example, input, true);
  output.executionPlan[0].id = input.objective.id;
  output.alternatives[0].ratings.pop();
  output.reasoningLinks[0].from = 'absent-node';
  const result = inspect(input, output, true);
  assert.equal(find(result, 'ids').status, 'FAIL');
  assert.equal(find(result, 'references').status, 'FAIL');
  assert.equal(find(result, 'criteria').status, 'FAIL');
  assert.deepEqual(result.scores, []);
});

test('unknown constraint support is distinct from a failed constraint and model hold', () => {
  const example = cases.find(item => item.id === 'creative');
  const { input } = normalizeRequest(requestFor(example));
  const output = fixtureOutput(example, input, true);
  const result = inspect(input, output, true);
  assert.equal(result.metrics.constraints, 'INCONCLUSIVE');
  assert.equal(result.scores[0].eligible, 'INCONCLUSIVE');
  assert.equal(result.metrics.failedRules, 0);
  output.decision.selected = null;
  assert.equal(inspect(input, output, true).metrics.constraints, 'NOT_CHECKED');
});

test('counterevidence changes the fixture, while matched repetition uses a single cohort', async () => {
  const prior = normalizeRequest(requestFor(cases.find(item => item.id === 'prior')));
  const updated = normalizeRequest(requestFor(cases.find(item => item.id === 'updated')));
  const before = await experiment(prior, { pmSkill });
  const repeat = await experiment(prior, { pmSkill, prior: [before] });
  const after = await experiment(updated, { pmSkill, prior: [before] });
  assert.deepEqual(repeat.results.verified.consistency, { matches: 1, comparisons: 1 });
  assert.deepEqual(after.results.verified.consistency, { matches: 0, comparisons: 0 });
  assert.equal(before.results.verified.effective.key, 'day-before');
  assert.equal(after.results.verified.effective.key, 'control-test');
});

test('live provider gets one call for both structured arms and errors do not trigger fixtures', async () => {
  const example = cases[0];
  const config = normalizeRequest(requestFor(example, 'live'));
  const calls = [];
  const provider = {
    settings: { provider: 'test-double', model: 'test' },
    async generate(messages, arm) {
      calls.push(arm);
      assert.equal(messages[1].content, JSON.stringify(config.input));
      if (arm === 'pm') return { error: 'provider unavailable' };
      return { raw: JSON.stringify(fixtureOutput(example, config.input, arm === 'structured')), model: 'test' };
    },
  };
  const run = await experiment(config, { provider, pmSkill });
  assert.equal(calls.length, 3);
  assert.ok(calls.includes('structured'));
  assert.equal(run.results.pm.error, 'provider unavailable');
  assert.ok(run.results.verified.effective);
});

test('manual recordings preserve provenance and have no generation telemetry or repetition estimate', async () => {
  const batch = JSON.parse(await readFile(new URL('./research/codex-observations.json', import.meta.url), 'utf8'));
  for (const observation of batch.observations) {
    const example = cases.find(item => item.id === observation.caseId);
    const config = normalizeRequest(requestFor(example, 'manual'));
    const provider = recordedResponses({ ...batch, outputs: observation.outputs });
    const run = await experiment(config, { provider, pmSkill });
    assert.deepEqual(Object.keys(run.results), selectedArms);
    assert.equal(run.provenance, batch.provenance);
    assert.equal(run.generations.structured.durationMs, null);
    assert.equal(run.generations.structured.messages, null);
    assert.ok(run.generations.structured.referenceMessages);
    for (const result of Object.values(run.results)) {
      assert.ok(result.effective);
      assert.equal(result.metrics.claimGaps, 0);
      assert.deepEqual(result.consistency, { matches: 0, comparisons: 0 });
    }
  }
});

test('invalid configuration and malformed responses are rejected', () => {
  const source = requestFor(cases[0], 'live');
  assert.throws(() => normalizeRequest({ ...source, fields: { ...source.fields, constraints: '지표 | >= | 없음 | 일' } }), /수치 제약/);
  assert.throws(() => normalizeRequest({ ...source, selectedArms: ['constructor'] }), /비교군/);
  assert.throws(() => parseOutput('{"decision":{}}', true), /output/);
  assert.throws(() => recordedResponses({ outputs: {} }), /작성 모델/);
});
