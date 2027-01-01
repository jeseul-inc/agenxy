const metricKey = ({ metric, unit }) => JSON.stringify([metric, unit]);
const compare = {
  '<=': (actual, limit) => actual <= limit,
  '>=': (actual, limit) => actual >= limit,
  '=': (actual, limit) => actual === limit,
};

function result(code, status, detail, remedy, refs = []) {
  return { code, status, detail, remedy, refs };
}

function constraintCheck(alternative, constraint) {
  if (!alternative) return 'NOT_CHECKED';
  if (!constraint.metric) return 'INCONCLUSIVE';
  const values = alternative.values.filter(value => metricKey(value) === metricKey(constraint));
  if (values.length !== 1) return 'INCONCLUSIVE';
  return compare[constraint.operator](values[0].value, constraint.value) ? 'PASS' : 'FAIL';
}

function conflictingConstraints(constraints) {
  const bounds = new Map();
  for (const entry of constraints.filter(c => c.metric)) {
    const key = metricKey(entry);
    const range = bounds.get(key) ?? { min: -Infinity, max: Infinity, ids: [] };
    if (entry.operator !== '<=') range.min = Math.max(range.min, entry.value);
    if (entry.operator !== '>=') range.max = Math.min(range.max, entry.value);
    range.ids.push(entry.id);
    bounds.set(key, range);
  }
  return [...bounds.values()].filter(range => range.min > range.max).flatMap(range => range.ids);
}

