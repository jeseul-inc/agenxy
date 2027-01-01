import { strict as assert } from 'node:assert';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const base = process.env.DECISION_LAB_URL ?? 'http://127.0.0.1:4179';
const modulePath = process.env.PLAYWRIGHT_MODULE;
const playwright = modulePath ? await import(pathToFileURL(resolve(modulePath)).href) : await import('playwright');
const { chromium } = playwright;
const capture = process.env.LAB_SCREENSHOT_DIR;
if (capture) await mkdir(capture, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE });

async function screenshot(page, name) {
  if (!capture) return;
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(capture, name), animations: 'disabled' });
}
try {
  const page = await browser.newPage({ viewport: { width: 1480, height: 1120 }, colorScheme: 'light' });
  const errors = [];
  const external = [];
  await page.route('**/*', route => {
    if (new URL(route.request().url()).origin === new URL(base).origin) return route.continue();
    external.push(route.request().url());
    return route.abort();
  });
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base);
  await page.locator('#submit:enabled').waitFor();
  assert.ok(await page.locator('[value="live"]').isDisabled());
  await screenshot(page, 'experiment-setup.png');

  await page.locator('#case').selectOption('conflicts');
  await page.locator('#submit').click();
  await page.locator('.lab-decision strong').filter({ hasText: '규칙에 의해 차단' }).waitFor();
  const fixtureUrl = page.url();
  await screenshot(page, 'fault-injection.png');
  const references = page.getByText('참조 대상의 존재와 선택·기준 참조 타입', { exact: true });
  await references.scrollIntoViewIfNeeded();
  assert.ok(await page.getByText(/E999.*올바른 대상/).isVisible());
  await screenshot(page, 'validation-findings.png');

  await page.getByRole('button', { name: 'LLM · 구조화', exact: true }).click();
  assert.equal(await page.locator('.lab-decision strong').textContent(), '행사 전 전체 출시');
  await page.reload();
  await page.locator('.lab-decision strong').filter({ hasText: '행사 전 전체 출시' }).waitFor();
  await page.getByRole('button', { name: '일반 LLM · 자연어' }).click();
  assert.ok(await page.getByRole('heading', { name: '자연어 기획안' }).isVisible());
  const downloadHref = await page.getByRole('link', { name: '실행 JSON' }).getAttribute('href');
  const fixture = await (await page.request.get(base + downloadHref)).json();
  assert.equal(fixture.results.verified.source, 'structured');
  assert.equal(fixture.generations.structured.model, null);

  const observations = JSON.parse(await readFile(new URL('./codex-observations.json', import.meta.url), 'utf8'));
  await page.locator('#new-run').click();
  await page.locator('[value="manual"]').check();
  await page.locator('#case').selectOption('methods');
  const promptDownload = page.waitForEvent('download');
  await page.locator('#get-prompts').click();
  const downloaded = await promptDownload;
  assert.equal(downloaded.suggestedFilename(), 'decision-lab-prompts.json');
  const instructions = JSON.parse(await readFile(await downloaded.path(), 'utf8'));
  assert.deepEqual(Object.keys(instructions.prompts), ['narrative', 'pm', 'structured']);
  await page.locator('[name="recordedModel"]').fill(observations.model);
  await page.locator('[name="provenance"]').fill(observations.provenance);
  await page.locator('[name="outputs"]').fill(JSON.stringify(observations.observations[0].outputs));
  await page.locator('#submit').click();
  await page.getByRole('heading', { name: '연구 방법 선택' }).waitFor();
  assert.equal(await page.locator('.lab-decision strong').textContent(), '구조화 상태와 규칙 검사');
  await screenshot(page, 'codex-comparison.png');

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
  await mobile.goto(fixtureUrl);
  await mobile.locator('.lab-decision strong').waitFor();
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  const mobileBg = await mobile.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
  const lightBg = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
  assert.notEqual(mobileBg, lightBg);
  await screenshot(mobile, 'mobile-dark.png');
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log('Browser smoke passed: setup, fixture gate, rules, reload, natural-language view, run JSON, authoring instructions, manual import, dark/mobile.');
} finally {
  await browser.close();
}
