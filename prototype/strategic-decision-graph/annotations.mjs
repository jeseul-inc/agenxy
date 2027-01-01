// Anchors for prose whose meaning cannot safely be inferred from Markdown layout.
export function annotate({ docByKey, nodes, id, put, edge }) {
  function add(document, key, type, name, pattern, props = {}) {
    const doc = docByKey.get(document);
    const at = doc?.lines.findIndex(line => pattern.test(line)) + 1;
    if (!at) return null;
    return put(doc, key, type, name, doc.lines[at - 1].trim(), at, props);
  }
  function connect(document, fromId, type, toId, pattern, props = {}) {
    const doc = docByKey.get(document);
    const at = doc?.lines.findIndex(line => pattern.test(line)) + 1;
    if (at && nodes.has(fromId) && nodes.has(toId)) edge(doc, fromId, type, toId, at, props);
  }

  const goal = add('engine', 'goal:local-runtime', 'goal', '로컬에서 24시간 회사 운영', /^- \*\*minor\(2\.0\.0\)/);
  add('engine', 'criterion:ai-eval', 'criterion', 'AI 부록 · 평가와 가드레일', /^- \*\*AI 부록\(R6\)/);
  const requirement = add('engine', 'requirement:owner-approval', 'requirement', '사람 승인이 필요한 지점에서 중단', /^- \*\*"회사"의 엔진 조건/);
  const problem = add('redesign', 'problem:context-loss', 'problem', '위임 단계마다 끊기는 컨텍스트', /^> .*B1 이 짚은 병목/);
  const premise = add('redesign', 'premise:python-reference', 'premise', 'Python에서 LangGraph 원본을 참조 구현으로 사용 가능',
    /^> - \*\*결정 1 · 13\*\* — Python/);
  const assumption = add('engine', 'premise:history-budget', 'premise', '메시지 창의 60%를 주입 기준으로 추정',
    /^- \*\*부작용:\*\* 오래된 맥락/, { status: 'unchecked' });
  const result = add('engine', 'result:m12-three-handoffs', 'result', 'M12 · handoff 3회의 창 대비 이력',
    /^\| 3 \| 4 \| 234,886/, { metric: '창 대비 주입 이력', unit: '%' });
  const measured = result && nodes.get(result);
  if (measured) measured.attrs.value = Number(measured.text.match(/([\d.]+)%\s*\|$/)?.[1]);
  const observation = add('engine', 'observation:m12-scope', 'observation', 'M12 관측 범위는 과제 하나와 각 1회',
    /^- 한계: 과제 1종/);
  const constraint = add('engine', 'constraint:history-budget', 'constraint', '이력 전량 주입 전환점',
    /^- \*\*채택:\*\* ⓓ \(`FULL_HISTORY_SHARE = /, { metric: '창 대비 주입 이력', unit: '%', operator: '<=' });
  const cap = constraint && nodes.get(constraint);
  if (cap) cap.attrs.limit = Number(cap.text.match(/FULL_HISTORY_SHARE = ([\d.]+)/)?.[1]) * 100;

  connect('engine', 'v2.0.0#I12', 'depends_on', assumption, /^- \*\*부작용:\*\* 오래된 맥락/);
  connect('engine', 'v2.0.0#I12', 'constrained_by', constraint, /^- \*\*채택:\*\* ⓓ \(`FULL_HISTORY_SHARE = /);
  connect('engine', 'v2.0.0#I12', 'observed_result', result, /^- \*\*M12 결과 /);
  connect('engine', result, 'observed_in', 'v2.0.0#M12', /^\| 3 \| 4 \| 234,886/);
  connect('engine', result, 'evaluated_against', constraint, /^- 결론: 60% 기준\(I12\)/);
  connect('engine', result, 'limited_by', observation, /^- 한계: 과제 1종/);
  connect('engine', 'v2.0.0#I17', 'required_by', requirement, /^- \*\*선택 근거:\*\* 결정 19 표\(승인 카드/);
  connect('engine', 'v2.0.0#I3', 'evaluated_against', 'v2.0.0#C3', /^C3\s+Given/);
  connect('engine', 'v2.0.0#I3', 'depends_on', premise, /^- \*\*선택 근거:\*\* 결정 19\(LangGraph/, {
    origin: 'inferred', status: 'unchecked', reason: 'Codex가 Python 참조 구현 가능성을 I3의 전제로 해석했다. 원문에는 이 간선이 직접 선언되지 않았다.',
  });
  connect('engine', 'v2.0.0#I1', 'depends_on', premise, /^- \*\*선택 근거:\*\* 결정 1\(TS\/Node/);
  connect('engine', 'v2.0.0#I4', 'addresses', problem, /^- \*\*기각 이유:\*\* ⓐ — 3단 spawn/);
  connect('engine', 'v2.0.0#I3', 'supports_goal', goal, /^- \*\*minor\(2\.0\.0\)/, {
    origin: 'inferred', status: 'unchecked', reason: '연구자가 엔진 구성 선택을 PRD 상위 목표와 연결했다.',
  });
  connect('engine', 'v2.0.0#I3', 'depends_on', 'v2.0.0#I1', /^- \*\*선택 근거:\*\* 결정 1\(TS\/Node/, {
    origin: 'inferred', status: 'unchecked', reason: 'Python 채택을 전제로 한 엔진 구현 방식이라는 연구자 해석.',
  });

  const raw = add('demand', 'decision:raw-no-go', 'decision', '원시 수요 시뮬레이션 사용 보류', /^- \*\*raw = NO-GO/);
  const marketGoal = add('demand', 'goal:predict-paid-demand', 'goal', '실제 결제 전환 예측 가능성 확인', /^\*\*Q\. "시뮬레이션/);
  const marketHypothesis = add('demand', 'H9', 'hypothesis', '캘리브레이션으로 예측이 회복될 수 있다',
    /^- \*\*부분 지지:\*\* H9/, { sourceId: 'H9', status: 'partial' });
  const marketUncertainty = add('demand', 'uncertainty:small-n', 'uncertainty', 'N=14로 효과 크기 추정에 한계',
    /^- \*\*N=14 저검정력/);
  const conditional = add('demand', 'decision:calibrated-conditional', 'decision', '보정 시뮬레이션은 조건부 도입',
    /^- \*\*캘리브레이션-증강 = 조건부/);
  connect('demand', 'demand-260712#C7:result', 'reassesses', 'demand-260712#C6:result', /^4\. \*\*과학적 자기교정/);
  connect('demand', raw, 'supported_by', 'demand-260712#C7:result', /^8 사이클로 확립/);
  connect('demand', conditional, 'depends_on', marketHypothesis, /^- \*\*캘리브레이션-증강 = 조건부/);
  connect('demand', conditional, 'limited_by', marketUncertainty, /^- \*\*N=14 저검정력/);
  connect('demand', conditional, 'observed_result', 'demand-260712#C8:result', /^- \*\*캘리브레이션-증강 = 조건부/);
  connect('demand', raw, 'supports_goal', marketGoal, /^\*\*Q\. "시뮬레이션/, { origin: 'inferred', status: 'unchecked' });

  add('planning', 'problem:single-pipeline', 'problem', '기획 단계가 하나의 파이프라인에 묶임', /^1\. \*\*"기획 단계"/);
  add('research', 'goal:pre-build-research', 'goal', '기능 개발 전 가설 검증', /^- major\(v1\.x\)/);
  connect('research', 'v1.4.3#goal:pre-build-research', 'derived_from', 'demand-260712#C8:result', /^> \*\*근거 dogfood:/);
  add('ontology', 'premise:markdown-first', 'premise', 'Markdown을 지식의 원천으로 사용', /^\| \*\*File-first\*\*/);
  add('ontology', 'criterion:repeatability', 'criterion', '에이전트 간 지식 참조 일관성', /^\| 25 에이전트가 같은 지식/);
  add('insights', 'observation:eval-range', 'observation', 'AI PRD의 허용 답변 범위와 Eval', /^- \*\*결정론 → 확률적/);
}
