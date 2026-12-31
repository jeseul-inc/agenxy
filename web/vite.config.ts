import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const here = dirname(fileURLToPath(import.meta.url));

// The character always comes from the production export. Only furniture has a fallback.
function officeAssets(): Plugin {
  const real = join(here, '..', 'assets', 'office', 'export');
  const stand = join(here, 'office-placeholder');
  const PREFIX = 'office-asset:';
  const pick = (file: string) => {
    const r = join(real, file);
    if (file === 'penguin.glb') return r;
    return process.env.OFFICE_ASSETS !== 'placeholder' && existsSync(r) ? r : join(stand, file);
  };
  return {
    name: 'solosquad-office-assets',
    enforce: 'pre',
    buildStart() {
      for (const f of ['office-kit.glb', 'penguin.glb']) this.info(`office ${f} <- ${pick(f)}`);
    },
    resolveId(id) {
      if (!id.startsWith(PREFIX)) return null;
      return `${pick(id.slice(PREFIX.length))}?url`;
    },
  };
}

/**
 * `import catalog from 'virtual:agent-catalog'` → the bundled agents' `display_name` and `summary`
 * (per language) from `agents/{main,specialists}/<id>/SKILL.md` frontmatter, read at build time.
 * The landing shows the team before anyone logs in, when `/api/…/agents` cannot answer — the same
 * words the app shows, from the same files.
 */
function agentCatalog(): Plugin {
  const ID = 'virtual:agent-catalog';
  const RESOLVED = `\0${ID}`;
  const agentsDir = join(here, '..', 'agents');
  const files = () =>
    ['main', 'specialists'].flatMap((group) => {
      const dir = join(agentsDir, group);
      if (!existsSync(dir)) return [];
      return readdirSync(dir)
        .map((id) => ({ id, file: join(dir, id, 'SKILL.md') }))
        .filter((f) => existsSync(f.file));
    });
  /** A `key:` block of `  <lang>: "<text>"` lines (YAML double-quoted strings are JSON strings here). */
  const block = (front: string, key: string): Record<string, string> | null => {
    const lines = front.split(/\r?\n/);
    const at = lines.findIndex((l) => l.trimEnd() === `${key}:`);
    if (at < 0) return null;
    const out: Record<string, string> = {};
    for (const line of lines.slice(at + 1)) {
      const m = /^\s+([A-Za-z-]+):\s*(".*")\s*$/.exec(line);
      if (!m) break;
      try {
        out[m[1]] = JSON.parse(m[2]) as string;
      } catch {
        out[m[1]] = m[2].slice(1, -1);
      }
    }
    return Object.keys(out).length ? out : null;
  };
  return {
    name: 'solosquad-agent-catalog',
    resolveId: (id) => (id === ID ? RESOLVED : null),
    load(id) {
      if (id !== RESOLVED) return null;
      const catalog: Record<string, { display_name: Record<string, string> | null; summary: Record<string, string> | null }> = {};
      for (const { id: agent, file } of files()) {
        this.addWatchFile(file);
        const text = readFileSync(file, 'utf8');
        const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? '';
        catalog[agent] = { display_name: block(front, 'display_name'), summary: block(front, 'summary') };
      }
      return `export default ${JSON.stringify(catalog)};`;
    },
  };
}

/**
 * `vite build --mode marketing` (decision 62): the same index.html with the marketing entry — the
 * landing, the login router, the demo login and the privacy policy, no app shell — written to
 * `../marketing/public` for the site Worker's static assets. Customer servers never serve the landing.
 */
function marketingEntry(): Plugin {
  return {
    name: 'solosquad-marketing-entry',
    // 'pre': before Vite reads the entry script out of the page
    transformIndexHtml: { order: 'pre', handler: (html) => marketingHtml(html) },
  };
}

/**
 * The marketing page's head (2026-11-27): the public brand is agenxy (lower case — the product inside
 * stays SoloSquad, the customer build keeps index.html as it is) — the title, a description and the
 * Open Graph tags for link previews.
 */
export const MARKETING_HEAD = {
  title: 'agenxy',
  description: '소규모 비즈니스 AX 솔루션 — 우리 회사를 AI 에이전트 회사로.',
} as const;
export const MARKETING_ICONS = {
  ico: '/src/marketing/brand/favicon.ico',
  svg: '/src/marketing/brand/favicon.svg',
  appleTouch: '/src/marketing/brand/apple-touch-icon.png',
} as const;
/**
 * Google Tag Manager (2026-12-05 — user: "구글 태그 매니저 설치해줘"): the container's tag right after
 * `<head>`, once per page — the marketing site only (customer servers never load it).
 */
