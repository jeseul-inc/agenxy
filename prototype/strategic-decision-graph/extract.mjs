import { createHash } from 'node:crypto';
import { documents, github, localReference, source } from './sources.mjs';
import { schema } from './model.mjs';
import { annotate } from './annotations.mjs';

const digest = value => createHash('sha256').update(value).digest('hex').slice(0, 16);
export const clean = value => value.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/`/g, '').trim();
const cellText = line => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(clean);
const optionKey = char => String.fromCharCode(97 + char.codePointAt(0) - 'ⓐ'.codePointAt(0));
const unknown = /^(?:\[?보강 필요|\[?미기록|미정|없음|[—–-]\s*$)/;
const note = /^- \*\*(채택|선택 근거|기각 이유|반증 조건|부작용|[A-Z]\d+ 결과[^*]*):\*\*\s*(.*)/;

export function buildGraph(inputDocs = documents()) {
  const nodes = new Map();
  const edges = new Map();
  const docByKey = new Map(inputDocs.map(doc => [doc.key, doc]));
  const id = (doc, key) => doc.namespace + '#' + key;
  function put(doc, key, type, label, text, at, props = {}) {
    const nodeId = id(doc, key);
    if (nodes.has(nodeId)) throw Error('중복 노드 ID ' + nodeId);
    const { end, origin = 'explicit', status = 'recorded', ...attrs } = props;
    const record = { id: nodeId, type, label, text, origin, status, version: doc.commit,
      generatedBy: origin === 'inferred' ? 'Codex curation' : 'Markdown extractor', source: source(doc, at, end), attrs };
    nodes.set(nodeId, record);
    return nodeId;
  }
  function edge(doc, from, type, to, line, props = {}) {
    const { origin = 'explicit', status = 'recorded', ...attrs } = props;
    const key = 'edge:' + digest(JSON.stringify([from, type, to, origin]));
    const provenance = source(doc, line);
    const existing = edges.get(key);
    if (existing) {
      if (!existing.sources.some(item => item.document === doc.key && item.start === line)) existing.sources.push(provenance);
      return key;
    }
    edges.set(key, { id: key, from, type, to, origin, status, version: doc.commit,
      generatedBy: origin === 'inferred' ? 'Codex curation' : 'Markdown extractor',
      source: provenance, sources: [provenance], attrs });
    return key;
  }
  function citation(doc, from, url, at, label) {
    const key = 'source:' + digest(url);
    const target = id(doc, key);
    if (!nodes.has(target)) put(doc, key, 'evidence', label, label, at, { targetUrl: url, status: 'unchecked' });
    edge(doc, from, 'supported_by', target, at);
  }
  function citations(doc, from, text, at) {
    for (const match of text.matchAll(/\[([^\]]+)\]\(([^\s)]+)\)/g)) {
      const url = localReference(doc, match[2]);
      if (url) citation(doc, from, url, at, clean(match[1]));
    }
    for (const match of text.matchAll(/\b[0-9a-f]{7,12}\b/g)) {
      if (!/[a-f]/.test(match[0])) continue;
      citation(doc, from, github + '/commit/' + match[0], at, '커밋 ' + match[0]);
    }
    for (const match of text.matchAll(/결정\s+(\d{1,2})(?=\D|$)/g)) {
      if (doc.key === 'engine' && docByKey.has('redesign')) {
        edge(doc, from, 'supported_by', id(docByKey.get('redesign'), match[1]), at);
      }
    }
  }
  for (const doc of inputDocs) {
    let decision = null;
    let section = null;
    let fenced = false;
    let resultRows = false;
    let resultPhase = 'initial';
    doc.lines.forEach((line, index) => {
      const at = index + 1;
      if (/^\s*```/.test(line)) { fenced = !fenced; return; }
      if (/^## /.test(line)) { section = line; decision = null; resultRows = false; }
      if (doc.key === 'engine' && /^###\s/.test(line)) { decision = null; resultRows = false; }
      if (doc.key === 'engine' && /^####\s/.test(line)) {
        const head = line.match(/^#### (I\d+)\. (.+)/);
        decision = head ? put(doc, head[1], 'decision', clean(head[2]), clean(head[2]), at, { sourceId: head[1], contract: 'R9' }) : null;
        return;
      }
      if (doc.key === 'engine' && section?.startsWith('## 3.') && fenced) {
        const criteria = line.match(/^(C\d+)\s+Given\s+(.+)/);
        if (criteria) {
          const block = doc.lines.slice(index, index + 3).join('\n');
          if (/\bWhen\b[\s\S]+\bThen\b/.test(block)) put(doc, criteria[1], 'criterion', criteria[1] + ' 인수 조건',
            block, at, { end: at + 2, sourceId: criteria[1] });
        }
        return;
      }
      if (fenced) return;
      if (doc.key === 'redesign' && line.startsWith('|') && /^\|\s*\*\*\d+\*\*\s*\|/.test(line) &&
          section?.startsWith('## 0.0 ')) {
        const [key, title] = cellText(line);
        put(doc, key, 'decision', '결정 ' + key, title, at, { sourceId: key, ledger: true });
      }
      if (doc.key === 'engine' && section?.startsWith('## 2.') && /^\| M\d+ /.test(line)) {
        const [key, label, , , rationale, , state] = cellText(line);
        put(doc, key, key === 'M12' ? 'experiment' : 'decision', label, rationale, at, { sourceId: key, lifecycle: state });
      }
      if (doc.key === 'engine' && section?.startsWith('## 5.') && /^\| K\d+ /.test(line)) {
        const [key, label, cause, effect, , mitigation, residual] = cellText(line);
        const risk = put(doc, key, 'uncertainty', label, [effect, mitigation, residual].filter(Boolean).join(' · '), at, { sourceId: key });
        for (const match of cause.matchAll(/\bI\d+\b/g)) edge(doc, risk, 'derived_from', id(doc, match[0]), at);
      }
      if (doc.key === 'engine' && section?.startsWith('## 7.')) {
        if (line.startsWith('**출하 전 보강')) resultPhase = 'pre-ship';
        if (line.startsWith('| 검증 | 결과 |')) resultRows = true;
        else if (!line.startsWith('|')) resultRows = false;
        else if (resultRows && /^\| [^|]+ \| /.test(line) && !line.startsWith('|---')) {
          const [label, text] = cellText(line);
          put(doc, 'result:' + resultPhase + ':' + digest(label), 'result', label, text, at);
        }
      }
      if (doc.key === 'planning' && section?.startsWith('## 7.') && /^- ✅ /.test(line)) {
        const match = line.match(/^- ✅ \*\*([^*]+)\*\*\s*—\s*(.*)/);
        if (match) {
          const key = match[1].match(/^B-D\d+/)?.[0] ?? 'decision:' + digest(match[1]);
          let end = index + 1;
          while (/^ {2}\S/.test(doc.lines[end] ?? '')) end++;
          put(doc, key, 'decision', clean(match[1]), clean(doc.lines.slice(index, end).join(' ').replace(/^- ✅ /, '')), at,
            { end, sourceId: key.startsWith('B-D') ? key : undefined });
        }
      }
      if (doc.key === 'research') {
        if (/^### 2\.\d/.test(line)) {
          const [, key, text] = /^### (2\.\d)\s+(.+)/.exec(line);
          put(doc, 'scope:' + key, 'requirement', clean(text), clean(text), at);
        }
        const criterion = line.match(/^- \*\*(AC-\d+):\*\* (.+)/);
        if (criterion) put(doc, criterion[1], 'criterion', criterion[1], clean(criterion[2]), at, { sourceId: criterion[1] });
      }
      if (doc.key === 'demand' && section?.startsWith('## 2.') && /^\| C\d+ /.test(line)) {
        const [key, label, variable, metric, conclusion] = cellText(line);
        const run = put(doc, key, 'experiment', label, variable, at, { sourceId: key });
        const result = put(doc, key + ':result', 'result', label + ' 결과', [metric, conclusion].join(' · '), at);
        edge(doc, result, 'observed_in', run, at);
      }
      if (!decision) return;
      if (/^\|\s*[ⓐ-ⓩ]\s*\|/.test(line)) {
        const [mark, name, benefit, cost] = cellText(line);
        const option = put(doc, decision.split('#')[1] + ':option:' + optionKey(mark), 'alternative', name, name, at,
          { option: mark, benefit, cost });
        edge(doc, decision, 'considered', option, at);
        return;
      }
      const field = line.match(note);
      if (!field) return;
      const [, name, text] = field;
      const key = decision.split('#')[1];
      if (name === '채택' || name === '기각 이유') {
        const markers = [...text.matchAll(name === '채택' ? /^[ⓐ-ⓩ]/g : /[ⓐ-ⓩ](?=\s*[—–-])/g)];
        for (const [i, marker] of markers.entries()) {
          edge(doc, decision, name === '채택' ? 'adopted' : 'rejected', id(doc, key + ':option:' + optionKey(marker[0])), at,
            { reason: clean(text.slice(marker.index, markers[i + 1]?.index)) });
        }
      } else if (name === '선택 근거') {
        if (!unknown.test(text)) {
          const rationale = put(doc, key + ':rationale', 'evidence', '문서의 선택 근거', clean(text), at,
            { status: 'unchecked', citationRequired: true });
          edge(doc, decision, 'supported_by', rationale, at);
          citations(doc, rationale, text, at);
        }
      } else if (name === '반증 조건') {
        if (!unknown.test(text)) {
          const falsifier = put(doc, key + ':falsifier', 'falsifier', '반증 조건', clean(text), at);
          edge(doc, decision, 'revisit_if', falsifier, at);
        }
      } else if (name === '부작용') {
        for (const match of text.matchAll(/\bK\d+\b/g)) edge(doc, decision, 'has_risk', id(doc, match[0]), at);
      } else {
        const result = put(doc, key + ':result:' + name.split(' ')[0], 'result', name, clean(text), at);
        edge(doc, decision, 'observed_result', result, at);
      }
    });
  }
  annotate({ docByKey, nodes, id, put, edge });
  const metadataKeys = ['상태', '요구사항 유형(R6)', '정본 · 선행', '대체'];
  const metadata = lines => Object.fromEntries(metadataKeys.flatMap(key => {
    const line = lines.slice(0, 24).map(clean).find(text => text.startsWith('> ' + key + ':'));
    return line ? [[key, line.slice(key.length + 3).trim()]] : [];
  }));
  return { schema, revision: inputDocs[0].commit,
    documents: inputDocs.map(({ lines, ...meta }) => ({ ...meta, lineCount: lines.length, metadata: metadata(lines) })),
    nodes: [...nodes.values()], edges: [...edges.values()] };
}
