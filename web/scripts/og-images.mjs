// Draws the link-preview images (PRD v2.1.2 §3.1 ①): 1200 × 630, one per language, the logo and the
// landing's own headline → src/marketing/brand/og/{ko,en,zh-Hans}.png. Run by hand when the logo or the
// headline changes; the PNGs are committed. Not part of the build.
//
//   node scripts/og-images.mjs      (needs Playwright with Chromium — not a dependency of this package)
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const web = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const out = join(web, 'src/marketing/brand/og');
mkdirSync(out, { recursive: true });
const font = readFileSync(join(web, 'public/fonts/PretendardVariable.woff2')).toString('base64');

const server = await createServer({ root: web, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' });
const browser = await chromium.launch();
try {
  const { marketingMessages } = await server.ssrLoadModule('/src/marketing/messages/index.ts');
  const { BRAND_BODY, BRAND_POINT, BRAND_VIEWBOX } = await server.ssrLoadModule('/src/marketing/brand/paths.ts');
  const { HREFLANG } = await server.ssrLoadModule('/src/marketing/routes.ts');
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  // no bold Chinese face on the machine that draws these: the zh headline keeps one regular weight throughout
  for (const [locale, words] of Object.entries(marketingMessages)) {
    // the light theme's tokens (src/styles/tokens.css): --bg · --ink · --cheek
    await page.setContent(`<!doctype html><html lang="${locale}"><style>
      @font-face { font-family: P; src: url(data:font/woff2;base64,${font}); font-weight: 45 920; }
      body { margin: 0; width: 1200px; height: 630px; box-sizing: border-box; padding: 84px 88px; display: flex; flex-direction: column; justify-content: space-between;
        background: #EEE9DF; color: #1E1C17; font-family: P, 'Noto Sans CJK SC', 'Noto Sans SC', 'WenQuanYi Zen Hei', sans-serif; }
      h1 { margin: 0; max-width: 960px; font-size: 80px; line-height: 1.2; letter-spacing: -0.03em; font-weight: 700; word-break: keep-all; text-wrap: balance; }
      p { margin: 0; font-size: 32px; }
    </style><svg viewBox="${BRAND_VIEWBOX}" height="72" width="350"><path fill="#1E1C17" d="${BRAND_BODY}"/><path fill="#E01FAE" d="${BRAND_POINT}"/></svg>
    <h1${locale === 'zh-CN' ? ' style="font-weight:400"' : ''}>${words['landing.hero.title']}</h1><p>${words['landing.hero.eyebrow']}</p></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: join(out, `${HREFLANG[locale]}.png`) });
  }
} finally {
  await browser.close();
  await server.close();
}
