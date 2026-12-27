# Security Policy

## Reporting a vulnerability

Please do not open a public issue. Use GitHub's private form instead:
[Report a vulnerability](https://github.com/jeseul-inc/agenxy/security/advisories/new).
Only the maintainers can read it. Korean and English are both fine.

Tell us what an attacker could do, the version or commit, and the steps to reproduce it.
Leave out real customer data and working credentials.

We reply in the same thread, fix the problem before details are published, and credit you in the
advisory unless you ask us not to.

## What is covered

| Part | Covered |
|---|---|
| The v2 engine (`python/`, `web/`) on `main` | Yes |
| The website agenxy.app (`marketing/`) | Yes |
| The v1 npm package `solosquad` 1.4.x | Security fixes only |
| Older v1 versions and `prototype/` | No |

Please test on your own installation. Do not test against agenxy.app accounts or customer servers
that are not yours, and do not run load or denial-of-service tests.
