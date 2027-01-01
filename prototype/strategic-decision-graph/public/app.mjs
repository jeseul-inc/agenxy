const $ = selector => document.querySelector(selector);
const typeNames = { goal: '목표', problem: '문제', observation: '관찰', evidence: '근거', premise: '전제',
  hypothesis: '가설', uncertainty: '불확실성', alternative: '대안', criterion: '판단 기준', constraint: '제약',
  decision: '결정', requirement: '요구사항', falsifier: '반증 조건', experiment: '실험', result: '실제 결과' };
const edgeNames = { supported_by: '근거', derived_from: '파생', depends_on: '전제', adopted: '채택',
  rejected: '기각', considered: '검토 후보', evaluated_against: '판정 기준', constrained_by: '제약',
  revisit_if: '다시 검토할 조건', observed_result: '결과', observed_in: '실행한 실험',
  reassesses: '재평가', has_risk: '부작용', limited_by: '한계', required_by: '요구사항', addresses: '해결 문제', supports_goal: '목표 기여' };
const checkType = { formal: '형식 검증', semantic: '의미 검토', empirical: '실측 검증' };
const statusNames = { recorded: '문서에 기록', unchecked: '미확인', partial: '부분 검증', needs_review: '수정안 · 검토 필요', verified: '검증 완료' };
const actionNames = { challenge: '반박', amend: '수정안', review: '재검토 완료' };
const dateFormat = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Seoul' });
const upstream = new Set(['supported_by', 'depends_on', 'derived_from', 'addresses', 'constrained_by', 'required_by', 'evaluated_against', 'supports_goal']);
const sourceCache = new Map();
let graph;
let nodeById;
let focusId;
let selectedId;
let sourceGeneration = 0;
let graphResize;

function e(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function chip(text, tone = '') {
  return e('span', text, 'chip' + (tone ? ' is-' + tone : ''));
}
function button(text, onClick, className = 'btn') {
  const node = e('button', text, className);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}
function link(text, href) {
  const node = e('a', text, 'link');
  node.href = href;
  node.target = '_blank';
  node.rel = 'noopener noreferrer';
  return node;
}
function panel(title, ...children) {
  const node = e('article', null, 'panel-local');
  node.append(e('h2', title), ...children);
  return node;
}
function note(text, error = false) {
  $('#notice').hidden = !text;
  $('#notice').textContent = text;
  $('#notice').dataset.error = error;
}
async function api(path, body) {
  const response = await fetch(path, body ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  } : {});
  const data = await response.json();
  if (!response.ok) throw Error(data.error ?? '요청 실패');
  return data;
}
function install(snapshot) {
  graph = snapshot;
  nodeById = new Map(graph.nodes.map(node => [node.id, node]));
}
const short = node => node.attrs.sourceId ?? typeNames[node.type];
function selected() { return nodeById.get(selectedId); }
function focus() { return nodeById.get(focusId); }