export const MARKETING_GTM = 'GTM-WKVMJRKC';
export const marketingGtm = (id = MARKETING_GTM) =>
  [
    '<!-- analytics:start -->',
    '<script>',
    "      if (location.origin === 'https://agenxy.app') {",
    '      window.dataLayer = window.dataLayer || [];',
    '      window.gtag = function(){window.dataLayer.push(arguments);};',
    "      const page = new URL(location.origin + location.pathname);",
    "      for (const [key, value] of new URLSearchParams(location.search)) {",
    "        if (/^utm_(source|medium|campaign|content|term)$/.test(key) && /^[a-zA-Z0-9_-]{1,80}$/.test(value)) page.searchParams.set(key, value);",
    "      }",
    "      gtag('set', { page_location: page.href, page_referrer: document.referrer ? new URL(document.referrer).origin : '' });",
    "      dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});",
    "      const tag = document.createElement('script');",
    "      tag.async = true;",
    `      tag.src = 'https://www.googletagmanager.com/gtm.js?id=${id}';`,
    "      document.head.appendChild(tag);",
    "      }",
    '    </script>',
    '<!-- analytics:end -->',
  ].join('\n    ');
export function marketingHtml(html: string): string {
  const { title, description } = MARKETING_HEAD;
  const meta = [
    `<meta name="description" content="${description}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${title}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
  ].join('\n    ');
  // the agenxy logo's icons (2026-11-30, identity/logo/agenxy): Vite hashes them into the marketing build only
  const icons = [
    `<link rel="icon" href="${MARKETING_ICONS.ico}" sizes="48x48" />`,
    `<link rel="icon" href="${MARKETING_ICONS.svg}" type="image/svg+xml" />`,
    `<link rel="apple-touch-icon" href="${MARKETING_ICONS.appleTouch}" />`,
  ].join('\n    ');
  return html
    .replace(/<head>/, `<head>\n    ${marketingGtm()}`)
    .replace('/src/main.tsx', '/src/marketing/main.tsx')
    // the app's web manifest names the product (SoloSquad, installable office) — not this site
    .replace(/\s*<link rel="manifest"[^>]*>/, '')
    // a company server's page is never indexed (PRD v2.1.2 S6); this site is
    .replace(/\s*<meta name="robots"[^>]*>/, '')
    // the app's icons are the product's; the site has its own
    .replace(/\s*<link rel="(icon|apple-touch-icon)"[^>]*>/g, '')
    .replace(/<title>[^<]*<\/title>/, `${icons}\n    <title>${title}</title>\n    ${meta}`);
}

// The engine serves the build from the same origin (PRD v2.1.0 W5 · I2). In development,
// `solosquad serve` runs on 7420 and Vite proxies /api to it — still one origin for the
// browser, so the session cookie and CSRF token work the same way. No LLM call is ever
// made from here or from the browser: everything goes through the engine.
export default defineConfig(({ mode }) => {
  const marketing = mode === 'marketing';
  return {
    plugins: [react(), officeAssets(), agentCatalog(), ...(marketing ? [marketingEntry()] : [])],
    server: {
      port: 5180,
      // the request modal and the demo login share the registration-number, phone and password
      // rules with the marketing Worker and CLI (marketing/scripts/lib — one source of truth)
      // the developer pages read the manual and the changelog from the repository (2026-12-20) — a single
      // file is matched with its query (`?raw`), so the changelog is listed both ways
      fs: { allow: [here, join(here, '..', 'marketing', 'scripts', 'lib'), join(here, '..', 'docs', 'product', 'manual'), join(here, '..', 'CHANGELOG.md'), join(here, '..', 'CHANGELOG.md?raw')] },
      // SOLOSQUAD_API points the proxy at another engine (a second local demo on its own port);
      // in marketing mode /api is the marketing Worker (`wrangler dev`, 8787)
      proxy: { '/api': { target: process.env.SOLOSQUAD_API ?? (marketing ? 'http://127.0.0.1:8787' : 'http://127.0.0.1:7420'), changeOrigin: false } },
    },
    // the 3D chunk (three.js · R3F · drei) loads only on the office screen and the landing — the warning is expected there
    build: marketing
      ? { outDir: join(here, '..', 'marketing', 'public'), emptyOutDir: true, sourcemap: false, chunkSizeWarningLimit: 1100 }
      : { outDir: 'dist', sourcemap: false, chunkSizeWarningLimit: 1100 },
    test: {
      environment: 'jsdom',
      include: ['test/**/*.test.{ts,tsx}'],
    },
  };
});
