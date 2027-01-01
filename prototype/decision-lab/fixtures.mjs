// Fixed scenarios exercise the trace and checker without making a model call.
export function fixtureOutput(example, input, structured) {
  const evidence = input.evidence.map(item => item.id);
  const constraint = input.constraints.find(item => item.metric);
  const scoreRationale = '시연용 평점 · 사전에 작성한 사례 값';
  const alternatives = example.options.map(([key, title, approach, value, learning, feasibility], index) => {
    const id = 'A' + (index + 1);
    return {
      id, key, title, approach, rationale: title + '의 학습 범위와 투입 규모를 비교한다.',
      refs: evidence,
      values: [{ metric: constraint.metric, unit: constraint.unit, value, refs: structured ? ['AS1'] : [] }],
      ...(structured ? { ratings: [
        { criterion: 'K1', score: learning, rationale: scoreRationale, refs: evidence },
        { criterion: 'K2', score: feasibility, rationale: scoreRationale, refs: ['AS1'] },
      ] } : {}),
    };
  });
  const picked = alternatives.find(alt => alt.key === example.pick);
  const rationale = picked
    ? picked.title + '을 우선 검토한다. 예상 투입과 검증 가능한 학습 범위를 함께 고려했다.'
    : '관찰이 한 건뿐이므로 출시 결정을 보류한다. 인터뷰 이후 수동 시범 운영을 판단한다.';
  const changeConditions = [
    example.feedbackGroup === 'reminder' ? '대조군 실험에서 노쇼 지표가 악화되면 알림 방식을 바꾼다.' :
      '근거가 추가되거나 비용과 일정이 가정을 벗어나면 후보를 다시 비교한다.',
  ];
  const decision = { id: 'D1', selected: picked?.id ?? null, rationale, changeConditions, refs: evidence };
  const claims = input.evidence.map(({ id, text }, index) => ({ id: 'CL' + (index + 1), text, kind: 'fact', refs: [id] }));
  claims.push({ id: 'CL9', text: '실행 투입은 계획 단계의 추정치다.', kind: 'inference',
    refs: structured ? ['AS1'] : [] });
  if (!structured) {
    return {
      plan: [
        input.problems[0].text, rationale,
        '대안\n' + alternatives.map(alt => '• ' + alt.title + ' — ' + alt.rationale).join('\n'),
        '근거\n' + input.evidence.map(item => '[' + item.id + '] ' + item.text).join('\n'),
        '다시 판단할 조건\n' + changeConditions.join('\n'),
        '다음 검증\n제약과 예상 투입을 담당자와 확인하고 같은 입력으로 비교한다.',
      ].join('\n\n'),
      alternatives, claims, decision,
    };
  }
  if (example.id === 'conflicts') {
    claims.push({ id: 'CL10', text: '고객 95%가 조기 출시를 원한다.', kind: 'fact', refs: ['E999'] });
    claims.push({ id: 'CL11', text: '파일럿을 생략해도 학습량이 같다.', kind: 'fact', refs: ['H1', 'E1'] });
  }
  return {
    alternatives, claims, decision,
    assumptions: [{ id: 'AS1', text: '대안별 투입 수치는 시연용 추정값이다.', refs: [] }],
    hypotheses: [{ id: 'H1', text: '가장 작은 비교 실험으로 다음 전략을 선택할 근거를 확보할 수 있다.', refs: evidence }],
    evaluationCriteria: [
      { id: 'K1', text: '학습 가치', weight: 2 },
      { id: 'K2', text: '실행 가능성', weight: 1 },
    ],
    reasoningLinks: [{ id: 'L1', from: evidence[0], to: 'H1', relation: 'supports' }],
    uncertainties: [{ id: 'U1', text: '실제 투입과 효과는 후속 검증에서 측정한다.', refs: ['AS1', 'H1'] }],
    executionPlan: [{ id: 'X1', text: '계획의 제약과 추정치를 담당자와 확인하고 같은 입력으로 비교 실험을 반복한다.', refs: ['D1', 'U1'] }],
  };
}
