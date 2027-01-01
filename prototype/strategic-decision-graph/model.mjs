export const schema = 'strategic-decision-graph/1';
export const nodeTypes = [
  'goal', 'problem', 'observation', 'evidence', 'premise', 'hypothesis', 'uncertainty',
  'alternative', 'criterion', 'constraint', 'decision', 'requirement', 'falsifier', 'experiment', 'result',
];
export const arms = {
  A: 'generic-llm-narrative', B: 'agenxy-planning-workflow',
  C: 'structured-decision-state', D: 'independent-verifier-and-decider',
};
export const dependencyEdges = new Set(['depends_on', 'supported_by', 'evaluated_against', 'constrained_by', 'required_by', 'derived_from']);

export function newComparison({ taskId, input, sourceRevision, configuration, rubric, runs = [] }) {
  if (!taskId || !sourceRevision || !input || !rubric || !configuration) throw Error('비교 실험 입력이 불완전합니다.');
  const seen = new Set();
  for (const run of runs) {
    if (!Object.hasOwn(arms, run.arm) || !run.id || seen.has(run.id) ||
        !run.implementation || !run.startedAt || !Object.hasOwn(run, 'result')) throw Error('비교군 실행 레코드가 올바르지 않습니다.');
    seen.add(run.id);
  }
  return { schema: 'strategic-decision-comparison/1', taskId, input, sourceRevision, configuration, rubric, arms, runs };
}
