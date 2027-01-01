const $ = selector => document.querySelector(selector);
const setup = $('#setup');
const results = $('#results');
const form = $('#setup-form');
const select = $('#case');
const status = $('#status');
const liveRadio = $('[value="live"]');
const mainAction = $('#submit');
const fields = ['title', 'context', 'problem', 'objective', 'constraints', 'evidence'];
const koTime = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'short', timeStyle: 'medium', timeZone: 'Asia/Seoul' });
const modeLabel = { fixture: '합성 시연', live: '실제 모델', manual: '가져온 응답' };
let config;
let history = [];
let activeRun;
let busy = false;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function panel(title, ...children) {
  const node = element('section', null, 'lab-panel');
  if (title) node.append(element('h3', title));
  node.append(...children);
  return node;
}
function badge(text, tone) {
  return element('span', text, 'chip' + (tone ? ' is-' + tone : ''));
}
function verdict(value) {
  return badge(value, { PASS: 'ok', FAIL: 'danger', INCONCLUSIVE: 'warn' }[value]);
}
function report(message, error = false) {
  status.hidden = !message;
  status.textContent = message;
  status.dataset.error = String(error);
}
async function api(path, payload) {
  const response = await fetch(path, payload && {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}
function syncForm() {
  const fixture = form.elements.mode.value === 'fixture';
  const example = config.cases.find(item => item.id === select.value);
  for (const field of fields) form.elements[field].disabled = fixture;
  const manual = form.elements.mode.value === 'manual';
  $('#recording').hidden = !manual;
  for (const name of ['recordedModel', 'provenance', 'outputs']) {
    form.elements[name].disabled = !manual;
    form.elements[name].required = manual;
  }
  $('#mode-help').textContent = fixture
    ? '미리 작성한 합성 응답을 사용합니다. 모델 측정값이 없습니다.'
    : manual ? '작성한 응답을 가져와 로컬에서 검증합니다.' : '입력이 ' + config.model + ' 요청으로 전송됩니다. 합성 또는 공유 가능한 자료를 사용하세요.';
  mainAction.disabled = busy || (fixture && !example);
}
function fillExample() {
  const example = config.cases.find(item => item.id === select.value);
  for (const field of fields) form.elements[field].value = example?.[field] ?? '';
  syncForm();
}
function navTo(id, arm, replace = false) {
  const url = new URL(location.origin);
  if (id) url.searchParams.set('run', id);
  if (arm) url.searchParams.set('arm', arm);
  window.history[replace ? 'replaceState' : 'pushState']({}, '', url);
}
function renderHistory() {
  const list = $('#history');
  list.replaceChildren();
  for (const entry of history) {
    const link = element('a', null, 'lab-history');
    link.href = '/?run=' + entry.id;
    if (entry.id === activeRun?.id) link.setAttribute('aria-current', 'page');
    link.append(element('span', entry.title), element('small',
      modeLabel[entry.mode] + ' · ' + koTime.format(new Date(entry.startedAt)) + (entry.status === 'error' ? ' · 오류' : '')));
    list.append(link);
  }
  if (!history.length) list.append(element('p', '저장된 실행이 없습니다.', 'lab-hint'));
}
async function reloadHistory() {
  history = await api('/api/runs');
  renderHistory();
}
function table(headers, rows, className = '') {
  const wrapper = element('div', null, 'lab-table-wrap');
  const table = element('table', null, 'lab-table ' + className);
  const header = table.createTHead().insertRow();
  for (const name of headers) {
    const th = element('th', name);
    th.scope = 'col';
    header.append(th);
  }
  const body = table.createTBody();
  for (const values of rows) {
    const row = body.insertRow();
    values.forEach((value, index) => {
      const cell = element(index === 0 ? 'th' : 'td');
      if (index === 0) cell.scope = 'row';
      cell.append(value instanceof Node ? value : String(value ?? '—'));
      row.append(cell);
    });
  }
  wrapper.append(table);
  return wrapper;
}
const ms = value => value == null ? '—' : value < 0.1 ? '<0.1 ms' : value.toFixed(value >= 10 ? 0 : 1) + ' ms';
const count = value => value == null ? '—' : value.toLocaleString('ko-KR');
const cost = value => value == null ? '—' : '$' + Number(value.toPrecision(4));
function decisionLabel(outcome, output) {
  if (outcome.kind === 'blocked') return '규칙에 의해 차단';
  if (outcome.kind === 'hold') return '판단 보류';
  return output.alternatives.find(alt => alt.key === outcome.key)?.title ?? '알 수 없는 대안';
}
function records(items, describe = item => item.text) {
  if (!items.length) return element('p', '기록된 항목이 없습니다.', 'lab-hint');
  const list = element('ul', null, 'lab-records');
  for (const item of items) {
    const li = element('li');
    li.append(element('strong', item.id));
    li.append(describe(item));
    if (item.refs?.length) li.append(element('span', '참조 ' + item.refs.join(' · '), 'lab-meta'));
    list.append(li);
  }
  return list;
}
function decisionPanel(output, result) {
  const node = panel('판단 및 변경 조건',
    element('strong', decisionLabel(result.effective, output)),
    element('p', output.decision.rationale));
  node.classList.add('lab-decision');
  node.dataset.kind = result.effective.kind;
  if (result.effective.kind === 'blocked') {
    node.append(element('p', '원래 권고 · ' + decisionLabel(result.suggested, output), 'lab-hint'));
  }
  if (output.decision.changeConditions.length) {
    const conditions = element('ul');
    for (const condition of output.decision.changeConditions) conditions.append(element('li', condition));
    node.append(conditions);
  }
  return node;
}
function comparison(run) {
  const rows = Object.entries(run.results).map(([arm, result]) => {
    const gen = run.generations[result.source];
    const role = element('div', config.arms[arm]);
    if (arm === 'verified') role.append(element('small', '구조화 응답 재사용', 'lab-meta'));
    if (result.error) return [role, element('span', result.error, 'lab-error'), '—', '—', '—', '—', '—',
      count(gen.totalTokens), cost(gen.costUsd), ms(gen.durationMs)];
    const { metrics, consistency } = result;
    const gap = metrics.evidenceGapRate == null ? '—' : Math.round(metrics.evidenceGapRate * 100) + '% (' +
      metrics.claimGaps + '/' + metrics.claimCount + ')';
    return [
      role, decisionLabel(result.effective, gen.output), gap, metrics.failedRules,
      metrics.alternativeCount + ' / ' + metrics.approachCount, verdict(metrics.constraints),
      consistency.comparisons ? consistency.matches + '/' + consistency.comparisons : '—',
      arm === 'verified' && gen.totalTokens != null ? '공유' : count(gen.totalTokens),
      arm === 'verified' && gen.costUsd != null ? '공유' : cost(gen.costUsd),
      arm === 'verified' ? '검사 ' + ms(result.verificationMs) : ms(gen.durationMs),
    ];
  });
  const node = element('section', null, 'lab-group');
  node.append(element('h2', '비교 결과'), panel(null, table(
    ['비교군', '적용된 판단', '근거 누락', '규칙 위반', '대안 / 접근', '수치 제약', '반복 일치', '토큰', '비용', '시간'], rows, 'lab-result'
  ), element('p', '근거 누락은 주요 주장 중 제공 근거 ID를 직접 연결하지 않은 비율입니다. 접근 수와 반복 일치는 응답의 라벨·선택 키를 집계합니다. 수치 제약 검사는 응답에 기재된 값을 비교합니다.', 'lab-hint')));
  return node;
}

function validation(result, arm) {
  const cause = result.findings.filter(f => f.status !== 'PASS');
  const checks = element('div', null, 'lab-checks');
  for (const finding of cause) {
    const check = panel(null, verdict(finding.status), element('p', finding.detail));
    const repair = [finding.refs.join(' · '), finding.remedy].filter(Boolean).join('  /  ');
    if (repair) check.append(element('p', repair, 'lab-hint'));
    checks.append(check);
  }
  const verified = result.findings.filter(finding => finding.status === 'PASS');
  if (verified.length) {
    const detail = element('details', null, 'lab-panel');
    detail.append(element('summary', '규칙 통과 ' + verified.length + '건'),
      records(verified, finding => finding.detail));
    checks.append(detail);
  }
  const note = arm === 'verified'
    ? '위반이 있으면 원래 권고를 보존하고 선택을 차단합니다.'
    : '사후 점검 결과입니다. 이 비교군의 권고에는 적용되지 않습니다.';
  return [element('h2', '독립 규칙 검사'), element('p', note, 'lab-hint'), checks];
}

function structuredTrace(state, scores) {
  const pair = element('div', null, 'lab-units');
  pair.append(
    panel('제공 근거', records(state.evidence)),
    panel('가정 및 가설', records([
      ...state.assumptions.map(item => ({ ...item, text: '가정 · ' + item.text })),
      ...state.hypotheses.map(item => ({ ...item, text: '가설 · ' + item.text })),
    ])),
  );
  const criteria = new Map(state.evaluationCriteria.map(item => [item.id, item]));
  const altRows = state.alternatives.map(alt => {
    const score = scores.find(item => item.id === alt.id);
    const detail = element('div', alt.rationale);
    detail.append(element('span', [alt.approach,
      ...alt.values.map(value => value.metric + ' ' + value.value + ' ' + value.unit +
        (value.refs.length ? ' [' + value.refs.join(', ') + ']' : '')),
      ...alt.refs].join(' · '), 'lab-meta'));
    const ratings = element('div');
    for (const rating of alt.ratings) {
      ratings.append(element('div', (criteria.get(rating.criterion)?.text ?? rating.criterion) + ' ' + rating.score + '/5'),
        element('span', [rating.rationale, ...rating.refs].join(' · '), 'lab-meta'));
    }
    return [alt.title, detail, ratings, score ? score.score.toFixed(2) + ' / 5' : '—',
      score ? verdict(score.eligible) : '—'];
  });
  const secondary = element('div', null, 'lab-units');
  secondary.append(
    panel('불확실성', records(state.uncertainties)),
    panel('후속 검증 및 실행 계획', records(state.executionPlan)),
  );
  const connections = element('details', null, 'lab-panel');
  connections.append(element('summary', '주장 및 연결 기록'),
    records(state.claims, claim => ({ fact: '사실 표기', inference: '추론', hypothesis: '가설' })[claim.kind] + ' · ' + claim.text),
    element('h3', '관계'),
    records(state.reasoningLinks, link =>
      link.from + ' → ' + link.to + ' · ' + ({ supports: '지지', challenges: '반박', depends_on: '의존' })[link.relation]));
  return [pair, panel('대안 비교',
    records(state.evaluationCriteria, item => item.text + ' · 가중치 ' + item.weight),
    table(['대안', '대안별 논거', '기준별 평가', '가중평균', '수치 제약'], altRows),
    element('p', '기록된 평점과 가중치로 가중평균을 계산했습니다. 평점은 사업 성공 확률을 나타내지 않습니다.', 'lab-hint')),
    secondary, connections];
}

function renderRun(run, requestedArm) {
  activeRun = run;
  setup.hidden = true;
  results.hidden = false;
  renderHistory();
  const armKeys = Object.keys(run.results);
  const selectedArm = armKeys.includes(requestedArm) ? requestedArm :
    (armKeys.includes('verified') ? 'verified' : armKeys[0]);
  const heading = element('header', null, 'lab-heading lab-run-heading');
  const title = element('div');
  title.append(badge(modeLabel[run.config.mode], run.config.mode === 'live' ? 'accent' : null),
    element('h1', run.config.input.title),
    element('p', run.config.input.objective.text));
  const actions = element('div', null, 'lab-header-actions');
  const link = element('a', '실행 JSON', 'btn');
  link.href = '/api/runs/' + run.id;
  link.download = 'decision-lab-' + run.id + '.json';
  actions.append(link);
  heading.append(title, actions);

  const trace = element('section', null, 'lab-group');
  trace.append(element('h2', '판단 기록'));
  const tabs = element('div', null, 'tabs lab-tabs');
  tabs.setAttribute('aria-label', '판단 기록 비교군');
  for (const arm of armKeys) {
    const button = element('button', config.arms[arm], 'tab' + (arm === selectedArm ? ' active' : ''));
    button.type = 'button';
    button.setAttribute('aria-pressed', String(arm === selectedArm));
    button.addEventListener('click', () => {
      navTo(run.id, arm, true);
      renderRun(run, arm);
      [...$('#results .lab-tabs').children].find(tab => tab.getAttribute('aria-pressed') === 'true')?.focus();
    });
    tabs.append(button);
  }
  trace.append(tabs);
  const result = run.results[selectedArm];
  const gen = run.generations[result.source];
  if (result.error) {
    trace.append(panel('실행 오류', element('p', result.error, 'lab-error')));
  } else {
    trace.append(decisionPanel(gen.output, result));
    if (result.state) trace.append(...structuredTrace(result.state, result.scores));
    else trace.append(panel('자연어 기획안', element('div', gen.output.plan, 'lab-plan')));
    trace.append(...validation(result, selectedArm));
  }
  const metadata = element('details', null, 'lab-panel');
  metadata.append(element('summary', '입력 및 실행 정보'));
  const info = [
    modeLabel[run.config.mode] + ' · ' + koTime.format(new Date(run.startedAt)) + ' KST',
    '요청 모델 ' + (run.settings.model ?? '해당 없음'),
    '응답 모델 ' + (gen.model ?? '해당 없음') + (gen.routedProvider ? ' · ' + gen.routedProvider : ''),
    '실행 순서 ' + run.generationArms.map(arm => config.arms[arm]).join(' → '),
    run.provenance,
    run.config.input.context.text,
    ...run.config.input.problems.map(p => p.text),
    ...run.config.input.constraints.map(c => c.id + ' · ' + c.text),
    ...run.config.input.evidence.map(e => e.id + ' · ' + e.text),
  ].filter(Boolean);
  for (const line of info) metadata.append(element('p', line, 'lab-hint'));
  trace.append(metadata, panel('전문가 평가', element('p',
    '근거의 실제 지지 여부, 논리적 비약, 대안의 독창성·실용성, 선택의 적절성과 실제 결과는 별도 평가가 필요합니다.', 'lab-hint')));
  results.replaceChildren(heading, comparison(run), trace);
}

async function showLocation() {
  const query = new URLSearchParams(location.search);
  const id = query.get('run');
  if (!id) {
    activeRun = null;
    setup.hidden = false;
    results.hidden = true;
    renderHistory();
    return;
  }
  renderRun(await api('/api/runs/' + encodeURIComponent(id)), query.get('arm'));
}
function requestConfig() {
  return {
    mode: form.elements.mode.value,
    caseId: select.value,
    selectedArms: [...form.querySelectorAll('[name="arm"]:checked')].map(box => box.value),
    fields: Object.fromEntries(fields.map(field => [field, form.elements[field].value])),
  };
}
async function init() {
  config = await api('/api/config');
  for (const item of config.cases) {
    select.append(new Option(item.label + ' · ' + item.type, item.id));
  }
  select.append(new Option('직접 입력', 'custom'));
  for (const [arm, title] of Object.entries(config.arms)) {
    const label = element('label', null, 'lab-choice');
    const box = element('input');
    box.type = 'checkbox';
    box.name = 'arm';
    box.value = arm;
    box.checked = true;
    label.append(box, title);
    $('#arms').append(label);
  }
  liveRadio.disabled = !config.live;
  if (!config.live) liveRadio.closest('label').title = '서버에 API 키와 모델이 설정되어야 사용할 수 있습니다.';
  $('#case').querySelector('[value="custom"]').disabled = true;
  fillExample();
  select.addEventListener('change', fillExample);
  for (const radio of form.elements.mode) radio.addEventListener('change', () => {
    const fixture = form.elements.mode.value === 'fixture';
    select.querySelector('[value="custom"]').disabled = fixture;
    if (fixture) {
      if (select.value === 'custom') select.value = config.cases[0].id;
      fillExample();
    } else {
      syncForm();
    }
  });

  $('#get-prompts').addEventListener('click', async () => {
    try {
      const data = await api('/api/prompts', requestConfig());
      const href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      const link = element('a');
      link.href = href;
      link.download = 'decision-lab-prompts.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
      report('');
    } catch (error) {
      report(error.message, true);
    }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const payload = requestConfig();
    if (!payload.selectedArms.length) return report('비교군을 하나 이상 선택하세요.', true);
    busy = true;
    syncForm();
    const mode = payload.mode;
    report(mode === 'live' ? '실제 모델 응답을 기다리고 있습니다.' : '응답을 검증하는 중입니다.');
    try {
      let recording;
      if (mode === 'manual') {
        let outputs;
        try { outputs = JSON.parse(form.elements.outputs.value); }
        catch { throw new Error('비교군별 응답을 올바른 JSON으로 입력하세요.'); }
        recording = { model: form.elements.recordedModel.value, provenance: form.elements.provenance.value, outputs };
      }
      const run = await api('/api/runs', { ...payload, recording });
      navTo(run.id);
      report('');
      renderRun(run);
      await reloadHistory();
      window.scrollTo({ top: 0 });
    } catch (error) {
      report(error.message, true);
    } finally {
      busy = false;
      syncForm();
    }
  });
  $('#new-run').addEventListener('click', () => {
    navTo();
    report('');
    showLocation().catch(error => report(error.message, true));
  });
  window.addEventListener('popstate', () => showLocation().catch(error => report(error.message, true)));
  await reloadHistory();
  await showLocation();
}
init().catch(error => report(error.message, true));
