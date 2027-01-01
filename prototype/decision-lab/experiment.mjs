import { createHash, randomInt, randomUUID } from 'node:crypto';
import { cases } from './cases.mjs';
import { messagesFor, parseOutput } from './contract.mjs';
import { fixtureOutput } from './fixtures.mjs';
import { inspect } from './verify.mjs';

const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const protocol = 'decision-lab-v1';

export async function experiment(config, { provider, pmSkill, prior = [] }) {
  const started = performance.now();
  const example = cases.find(item => item.id === config.caseId);
  const id = randomUUID();
  const startedAt = new Date().toISOString();
  const settings = config.mode === 'fixture' ? { provider: 'fixture', model: null } : provider.settings;
  const generationArms = [...new Set(config.selectedArms.map(arm => arm === 'verified' ? 'structured' : arm))];
  if (config.mode === 'live') {
    for (let index = generationArms.length - 1; index > 0; index--) {
      const swap = randomInt(index + 1);
      [generationArms[index], generationArms[swap]] = [generationArms[swap], generationArms[index]];
    }
  }
  const fingerprint = hash([protocol, config.input, settings, provider?.cohort ?? null,
    ['narrative', 'pm', 'structured'].map(arm => messagesFor(arm, config.input, pmSkill))]);

  const generations = Object.create(null);
  for (const arm of generationArms) {
    const structured = arm === 'structured';
    const messages = config.mode === 'fixture' ? null : messagesFor(arm, config.input, pmSkill);
    const began = performance.now();
    const reply = config.mode === 'fixture'
      ? { raw: JSON.stringify(fixtureOutput(example, config.input, structured)), model: null }
      : await provider.generate(messages, arm);
    const generation = { ...reply, messages: config.mode === 'manual' ? null : messages,
      ...(config.mode === 'manual' ? { referenceMessages: messages } : {}), durationMs: config.mode === 'manual' ? null : performance.now() - began };
    if (!generation.error) {
      try {
        generation.output = parseOutput(generation.raw, structured);
      } catch (error) {
        generation.error = error instanceof SyntaxError ? '모델 응답 JSON 파싱 실패' :
          '출력 계약 불일치 (' + error.message + ')';
      }
    }
    generations[arm] = generation;
  }

  const results = {};
  for (const arm of config.selectedArms) {
    const source = arm === 'verified' ? 'structured' : arm;
    const generation = generations[source];
    if (generation.error) {
      results[arm] = { source, error: generation.error };
      continue;
    }
    const beginInspection = performance.now();
    const { findings, scores, metrics, suggested } = inspect(config.input, generation.output, source === 'structured');
    const verificationMs = performance.now() - beginInspection;
    const held = arm === 'verified' && suggested.kind === 'select' && metrics.failedRules > 0;
    const effective = held ? { kind: 'blocked', key: null } : suggested;
    const previous = config.mode === 'manual' ? [] : prior.filter(run => {
      const previousGeneration = run.generations[source];
      return run.fingerprint === fingerprint && run.results[arm]?.effective &&
        previousGeneration?.model === generation.model && previousGeneration?.routedProvider === generation.routedProvider;
    });
    const identical = previous.filter(run => {
      const other = run.results[arm].effective;
      return other.kind === effective.kind && other.key === effective.key;
    }).length;
    const state = source === 'structured' ? {
      ...config.input, ...generation.output,
      validationResults: arm === 'verified' ? findings : [],
    } : null;
    results[arm] = { source, findings, scores, metrics, suggested, effective, state, verificationMs,
      consistency: { matches: identical, comparisons: previous.length } };
  }

  return {
    id, protocol, fingerprint, config, settings, startedAt, endedAt: new Date().toISOString(),
    elapsedMs: performance.now() - started, generationArms, generations, results, provenance: provider?.provenance ?? null,
  };
}
