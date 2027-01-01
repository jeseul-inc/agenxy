import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildGraph } from './extract.mjs';
import { documents } from './sources.mjs';
import { applyFeedback, verifyGraph } from './verify.mjs';

const local = path => fileURLToPath(new URL(path, import.meta.url));
const port = Number(process.env.SDG_PORT ?? 4182);
const store = resolve(process.env.SDG_DATA_DIR ?? local('./data'));
const docs = documents(process.env.SDG_REF);
const byDoc = new Map(docs.map(doc => [doc.key, doc]));
const base = buildGraph(docs);
mkdirSync(store, { recursive: true, mode: 0o700 });
const eventFile = /^\d{8}\.json$/;
let events = readdirSync(store).filter(name => eventFile.test(name)).sort()
  .map(name => JSON.parse(readFileSync(resolve(store, name), 'utf8')));
const files = {
  '/': ['./public/index.html', 'text/html'],
  '/app.mjs': ['./public/app.mjs', 'application/javascript'],
  '/ui.css': ['./public/ui.css', 'text/css'],
  '/design/tokens.css': ['../../web/src/styles/tokens.css', 'text/css'],
  '/design/global.css': ['../../web/src/styles/global.css', 'text/css'],
  '/design/Workspace.css': ['../../web/src/styles/Workspace.css', 'text/css'],
  '/design/design.css': ['../../web/src/styles/design.css', 'text/css'],
  '/fonts/PretendardVariable.woff2': ['../../web/public/fonts/PretendardVariable.woff2', 'font/woff2'],
};
const assets = new Map(Object.entries(files).map(([route, [path, type]]) => [route, [readFileSync(local(path)), type]]));
function send(res, status, body, type = 'application/json') {
  res.writeHead(status, {
    'Content-Type': type === 'font/woff2' ? type : type + '; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  });
  res.end(type === 'application/json' ? JSON.stringify(body) : body);
}
async function bodyOf(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') throw Error('JSON 요청만 지원합니다.');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 16_384) throw Error('입력이 너무 깁니다.');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks));
}
function snapshot() {
  const graph = applyFeedback(base, events);
  return { ...graph, checks: verifyGraph(graph) };
}
function feedback(body) {
  const current = snapshot();
  if ((current.feedback.at(-1)?.id ?? null) !== body?.expectedHead) {
    return { status: 409, data: { error: '실행 사이에 피드백이 추가됐습니다. 새로고침하고 다시 시도하세요.' } };
  }
  const target = current.nodes.find(node => node.id === body.target);
  if (!target || !['challenge', 'amend', 'review'].includes(body.action)) throw Error('대상 및 피드백 종류를 선택하세요.');
  if (body.action === 'review' && (target.type !== 'decision' || !target.review?.length)) throw Error('열린 재검토 항목을 선택하세요.');
  const validText = (text, max) => typeof text === 'string' && text.trim() && text.length <= max;
  if (!validText(body.reason, 1500)) throw Error('검토 이유를 1,500자 이내로 입력하세요.');
  const event = {
    id: 'human:' + randomUUID(), target: target.id, targetVersion: target.version, baseRevision: base.revision,
    action: body.action, reason: body.reason.trim(), actor: 'local-reviewer', at: new Date().toISOString(),
  };
  if (event.action === 'amend') {
    if (!validText(body.replacement, 2500)) throw Error('수정안을 2,500자 이내로 입력하세요.');
    event.replacement = body.replacement.trim();
    if (body.selection !== undefined) {
      if (target.type !== 'decision' || !base.edges.some(edge =>
        edge.from === target.id && edge.type === 'considered' && edge.to === body.selection)) {
        throw Error('원문에서 비교한 대안을 선택하세요.');
      }
      event.selection = body.selection;
    }
    for (const key of ['limit', 'value']) {
      if (body[key] === undefined) continue;
      if (!Object.hasOwn(target.attrs, key) || !Number.isFinite(body[key])) throw Error('유효한 수치를 입력하세요.');
      event[key] = body[key];
    }
  }
  const filename = String(events.length + 1).padStart(8, '0') + '.json';
  const temp = resolve(store, event.id.slice(6) + '.tmp');
  writeFileSync(temp, JSON.stringify(event, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  renameSync(temp, resolve(store, filename));
  events = [...events, event];
  return { status: 201, data: snapshot() };
}
createServer(async (req, res) => {
  const host = req.headers.host;
  if (!['127.0.0.1:' + port, 'localhost:' + port].includes(host) ||
      (req.headers.origin && req.headers.origin !== 'http://' + host)) {
    return send(res, 403, { error: '로컬 화면에서 요청하세요.' });
  }
  const path = new URL(req.url, 'http://' + host).pathname;
  try {
    if (req.method === 'GET' && assets.has(path)) {
      const [data, type] = assets.get(path);
      return send(res, 200, data, type);
    }
    if (req.method === 'GET' && path === '/api/graph') return send(res, 200, snapshot());
    if (req.method === 'GET' && path.startsWith('/api/source/')) {
      const item = byDoc.get(path.slice('/api/source/'.length));
      return item ? send(res, 200, item) : send(res, 404, { error: '등록된 문서가 없습니다.' });
    }
    if (req.method === 'POST' && path === '/api/feedback') {
      const body = await bodyOf(req);
      try {
        const result = feedback(body);
        return send(res, result.status, result.data);
      } catch (error) {
        if (error.code) throw error;
        return send(res, 400, { error: error.message });
      }
    }
    return send(res, 404, { error: '경로가 없습니다.' });
  } catch (error) {
    return send(res, error instanceof SyntaxError ? 400 : 500, { error: '요청을 처리하지 못했습니다.' });
  }
}).listen(port, '127.0.0.1', () => console.log('Strategic Decision Graph · http://127.0.0.1:' + port));
