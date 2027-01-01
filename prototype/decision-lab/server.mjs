import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { arms, cases, inputFields } from './cases.mjs';
import { messagesFor, normalizeRequest } from './contract.mjs';
import { experiment } from './experiment.mjs';
import { openRouter, recordedResponses } from './provider.mjs';
import { idPattern, readRun, readyStore, recent, saveRun } from './storage.mjs';

const local = path => fileURLToPath(new URL(path, import.meta.url));
const port = Number(process.env.DECISION_LAB_PORT ?? 4179);
const key = process.env.OPENROUTER_API_KEY?.trim();
const model = process.env.DECISION_LAB_MODEL?.trim();
const provider = key && model ? openRouter(key, model) : null;
const pmSkill = await readFile(local('../../agents/specialists/product-manager/SKILL.md'), 'utf8');
const assets = {
  '/': ['./public/index.html', 'text/html'],
  '/app.mjs': ['./public/app.mjs', 'application/javascript'],
  '/lab.css': ['./public/lab.css', 'text/css'],
  '/design/tokens.css': ['../../web/src/styles/tokens.css', 'text/css'],
  '/design/global.css': ['../../web/src/styles/global.css', 'text/css'],
  '/design/Workspace.css': ['../../web/src/styles/Workspace.css', 'text/css'],
  '/design/design.css': ['../../web/src/styles/design.css', 'text/css'],
  '/fonts/PretendardVariable.woff2': ['../../web/public/fonts/PretendardVariable.woff2', 'font/woff2'],
};

async function readBody(request) {
  const limit = 128 * 1024;
  if (!request.headers['content-type']?.startsWith('application/json')) throw new Error('JSON 요청을 사용하세요.');
  if (Number(request.headers['content-length']) > limit) throw new Error('입력 크기가 너무 큽니다.');
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > limit) throw new Error('입력 크기가 너무 큽니다.');
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks));
  } catch {
    throw new Error('JSON 형식이 올바르지 않습니다.');
  }
}
function send(response, status, value, type = 'application/json') {
  response.writeHead(status, {
    'Content-Type': type === 'font/woff2' ? type : type + '; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  });
  response.end(type === 'application/json' ? JSON.stringify(value) : value);
}
const publicCases = cases.map(item => ({
  id: item.id, label: item.label, type: item.type,
  ...Object.fromEntries(inputFields.map(field => [field, item[field]])),
}));
let running = false;

await readyStore();
createServer(async (request, response) => {
  const host = request.headers.host;
  const validHost = ['127.0.0.1:' + port, 'localhost:' + port].includes(host);
  const origin = request.headers.origin;
  if (!validHost || (origin && origin !== 'http://' + host)) {
    return send(response, 403, { error: '로컬 Decision Lab에서 요청하세요.' });
  }
  const url = new URL(request.url, 'http://' + host);
  try {
    if (request.method === 'GET' && Object.hasOwn(assets, url.pathname)) {
      const [file, type] = assets[url.pathname];
      return send(response, 200, await readFile(local(file)), type);
    }
    if (request.method === 'GET' && url.pathname === '/api/config') {
      return send(response, 200, { cases: publicCases, arms, live: Boolean(provider), model: model || null });
    }
    if (request.method === 'GET' && url.pathname === '/api/runs') {
      const list = (await recent()).slice(0, 50).map(run => ({
        id: run.id, title: run.config.input.title, startedAt: run.startedAt, mode: run.config.mode,
        caseId: run.config.caseId, model: run.settings.model, status: Object.values(run.results).some(r => r.error) ? 'error' : 'ok',
      }));
      return send(response, 200, list);
    }
    if (request.method === 'GET' && url.pathname.startsWith('/api/runs/')) {
      const id = url.pathname.split('/').at(-1);
      if (!idPattern.test(id)) return send(response, 404, { error: '실행 기록을 찾을 수 없습니다.' });
      return send(response, 200, await readRun(id));
    }
    if (request.method === 'POST' && url.pathname === '/api/prompts') {
      try {
        const config = normalizeRequest(await readBody(request));
        const sources = [...new Set(config.selectedArms.map(arm => arm === 'verified' ? 'structured' : arm))];
        return send(response, 200, {
          input: config.input,
          prompts: Object.fromEntries(sources.map(arm => [arm, messagesFor(arm, config.input, pmSkill)])),
        });
      } catch (error) {
        return send(response, 400, { error: error.message });
      }
    }
    if (request.method === 'POST' && url.pathname === '/api/runs') {
      let config;
      let selectedProvider = provider;
      try {
        const body = await readBody(request);
        config = normalizeRequest(body);
        if (config.mode === 'manual') selectedProvider = recordedResponses(body.recording ?? {});
      } catch (error) {
        return send(response, 400, { error: error.message });
      }
      if (config.mode === 'live' && !provider) {
        return send(response, 503, { error: '실제 모델 실행에는 서버 환경의 API 키와 모델 ID가 필요합니다.' });
      }
      if (running) return send(response, 409, { error: '진행 중인 실험이 있습니다.' });
      running = true;
      try {
        const run = await experiment(config, { provider: selectedProvider, pmSkill, prior: await recent() });
        await saveRun(run);
        return send(response, 201, run);
      } finally {
        running = false;
      }
    }
    return send(response, 404, { error: '경로를 찾을 수 없습니다.' });
  } catch (error) {
    if (error.code === 'ENOENT') return send(response, 404, { error: '기록 또는 파일을 찾을 수 없습니다.' });
    return send(response, 500, { error: '서버에서 실험 요청을 완료하지 못했습니다.' });
  }
}).listen(port, '127.0.0.1', () => console.log('Agenxy Decision Lab · http://127.0.0.1:' + port));
