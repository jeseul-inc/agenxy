import { readFile } from 'node:fs/promises';
import { cases, inputFields } from './cases.mjs';
import { normalizeRequest } from './contract.mjs';
import { recordedResponses } from './provider.mjs';
import { experiment } from './experiment.mjs';
import { readyStore, saveRun } from './storage.mjs';

const pmSkill = await readFile(new URL('../../agents/specialists/product-manager/SKILL.md', import.meta.url), 'utf8');
const source = process.argv[2];
if (!source) throw new Error('사용법: node replay.mjs <관찰 JSON 경로>');
const batch = JSON.parse(await readFile(source, 'utf8'));
await readyStore();

for (const observation of batch.observations) {
  const example = cases.find(item => item.id === observation.caseId);
  if (!example) throw new Error('알 수 없는 사례: ' + observation.caseId);
  const fields = Object.fromEntries(inputFields.map(field => [field, example[field]]));
  const config = normalizeRequest({ mode: 'manual', caseId: example.id, fields,
    selectedArms: ['narrative', 'pm', 'structured', 'verified'] });
  const provider = recordedResponses({ ...batch, outputs: observation.outputs });
  const run = await experiment(config, { provider, pmSkill });
  await saveRun(run);
  const summary = Object.fromEntries(Object.entries(run.results).map(([arm, result]) => [arm,
    result.error ?? {
      decision: result.effective, gaps: [result.metrics.claimGaps, result.metrics.claimCount],
      failedRules: result.metrics.failedRules, constraints: result.metrics.constraints,
      alternatives: result.metrics.alternativeCount, approaches: result.metrics.approachCount,
      ruleFailures: result.findings.filter(f => f.status === 'FAIL').map(f => f.code),
    },
  ]));
  console.log(JSON.stringify({ caseId: observation.caseId, runId: run.id, results: summary }));
  if (Object.values(run.results).some(result => result.error)) process.exitCode = 1;
}