export function inspect(input, output, structured) {
  const { alternatives, claims, decision } = output;
  const nodes = [
    input.context, input.objective, ...input.problems, ...input.evidence, ...input.constraints,
    ...alternatives, ...claims, decision,
    ...['assumptions', 'hypotheses', 'evaluationCriteria', 'uncertainties', 'executionPlan']
      .flatMap(key => output[key] ?? []),
  ];
  const nodeIds = new Set(nodes.map(node => node.id));
  const idCounts = new Map();
  for (const { id } of [...nodes, ...(output.reasoningLinks ?? [])]) {
    idCounts.set(id, (idCounts.get(id) ?? 0) + 1);
  }
  const duplicateIds = [...idCounts].filter(([, count]) => count > 1).map(([id]) => id);
  const duplicateKeys = new Set(alternatives.map(alt => alt.key)).size < alternatives.length;
  const unknownRefs = new Set();
  const checkRefs = (refs, valid = nodeIds) => {
    for (const id of refs) if (!valid.has(id)) unknownRefs.add(id);
  };
  for (const node of nodes) checkRefs(node.refs ?? []);
  const criteria = output.evaluationCriteria ?? [];
  const criteriaIds = new Set(criteria.map(c => c.id));
  for (const alt of alternatives) {
    for (const value of alt.values) checkRefs(value.refs);
    for (const rating of alt.ratings ?? []) {
      checkRefs(rating.refs);
      checkRefs([rating.criterion], criteriaIds);
    }
  }
  for (const edge of output.reasoningLinks ?? []) checkRefs([edge.from, edge.to]);
  if (decision.selected !== null) checkRefs([decision.selected], new Set(alternatives.map(alt => alt.id)));

  const supplied = new Set(input.evidence.map(e => e.id));
  const tentative = new Set([
    ...(output.assumptions ?? []).map(node => node.id),
    ...(output.hypotheses ?? []).map(node => node.id),
    ...claims.filter(claim => claim.kind === 'hypothesis').map(claim => claim.id),
  ]);
  const major = claims.filter(claim => claim.kind !== 'hypothesis');
  const gaps = major.filter(claim => !claim.refs.some(id => supplied.has(id)));
  const unsupportedFacts = gaps.filter(claim => claim.kind === 'fact').map(claim => claim.id);
  const mixed = claims.filter(claim => claim.kind === 'fact' && claim.refs.some(id => tentative.has(id))).map(claim => claim.id);
  const conflict = conflictingConstraints(input.constraints);
  const selected = alternatives.find(alt => alt.id === decision.selected);
  const checks = input.constraints.map(constraint => {
    const status = constraintCheck(selected, constraint);
    return result('constraint', status, constraint.text,
      status === 'FAIL' ? '제약을 충족하는 후보를 선택하거나 제약을 재협의하세요.' :
        status === 'INCONCLUSIVE' ? '같은 단위의 대안 수치와 출처를 확보하거나 정성 제약을 검토하세요.' : '',
      [constraint.id, ...(selected ? [selected.id] : [])]);
  });
  const missingRatings = structured && (!criteria.length ||
    alternatives.some(alt => criteria.some(criterion =>
      alt.ratings.filter(rating => rating.criterion === criterion.id).length !== 1)));

  let nextFinding = 0;
  const findings = [
    result('ids', duplicateIds.length || duplicateKeys ? 'FAIL' : 'PASS', '레코드 ID 및 대안 키의 유일성',
      '중복 ID나 키를 바꾸고 참조를 갱신하세요.', duplicateIds),
    result('references', unknownRefs.size ? 'FAIL' : 'PASS', '참조 대상의 존재와 선택·기준 참조 타입',
      '입력 및 출력에 있는 올바른 대상 ID로 연결하세요.', [...unknownRefs]),
    result('claim-coverage', gaps.length ? 'INCONCLUSIVE' : major.length ? 'PASS' : 'NOT_CHECKED',
      '주요 주장에 대한 제공 근거 직접 연결', '근거를 연결하거나 미검증 추론으로 남기세요.', gaps.map(c => c.id)),
    result('facts-without-evidence', unsupportedFacts.length ? 'FAIL' : 'PASS', '사실로 분류된 주장에 대한 제공 근거',
      '해당 사실의 출처를 추가하거나 가설로 표시하세요.', unsupportedFacts),
    result('fact-hypothesis', mixed.length ? 'FAIL' : 'PASS', '사실에 가설 또는 가정을 직접 인용했는지 확인',
      '관측 사실과 그 사실을 바탕으로 한 가설을 별도 기록하세요.', mixed),
    result('contradiction', conflict.length ? 'FAIL' : input.constraints.some(c => c.metric) ? 'PASS' : 'NOT_CHECKED',
      '같은 지표와 단위의 수치 제약 충돌', '상충하는 상한과 하한을 이해관계자와 재협의하세요.', conflict),
    result('alternatives', alternatives.length >= 2 ? 'PASS' : 'FAIL', '비교 대안 2개 이상',
      '서로 다른 대안을 두 개 이상 작성하세요.'),
    result('criteria', structured ? missingRatings ? 'FAIL' : 'PASS' : 'NOT_CHECKED', '기준 및 대안별 평가표 완결성',
      '모든 대안에 기준별 평점을 하나씩 작성하세요.'),
    ...checks,
    result('semantic', 'NOT_CHECKED', '의미 검증 · 근거의 실제 지지, 확정 표현, 논리적 비약, 수치 출처와 계산',
      '원자료 및 문맥을 바탕으로 독립 전문가가 검토하세요.'),
  ].map(finding => {
    let id;
    do { id = 'LAB-V' + ++nextFinding; } while (idCounts.has(id));
    return { id, method: finding.code === 'semantic' ? 'expert' : 'rule', ...finding };
  });

  const scores = !structured || missingRatings || duplicateIds.length || duplicateKeys ||
    alternatives.some(alt => alt.ratings.some(rating => !criteriaIds.has(rating.criterion))) ? [] :
    alternatives.map(alt => {
      const total = criteria.reduce((sum, criterion) => sum + criterion.weight, 0);
      const score = criteria.reduce((sum, criterion) =>
        sum + alt.ratings.find(rating => rating.criterion === criterion.id).score * criterion.weight, 0) / total;
      const statuses = input.constraints.map(c => constraintCheck(alt, c));
      const eligible = conflict.length || statuses.includes('FAIL') ? 'FAIL' :
        statuses.includes('INCONCLUSIVE') ? 'INCONCLUSIVE' : 'PASS';
      return { id: alt.id, key: alt.key, score, eligible };
    }).sort((a, b) => b.score - a.score);

  const failedRules = findings.filter(finding => finding.status === 'FAIL').length;
  const constraintStatuses = checks.map(check => check.status);
  return {
    findings, scores,
    metrics: {
      claimCount: major.length,
      claimGaps: gaps.length,
      evidenceGapRate: major.length ? gaps.length / major.length : null,
      failedRules,
      alternativeCount: alternatives.length,
      approachCount: new Set(alternatives.map(alt => alt.approach.trim().normalize('NFKC').toLowerCase())).size,
      constraints: constraintStatuses.includes('FAIL') ? 'FAIL' :
        constraintStatuses.includes('INCONCLUSIVE') ? 'INCONCLUSIVE' :
          constraintStatuses.includes('PASS') ? 'PASS' : 'NOT_CHECKED',
    },
    suggested: decision.selected === null ? { kind: 'hold', key: null } :
      { kind: 'select', key: selected?.key ?? null },
  };
}
