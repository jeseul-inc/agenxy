// What `route add` accepts (PRD §3.6.2): the company code and the company server. The same code
// rules as the Worker's src/route.ts.

export const CODE = /^[a-z0-9]{3,20}$/;

/** { ok, code } or { ok: false, error } — "demo" and "…demo" are reserved for the demo login. */
export function checkCode(raw) {
  const code = String(raw ?? '')
    .normalize('NFKC')
    .trim()
    .toLowerCase();
  if (!CODE.test(code)) return { ok: false, error: 'a company code is 3–20 letters a-z or digits' };
  if (code.endsWith('demo')) return { ok: false, error: `"${code}" is reserved: "demo" and codes ending in "demo" belong to the demo login` };
  return { ok: true, code };
}

/**
 * A customer without its own domain gets a subdomain of the agency's (decision 68-6), and its name is the
 * company code (2026-12-21 — user: "서브 도메인을 회사 이름으로 만들어지게 해줘"): code `rosyocean` →
 * https://rosyocean.agenxy.app. `route add <code>` without a server uses it.
 */
export const AGENCY_DOMAIN = 'agenxy.app';
export const agencyServer = (code) => `https://${code}.${AGENCY_DOMAIN}`;

/** checkServer, and a server under the agency's domain must be the code's own subdomain — nothing else under agenxy.app. */
export function checkRouteServer(code, raw, opts = {}) {
  const server = checkServer(raw ?? agencyServer(code), opts);
  if (!server.ok) return server;
  const host = new URL(server.url).hostname;
  if ((host === AGENCY_DOMAIN || host.endsWith(`.${AGENCY_DOMAIN}`)) && host !== `${code}.${AGENCY_DOMAIN}`) {
    return { ok: false, error: `under ${AGENCY_DOMAIN} the server is the company code's own subdomain: ${agencyServer(code)}` };
  }
  return server;
}

/** https://host (no path, query, user or fragment); http://localhost · 127.0.0.1 only with allowLocal. */
export function checkServer(raw, { allowLocal = false } = {}) {
  let u;
  try {
    u = new URL(String(raw ?? '').trim());
  } catch {
    return { ok: false, error: 'not a URL' };
  }
  const local = u.hostname === 'localhost' || u.hostname === '127.0.0.1';
  if (!(u.protocol === 'https:' || (allowLocal && local && u.protocol === 'http:'))) return { ok: false, error: 'the company server must be https://' };
  if (u.username || u.password || u.search || u.hash || (u.pathname && u.pathname !== '/')) return { ok: false, error: 'only the origin: https://office.example.com' };
  return { ok: true, url: u.origin };
}