function navigate(id, recordHistory = true) {
  if (!nodeById.has(id)) return;
  focusId = selectedId = id;
  $('#document-select').value = focus().source.document;
  if (recordHistory) {
    const url = new URL(location.href);
    url.searchParams.set('node', id);
    history.pushState({}, '', url);
  }
  render();
}
function inspect(id) {
  selectedId = id;
  renderTrace();
  renderInspector();
  renderFeedback();
  showSource(selected().source);
}
function renderNav() {
  const term = $('#search').value.trim().toLowerCase();
  const currentDoc = $('#document-select').value;
  const docNodes = graph.nodes.filter(node => node.source.document === currentDoc);
  const hasDecisions = docNodes.some(node => node.type === 'decision');
  const items = docNodes.filter(node => ($('#all-nodes').checked || !hasDecisions || term || node.type === 'decision') &&
    (!term || (node.id + ' ' + node.label).toLowerCase().includes(term)));
  $('#node-list').replaceChildren(...items.map(node => {
    const row = button('', () => navigate(node.id), 'nav-node');
    if (node.id === focusId) row.setAttribute('aria-current', 'true');
    row.append(e('small', short(node)), e('span', node.label));
    if (node.review?.length) row.append(chip('재검토', 'warn'));
    return row;
  }));
  if (!items.length) $('#node-list').append(e('p', '찾은 기록이 없습니다.', 'meta'));
}
function renderHeading() {
  const node = focus();
  const doc = graph.documents.find(item => item.key === node.source.document);
  const title = e('div', null, 'title-line');
  title.append(e('h1', node.label), chip(typeNames[node.type]));
  if (node.review?.length) title.append(chip('재검토 필요', 'warn'));
  $('#heading').replaceChildren(e('div', doc.title + ' · ' + node.id, 'meta'), title,
    e('p', '화면은 원문에 공개된 의사결정 기록과 그 관계를 보여줍니다. 점선은 검토가 필요한 해석입니다.'));
}
function graphCard(node, relation) {
  const card = button('', () => inspect(node.id), 'graph-node');
  card.dataset.id = node.id;
  card.dataset.focus = node.id === focusId;
  card.dataset.selected = node.id === selectedId;
  card.dataset.inferred = relation?.origin === 'inferred';
  card.dataset.review = Boolean(node.review?.length);
  card.setAttribute('aria-pressed', String(node.id === selectedId));
  const type = relation ? edgeNames[relation.type] + ' · ' + short(node) : node.id;
  card.append(e('span', type), e('strong', node.label));
  return card;
}
function drawConnections(canvas, board, cards, relations) {
  const bounds = board.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  const ctx = canvas.getContext('2d');
  ctx.scale(ratio, ratio);
  const css = getComputedStyle(board);
  for (const relation of relations) {
    const a = cards.get(relation.from)?.getBoundingClientRect();
    const b = cards.get(relation.to)?.getBoundingClientRect();
    if (!a || !b) continue;
    const direction = a.x <= b.x ? 1 : -1;
    const x1 = (direction === 1 ? a.right : a.left) - bounds.left;
    const x2 = (direction === 1 ? b.left : b.right) - bounds.left;
    const y1 = a.top + a.height / 2 - bounds.top;
    const y2 = b.top + b.height / 2 - bounds.top;
    const mid = (x1 + x2) / 2;
    ctx.beginPath();
    ctx.setLineDash(relation.origin === 'inferred' ? [4, 4] : []);
    ctx.strokeStyle = css.getPropertyValue(relation.origin === 'inferred' ? '--warn' : '--line-strong').trim();
    ctx.lineWidth = 1;
    ctx.moveTo(x1, y1);
    ctx.bezierCurveTo(mid, y1, mid, y2, x2, y2);
    ctx.stroke();
  }
}
function renderTrace() {
  const node = focus();
  const byNeighbor = new Map();
  for (const relation of graph.edges) {
    if (relation.status === 'superseded' || (relation.from !== node.id && relation.to !== node.id)) continue;
    const other = relation.from === node.id ? relation.to : relation.from;
    const existing = byNeighbor.get(other);
    if (!existing || existing.type === 'considered') byNeighbor.set(other, relation);
  }
  const incoming = [];
  const outgoing = [];
  for (const [id, relation] of byNeighbor) {
    if (!nodeById.has(id)) continue;
    const entry = [nodeById.get(id), relation];
    (relation.from === node.id && upstream.has(relation.type) ? incoming : outgoing).push(entry);
  }
  const head = e('div', null, 'section-head');
  head.append(e('h2', '결정 그래프'), e('span', byNeighbor.size + '개 연결 기록', 'meta'));
  const holder = e('div', null, 'graph-holder');
  const board = e('div', null, 'graph-floor');
  const canvas = e('canvas');
  const lanes = e('div', null, 'graph-lanes');
  const cards = new Map();
  for (const [name, group] of [['근거와 전제', incoming], ['현재 기록', [[node, null]]], ['대안과 후속 기록', outgoing]]) {
    const lane = e('div', null, 'lane');
    lane.append(e('h3', name));
    for (const [entry, relation] of group) {
      const card = graphCard(entry, relation);
      lane.append(card);
      cards.set(entry.id, card);
    }
    if (!group.length) lane.append(e('span', '연결 없음', 'meta'));
    lanes.append(lane);
  }
  canvas.setAttribute('aria-hidden', 'true');
  board.append(canvas, lanes);
  holder.append(board);
  const scrolled = $('#traces .graph-holder')?.scrollTop ?? 0;
  $('#traces').replaceChildren(head, e('div', '실선 · 기록된 관계   /   점선 · AI 추론', 'meta'), holder);
  holder.scrollTop = scrolled;
  graphResize?.disconnect();
  graphResize = new ResizeObserver(() => drawConnections(canvas, board, cards, [...byNeighbor.values()]));
  graphResize.observe(board);
}
async function showSource(reference) {
  const generation = ++sourceGeneration;
  const wrap = $('#source');
  const meta = graph.documents.find(doc => doc.key === reference.document);
  const title = e('div', null, 'section-head');
  title.append(e('h2', '원본 문서'), link('GitHub 원문', reference.url));
  const label = e('div', meta.title + ' · L' + reference.start + (reference.end > reference.start ? '–' + reference.end : '') +
    ' · ' + reference.commit.slice(0, 7), 'meta');
  try {
    if (!sourceCache.has(meta.key)) sourceCache.set(meta.key, await api('/api/source/' + meta.key));
    if (generation !== sourceGeneration) return;
    const raw = e('div', null, 'source-raw');
    raw.tabIndex = 0;
    raw.setAttribute('aria-label', '줄 번호가 있는 Markdown 원문');
    const lines = sourceCache.get(meta.key).lines.map((text, index) => {
      const row = e('div', null, 'source-line');
      row.dataset.current = reference.start <= index + 1 && index + 1 <= reference.end;
      row.append(e('span', index + 1), e('span', text));
      return row;
    });
    raw.append(...lines);
    wrap.replaceChildren(title, label, raw);
    const anchor = lines[reference.start - 1];
    raw.scrollTop = anchor.offsetTop - raw.offsetTop - 56;
  } catch (error) {
    if (generation === sourceGeneration) wrap.replaceChildren(title, e('p', error.message));
  }
}
function renderComparison() {
  const related = graph.edges.filter(edge => edge.from === focusId && edge.type === 'considered');
  const collection = e('div', null, 'comparison-grid');
  for (const edge of related) {
    const node = nodeById.get(edge.to);
    const outcome = graph.edges.find(item => item.status !== 'superseded' && item.from === focusId && item.to === node.id &&
      ['adopted', 'rejected'].includes(item.type));
    const card = e('article', null, 'panel-local option');
    card.append(chip(outcome ? (outcome.origin === 'human' ? '수정안 · 채택' : edgeNames[outcome.type]) : '채택 여부 미확인', outcome?.type === 'adopted' ? 'ok' : ''),
      e('h3', node.label));
    const details = e('dl');
    for (const [key, label] of [['benefit', '장점'], ['cost', '비용과 트레이드오프']]) {
      details.append(e('dt', label), e('dd', node.attrs[key] || '미확인'));
    }
    const original = graph.edges.find(item => item.from === focusId && item.to === node.id &&
      item.status === 'superseded' && item.origin === 'explicit');
    if (original) details.append(e('dt', '원문 기록'), e('dd', edgeNames[original.type] + ' · ' + original.attrs.reason));
    if (outcome?.attrs.reason) details.append(e('dt', outcome.type === 'adopted' ? '채택 기록' : '기각 이유'), e('dd', outcome.attrs.reason));
    card.append(details, button('원문 위치 보기', () => inspect(node.id), 'node-link'));
    collection.append(card);
  }
  $('#comparison').replaceChildren();
  if (related.length) $('#comparison').append(e('h2', '채택안과 기각안'), collection);
}

