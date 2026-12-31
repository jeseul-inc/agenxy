# AGENTS.md

The one guide for every AI tool that works in this repository (Claude Code, Codex, Cursor and
others). There is no CLAUDE.md on purpose: Claude Code skips this file when one exists here or in a
parent folder (check with `/memory`). AI tools may change this file through a pull request; a person
merges it. Keep it under 150 lines: add a rule only when the same mistake happened twice, and leave
out what the code already says.

## What this is

**SoloSquad** sets up a company of AI agents for a customer: Chief takes requests, 14 specialists in
5 teams do the work, and the owner approves what is hard to undo. The public brand is **agenxy**
(agenxy.app, always lower case). Two generations live side by side:

- **v2** (`python/`, `web/`, `marketing/`): where the work happens.
- **v1** (`src/`, `bin/`, `test/`, `scripts/`, root `package.json`): the npm package 1.4.3. Hotfixes
  only, until v2.2.0 replaces npm with `curl`/`irm` install.

## Where things are

| Path | What |
|---|---|
| `python/` | v2 engine: CLI, agent runtime, harness adapters, web API |
| `web/` | Customer web app, and the landing and demo screens (marketing build) |
| `marketing/` | Cloudflare Worker behind agenxy.app |
| `agents/` `skills/` `teams/` `crons/` `user/` | What ships to a customer as the org package |
| `docs/` | Organization, ideas, research, reports and active business areas. Keep out of packages. See `skills/docs/SKILL.md` |
| `docs/product/manual/` `CHANGELOG.md` `README*.md` | Public documents: Korean and English manual, README in four languages |
| `DESIGN.md` | Design rules for every screen. Read it before touching UI |
| `identity/` `prototype/` | Brand records and experiments, never shipped |

The current state and past decisions are in `docs/product/roadmap.md` (§5.3 versions, §6 decision log).
How v2 is built is in `docs/product/architecture.md` §13.11 and in the PRD of the version that built it.

## Commands

```bash
# python/
uv sync
uv run ruff check . && uv run ruff format --check . && uv run mypy
uv run pytest -q                      # one file while iterating: uv run pytest -q tests/test_x.py

# web/
npm ci && npm run typecheck && npm test && npm run build
npm run gen                           # after changing python/src/solosquad/web_api/schemas.py

# marketing/
npm ci && npm run typecheck && npm test

# repository root
python3 skills/docs/scripts/release_queue.py check    # versions, order, INDEX and roadmap
npm ci && npm run build && npm test                   # v1 only
```

After changing anything in `agents/`, `skills/`, `teams/` or `crons/`, refresh the golden files or CI
fails: `npx tsx scripts/dump-asset-golden.ts > python/tests/golden/assets-v1.4.3.json` and
`npx tsx scripts/dump-validate-golden.ts > python/tests/golden/validate-v1.4.3.json`.

## Versions, PRDs and release order

**PRD number = product version = release order.** The full rules, shared with the agents we send to
customers, are in `skills/docs/references/versioning.md`. Read them before you pick a version, answer
"can this ship?", or move a number. In short:

- `0.0.1` changes something that exists. `0.1` makes something new possible or changes how the product
  is installed or deployed. `1` is a pivot and only the owner decides it.
- Every version has a PRD in `docs/product/prd/` (form: `skills/prd/SKILL.md`), an INDEX row and a roadmap row
  before work starts. That is how a number is claimed.
- Build in parallel, but merge code and release in number order. A PR that only changes PRDs or other
  docs can merge at any time. If your version finishes first, set it to `검증 대기`, leave the PR open
  and wait. When its turn comes, rebase on the released version, review what overlaps, run the
  acceptance criteria again and record it in PRD §7.
- A new feature in the middle pushes later versions back one at a time
  (`release_queue.py shift --at N.N.N`, preview first). Released numbers never move.
- Each PRD says when its version is done, as a checklist under `## 완료 조건`: shipped and checked live
  for a product change, the goal reached for work that ships nothing. Every box ticked means `완료`. A
  merge alone is never enough; agenxy.app is deployed after the merge, once the owner approves.
- What can only be checked later goes under `## 관찰 영역` (when, who, what) and does not hold up the next
  version. Known defects and anything you can check now stay in the conditions.
- A PRD is a living document. Update it in the pull request that changes the facts: decisions, what
  turned out differently, check results, what was learned.

## Working alongside other tools

Several AI tools work here at the same time, so:

- Start from the latest `main` and look at open pull requests for the same version or files.
- One version per pull request. Name the branch after it: `feat/v2.1.5-release-queue`.
- Leave another tool's branch alone. If a number or file you both use moves, tell them in the PR.
- Commit messages are imperative and say why. Explain dependency changes in the PR body.
- Decisions the owner makes go into the roadmap decision log with the date.

## Easy to get wrong

- **The repository is public.** No secrets, customer details or open security findings about private
  repositories in code, docs, commits or pull requests.
- An agent's prompt carries its own `SKILL.md` body and a list of its skills, not the skill bodies. A
  rule an agent must never break belongs in the agent's `SKILL.md`.
- `web/src/api/schema.json` and `types.gen.ts` are generated. Change the pydantic models instead.
- Customer-facing text exists in ko, en and zh-CN. Change all of them together.
- Text files are read and written with `encoding="utf-8"`; paths go through `pathlib` or `path.join`.
  macOS, Linux and Windows are all supported.
- Release archives must never contain `docs/` or `identity/`.
- PRDs and design documents are written in Korean, code and comments in English. A comment says why.

## Never change

- Published migrations: `src/migrations/scripts/**` and `marketing/migrations/**`. Add a new one.
- `src/engine/**`: v1's evaluation contract, frozen until v1 is removed.
- Published CHANGELOG entries and git tags. Corrections go into the next version. In a finished PRD the
  goal, completion conditions and decisions stay as they were; dated results and lessons may be added.
- Decision IDs and closed decisions in PRDs. Supersede them, don't delete them.

## Needs the owner's yes

- Merging to `main`, deploying, publishing, tagging a release.
- Swapping version numbers, releasing out of order, or loosening a PRD's completion conditions.
- Force-pushing `main` or a tag (never), `--no-verify`, deleting data or someone else's branch.
