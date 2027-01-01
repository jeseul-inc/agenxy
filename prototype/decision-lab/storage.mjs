import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

export const idPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const runDir = resolve(process.env.DECISION_LAB_RUN_DIR ?? fileURLToPath(new URL('./runs', import.meta.url)));

export async function readyStore() {
  await mkdir(runDir, { recursive: true, mode: 0o700 });
}

export async function readRun(id) {
  return JSON.parse(await readFile(resolve(runDir, id + '.json'), 'utf8'));
}

export async function recent() {
  const files = (await readdir(runDir)).filter(name => idPattern.test(name.slice(0, -5)) && name.endsWith('.json'));
  const runs = await Promise.all(files.map(file => readRun(file.slice(0, -5))));
  return runs.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

export async function saveRun(run) {
  const temp = resolve(runDir, run.id + '.tmp');
  await writeFile(temp, JSON.stringify(run, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
  await rename(temp, resolve(runDir, run.id + '.json'));
}