function asList(rows) {
  const list = e('ul', null, 'record-list');
  for (const row of rows) {
    const item = e('li');
    item.append(...row);
    list.append(item);
  }
  return list;
}
function nodeJump(id) {
  const node = nodeById.get(id);
  return node ? button(node.label, () => navigate(id), 'node-link') : e('span', id);
}
function renderInspector() {
  const node = selected();
  const relation = graph.edges.find(edge => edge.status !== 'superseded' && edge.from === focusId && edge.to === node.id && edge.type !== 'considered') ??
    graph.edges.find(edge => edge.to === focusId && edge.from === node.id);
  const record = panel('선택한 기록', e('div', node.id, 'meta'), e('h3', node.label),
    chip(statusNames[node.status], node.status === 'needs_review' ? 'warn' : ''), e('p', node.text),
    e('p', node.generatedBy + ' · ' + node.version.slice(0, 15), 'meta'));
  if (relation) {
    record.append(e('p', edgeNames[relation.type] + ' · ' + (({ inferred: 'AI 추론 · 미확인', explicit: '문서 명시', human: '사람 수정안' })[relation.origin]), 'meta'),
      link(relation.origin === 'human' ? '원문 후보' : '관계의 출처', relation.source.url));
    if (relation.attrs.reason) record.append(e('p', relation.attrs.reason));
  }
  if (node.attrs.targetUrl) record.append(e('p'), link('인용 근거 열기', node.attrs.targetUrl));
  if (node.id !== focusId) record.append(e('p', null),
    button('이 기록에서 이어서 탐색', () => navigate(node.id), 'btn'));
  if (node.type === 'decision' && node.review?.length) {
    record.append(e('h3', '재검토를 요청한 기록'), asList(node.review.map(entry => [
      nodeJump(entry.target), e('div', entry.inferred ? 'AI 추론 관계를 통한 영향 가능성' : '문서 명시 관계를 통한 영향', 'meta'),
    ])));
  }
  const ids = new Set([focusId, selectedId]);
  const checks = graph.checks.filter(item => ids.has(item.nodeId) || item.related.includes(selectedId));
  const checkList = panel('검증 결과',
    checks.length ? asList(checks.map(item => [
      chip(item.status, { PASS: 'ok', FAIL: 'danger', INCONCLUSIVE: 'warn' }[item.status]),
      e('strong', checkType[item.category]), e('p', item.title + (item.details ? ' · ' + item.details : '')),
    ])) : e('p', '이 기록에 해당하는 자동 검사 항목이 없습니다.', 'meta'));
  $('#details').replaceChildren(record, checkList);
}
function labelField(label, element) {
  const wrapper = e('label', label);
  wrapper.append(element);
  return wrapper;
}
function renderFeedback() {
  const node = selected();
  const form = e('form', null, 'feedback-form');
  const select = e('select');
  for (const action of ['challenge', 'amend', ...(node.review?.length ? ['review'] : [])]) {
    select.append(new Option(actionNames[action], action));
  }
  const reason = e('textarea'); reason.required = true; reason.maxLength = 1500; reason.rows = 2;
  const replacement = e('textarea'); replacement.maxLength = 2500; replacement.rows = 3; replacement.value = node.text;
  const replacementRow = labelField('교체할 문구', replacement);
  const number = e('input');
  number.type = 'number'; number.step = 'any';
  const numericKey = Object.hasOwn(node.attrs, 'limit') ? 'limit' : Object.hasOwn(node.attrs, 'value') ? 'value' : null;
  if (numericKey && Number.isFinite(node.attrs[numericKey])) number.value = node.attrs[numericKey];
  const numericRow = labelField('구조화 수치 (' + (node.attrs.unit ?? '') + ')', number);
  const chosen = e('select');
  chosen.append(new Option('현재 선택 유지', ''));
  const options = graph.edges.filter(edge => edge.from === node.id && edge.type === 'considered');
  for (const option of options) chosen.append(new Option(nodeById.get(option.to).label, option.to));
  const chosenRow = labelField('채택안 수정', chosen);
  const submit = e('button', '피드백 기록', 'btn is-primary');
  submit.type = 'submit';
  function setMode() {
    const editing = select.value === 'amend';
    replacementRow.hidden = !editing;
    replacement.required = editing;
    numericRow.hidden = !editing || !numericKey;
    chosenRow.hidden = !editing || !options.length;
  }
  select.addEventListener('change', setMode);
  setMode();
  form.append(labelField('피드백 종류', select), labelField('의견과 근거', reason), replacementRow, chosenRow, numericRow, submit);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    submit.disabled = true;
    try {
      const update = { action: select.value, target: node.id, reason: reason.value, expectedHead: graph.feedback.at(-1)?.id ?? null };
      if (select.value === 'amend') {
        update.replacement = replacement.value;
        if (options.length && chosen.value) update.selection = chosen.value;
        if (numericKey && number.value !== '') update[numericKey] = number.valueAsNumber;
      }
      install(await api('/api/feedback', update));
      render();
      note('피드백이 기록됐습니다. 원본은 GitHub에서 확인할 수 있습니다.');
    } catch (error) {
      note(error.message, true);
    } finally {
      submit.disabled = false;
    }
  });

  const events = graph.feedback.filter(event => event.target === node.id || event.target === focusId ||
    focus().review?.some(entry => entry.event === event.id)).reverse();
  const log = panel('피드백 이력', events.length ? asList(events.map(item => [
    chip(actionNames[item.action]), e('strong', item.target), e('p', item.reason),
    ...(item.replacement ? [e('p', item.replacement)] : []),
    ...(item.selection ? [nodeJump(item.selection)] : []),
    e('div', dateFormat.format(new Date(item.at)) + ' KST · ' + item.actor, 'meta'),
  ])) : e('p', '아직 기록된 피드백이 없습니다.', 'meta'));
  $('#feedback').replaceChildren(panel('반박 및 수정', e('p', '대상 · ' + node.label, 'meta'), form), log);
}
function render() {
  renderNav();
  renderHeading();
  renderTrace();
  renderComparison();
  renderInspector();
  renderFeedback();
  showSource(selected().source);
}
async function init() {
  install(await api('/api/graph'));
  const doc = $('#document-select');
  for (const item of graph.documents) doc.append(new Option(item.title, item.key));
  const nodesFor = key => graph.nodes.filter(item => item.source.document === key);
  doc.addEventListener('change', () => {
    $('#search').value = '';
    const items = nodesFor(doc.value);
    const next = items.find(item => item.type === 'decision') ?? items[0];
    if (next) navigate(next.id);
  });
  $('#search').addEventListener('input', renderNav);
  $('#all-nodes').addEventListener('change', renderNav);
  const fromUrl = () => {
    const requested = new URLSearchParams(location.search).get('node');
    return nodeById.has(requested) ? requested : nodeById.has('v2.0.0#I3') ? 'v2.0.0#I3' : graph.nodes[0].id;
  };
  window.addEventListener('popstate', () => navigate(fromUrl(), false));
  navigate(fromUrl(), false);
}
init().catch(error => note(error.message, true));
