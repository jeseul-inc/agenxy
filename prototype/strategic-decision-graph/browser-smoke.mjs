import { strict as assert } from 'node:assert';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const modulePath = process.env.PLAYWRIGHT_MODULE;
const { chromium } = modulePath ? await import(pathToFileURL(resolve(modulePath)).href) : await import('playwright');
const base = process.env.SDG_URL ?? 'http://127.0.0.1:4182';
const capture = process.env.SDG_SCREENSHOTS;
if (capture) await mkdir(capture, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE });
const errors = [];
const external = [];
async function createPage(options) {
  const page = await browser.newPage(options);
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    if (new URL(route.request().url()).origin === new URL(base).origin) return route.continue();
    external.push(route.request().url());
    return route.abort();
  });
  return page;
}
async function capturePage(page, file) {
  if (!capture) return;
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(capture, file), animations: 'disabled' });
}
async function open(page, id) {
  await page.goto(base + (id ? '/?node=' + encodeURIComponent(id) : '/'));
  await page.locator('.graph-node[data-focus="true"]').waitFor();
  await page.locator('.source-line[data-current="true"]').first().waitFor();
}
async function submit(page, action, reason) {
  await page.getByLabel('피드백 종류').selectOption(action);
  await page.getByLabel('의견과 근거').fill(reason);
  await page.getByRole('button', { name: '피드백 기록' }).click();
  await page.getByText('피드백이 기록됐습니다.', { exact: false }).waitFor();
}
try {
  const page = await createPage({ viewport: { width: 1520, height: 1180 }, colorScheme: 'light' });
  await open(page, 'v2.0.0#I3');
  assert.match(await page.locator('h1').textContent(), /그래프 엔진/);
  assert.match(await page.getByRole('link', { name: 'GitHub 원문' }).getAttribute('href'), /blob\/[a-f0-9]{40}.*#L164/);
  await page.locator('#comparison').getByText('기각 이유').waitFor();
  await capturePage(page, 'decision-and-prd.png');
  await page.locator('.graph-node[data-id="v2.0.0#I3:rationale"]').click();
  assert.match(await page.locator('#details').textContent(), /a9bf921/);
  await page.getByRole('button', { name: '이 기록에서 이어서 탐색' }).click();
  await page.locator('.graph-node').filter({ hasText: '커밋 a9bf921' }).click();
  assert.match(await page.getByRole('link', { name: '인용 근거 열기' }).getAttribute('href'), /\/commit\/a9bf921$/);

  await open(page, 'ideation-260803#premise:python-reference');
  await submit(page, 'challenge', '검증 사례 · 참조 구현 사용 가능 여부를 다시 확인한다.');
  await open(page, 'v2.0.0#I3');
  assert.ok(await page.locator('#heading').getByText('재검토 필요').isVisible());
  assert.ok(await page.getByText('AI 추론 관계를 통한 영향 가능성', { exact: true }).isVisible());
  await capturePage(page, 'premise-feedback.png');
  await submit(page, 'review', '검증 사례 · 그래프 엔진 결정을 별도로 재검토했다.');
  await page.reload();
  await page.locator('h1').waitFor();
  assert.equal(await page.locator('#heading').getByText('재검토 필요').count(), 0);
  await open(page, 'v2.0.0#I1');
  assert.ok(await page.locator('#heading').getByText('재검토 필요').isVisible());
  assert.ok(await page.getByText('문서 명시 관계를 통한 영향', { exact: true }).isVisible());

  await open(page, 'v2.0.0#I12');
  await page.getByText(/0\.39 % <= 60 %/).waitFor();
  await page.locator('.graph-node[data-id="v2.0.0#constraint:history-budget"]').click();
  await page.getByLabel('피드백 종류').selectOption('amend');
  await page.getByLabel('교체할 문구').fill('검증 사례 · 전량 주입 기준을 0.2%로 가정한다.');
  await page.getByLabel('구조화 수치 (%)').fill('0.2');
  await submit(page, 'amend', '검증 사례 · 수치 경계 위반을 확인한다.');
  await page.getByText(/0\.39 % <= 0\.2 %/).waitFor();
  assert.ok(await page.locator('#details').getByText('FAIL', { exact: true }).isVisible());
  await page.locator('#details').scrollIntoViewIfNeeded();
  await capturePage(page, 'constraint-check.png');

  await open(page, 'v2.0.0#I3');
  await page.getByLabel('피드백 종류').selectOption('amend');
  await page.getByLabel('채택안 수정').selectOption('v2.0.0#I3:option:a');
  await submit(page, 'amend', '검증 사례 · 원본 라이브러리 의존을 대체안으로 제안한다.');
  assert.ok(await page.locator('#comparison').getByText('수정안 · 채택').isVisible());
  assert.equal(await page.locator('#comparison').getByText('원문 기록', { exact: true }).count(), 2);
  const graph = await (await page.request.get(base + '/api/graph')).json();
  assert.equal(graph.feedback.length, 4);
  assert.equal(graph.nodes.find(node => node.id === 'v2.0.0#I3').source.start, 164);
  assert.equal(graph.edges.find(edge => edge.from === 'v2.0.0#I3' && edge.origin === 'human').status, 'needs_review');
  const stale = await page.request.post(base + '/api/feedback', { data: {
    action: 'challenge', target: 'v2.0.0#I3', reason: '의도한 동시성 검사', expectedHead: null,
  } });
  assert.equal(stale.status(), 409);

  const mobile = await createPage({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
  await open(mobile, 'demand-260712#decision:calibrated-conditional');
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  assert.ok(await mobile.getByText('실측 검증', { exact: true }).isVisible());
  assert.notEqual(
    await mobile.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()),
    await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()),
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log('Browser smoke passed: graph, originals, alternatives, cross-document feedback, review, numeric check, saved adoption, stale write handling, mobile/dark.');
} finally {
  await browser.close();
}
