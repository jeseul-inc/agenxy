// The second half of `npm run build:marketing` (PRD v2.1.2 §4.1): draws every public page in every
// language into marketing/public, with the sitemap, robots.txt, llms files and `_headers`.
//
//   vite build --mode marketing && node scripts/prerender.mjs
//
// What is drawn is src/marketing/prerender.tsx, built for Node into a scratch folder first.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';
import { build } from 'vite';

const web = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repo = resolve(web, '..');
const pub = join(repo, 'marketing', 'public');
const scratch = join(web, '.prerender'); // inside web/, so Node finds node_modules

// the manual is HTML and is read with the browser's parser (dev/manual.ts)
globalThis.DOMParser = new JSDOM('').window.DOMParser;

/** Which files hold a page's words: the page is as new as the newest of them. */
const M = 'web/src/marketing/messages';
const WORDS = [`${M}/ko.ts`, `${M}/en.ts`, `${M}/zh-CN.ts`];
const sources = (path) => {
  if (path === '/') return [...WORDS, `${M}/faq.ts`, `${M}/home.ts`, `${M}/visuals.ts`];
  if (path.startsWith('/docs/')) return ['docs/product/manual/master-guide_ko.html', 'docs/product/manual/master-guide_en.html'];
  return { '/company': WORDS, '/changelog': ['CHANGELOG.md'], '/privacy': [`${M}/policy.ts`], '/terms': [`${M}/terms.ts`] }[path] ?? [`${M}/catalog.ts`, `${M}/scenarios.ts`, `${M}/stories.ts`, `${M}/visuals.ts`, `${M}/sections.ts`, `${M}/seo.ts`];
};
const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
let history = false;
try {
  history = git('rev-parse', '--is-shallow-repository') === 'false';
} catch {
  // no git here
}
if (!history) console.warn('prerender: no full git history — the sitemap goes out without lastmod');
const days = new Map();
/** The day of the last commit that touched the page's words — a rebuild alone does not move it. */
const modified = (path) => {
  if (!history) return undefined;
  if (!days.has(path)) days.set(path, git('log', '-1', '--format=%cs', '--', ...sources(path)) || undefined);
  return days.get(path);
};

try {
  await build({
    root: web,
    mode: 'marketing',
    logLevel: 'warn',
    build: { ssr: 'src/marketing/prerender.tsx', outDir: scratch, emptyOutDir: true, copyPublicDir: false },
  });
  const { renderSite } = await import(pathToFileURL(join(scratch, 'prerender.js')).href);
  // Public IndexNow proof belongs to the marketing domain only.
  const indexNowKey = '7991da13901244b9879cab5d900add2b';
  writeFileSync(join(pub, `${indexNowKey}.txt`), indexNowKey);
  const files = await renderSite(readFileSync(join(pub, 'index.html'), 'utf8'), modified);
  for (const [rel, text] of files) {
    const to = join(pub, rel);
    mkdirSync(dirname(to), { recursive: true });
    writeFileSync(to, text);
  }
  mkdirSync(join(pub, 'og'), { recursive: true });
  for (const lang of ['ko', 'en', 'zh-Hans']) copyFileSync(join(web, 'src/marketing/brand/og', `${lang}.png`), join(pub, 'og', `${lang}.png`));
  copyFileSync(join(repo, 'identity/logo/agenxy/web/icon-512.png'), join(pub, 'og', 'logo.png'));
  console.log(`prerender: ${files.size} files into marketing/public`);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
