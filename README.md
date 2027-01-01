<h1 align="center">
  <a href="https://agenxy.app">
    <img src="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/character/landing-penguin.webp" height="76" alt="">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/logo/agenxy/svg/agenxy-wordmark-pink-dark.svg">
      <img src="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/logo/agenxy/svg/agenxy-wordmark-pink.svg" width="280" alt="agenxy">
    </picture>
  </a>
</h1>

<p align="center"><strong>Run your company with an AI team in a web-based office</strong></p>

<p align="center">
  <a href="https://agenxy.app">Website</a> ·
  <strong><a href="#quick-start">Quick start</a></strong> ·
  <a href="python/README.md">Python guide</a> ·
  <a href="docs/product/roadmap.md">Roadmap</a>
</p>

<p align="center"><strong>English</strong> · <a href="README.kr.md">한국어</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a></p>

<p align="center">
  <a href="https://www.npmjs.com/package/solosquad"><img alt="npm v1.4.3" src="https://img.shields.io/badge/npm-v1.4.3-CB3837"></a>
  <a href="python/pyproject.toml"><img alt="Python 3.12+" src="https://img.shields.io/badge/Python-3.12%2B-3776AB"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-555"></a>
</p>

## What is agenxy?

**agenxy** is an open-source virtual office for solo founders and small businesses. Open it in your browser to assign work to your AI agents, see who’s doing what, approve important decisions and review the team’s reports.

<p align="center">
  <a href="https://agenxy.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/assets/office/frames/style-evening.png?v=3">
      <img src="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/assets/office/frames/style-light.png?v=3" width="640" alt="The agenxy AI team in its virtual office">
    </picture>
  </a>
</p>

## Try a task

> Compare three competitors’ pricing pages. Link to each source, flag missing prices, and suggest one pricing experiment for our product.

In the office, you can follow the research as it happens and review the comparison before deciding which experiment to run.

<a id="quick-start"></a>

## Quick start

### Explore the web office

[Request a demo at agenxy.app](https://agenxy.app) to watch three workflows in a sample company. The demo uses example data. The npm release below runs the original Discord bot.

Formerly **SoloSquad**. The package and CLI still use `solosquad` during the transition to **agenxy**.

### Install v1.4.3 from npm

Start with Node.js 20+, Git, Claude Code and a Discord bot. Enable Message Content Intent and have your bot token ready. Run these commands in a new workspace.

```sh
npm install -g solosquad@1.4.3
solosquad init
solosquad doctor
solosquad bot
```

Follow the setup wizard to authenticate Claude Code and invite the bot. Once it starts, send the example above in your command channel.

On a single host, use `solosquad start` instead of `solosquad bot` to run the bot and scheduler together.

### Develop with the v2 Python engine

From a repository checkout, use Python 3.12+ and `uv`. Check the CLI before setting up a workspace.

```sh
cd python
uv sync
uv run solosquad --help
```

Follow the [Python guide](python/README.md) to initialize an organization, connect a model and start a chat.

## Core features

- **[Web office](web/src/views)** — Assign tasks, track progress and review results in one place.
- **[Approvals](docs/product/prd/v2.1.0_customer-web.md)** — When a workflow reaches an approval step, the team waits for your decision before continuing.

### v1.4.3

- **[AI team](agents/specialists)** — Chief coordinates 14 specialists across product, engineering, business and brand.
- **[Reusable skills](skills)** — Use a research plan, a product brief or a retrospective as a starting point.
- **[Scheduled tasks](crons)** — Run a morning briefing and an evening review with the built-in scheduler.
- **[Organization memory](docs/product/architecture.md)** — Keep each business’s decisions, experiments and work history in its own workspace.

## How it works

For the pricing request above, the team could divide the work like this.

```mermaid
flowchart TD
    A["Pricing question"] --> B["Chief"]
    B --> C["Researcher • collect sources"]
    B --> D["Business strategist • compare plans"]
    C --> E["Chief • combine findings"]
    D --> E
    E --> F["Pricing comparison and proposed experiment"]
```

Reply in the task thread to refine the result. For example, ask Chief to compare annual prices per seat and list plans with undisclosed limits.

## Use cases

- **[Market research](skills/market-research/SKILL.md)** — Compare the entry plans of three inventory tools. Include the first usage limit a growing store would hit.
- **[Product development](skills/prd/SKILL.md)** — Turn these onboarding interviews into a one-page PRD with acceptance criteria and open questions.
- **[Business automation](skills/workflow-manager/SKILL.md)** — Draft a weekly sales review from this pipeline export. Flag deals without a next step.
- **[Daily operations](crons/morning-brief.md)** — Summarize yesterday’s decisions and list the experiments that need my attention today.

## Architecture

The [v2 web office](web/src/views) brings together tasks, approvals and reports. The [Python engine](python/README.md) coordinates the agents behind it.

In v1, the Discord bot passes messages to Chief. The router selects specialist instructions, and Chief delegates directly to specialists. The scheduler runs recurring jobs alongside the bot.

[Message routing](src/bot/agent-router.ts) · [Chief execution](src/bot/chief-runner.ts) · [Scheduled jobs](crons)

## Documentation

- [v1 CLI reference](https://github.com/jeseul-inc/agenxy/blob/baa7fcae5df30abfbd023a6515f1bd47fcca2d31/README.md)
- [Architecture](docs/product/architecture.md) · [Release notes](CHANGELOG.md)

## [Roadmap](docs/product/roadmap.md)

- **[v2.0 · Python](python/pyproject.toml)** — PyPI packaging is in progress. Use the source checkout until a release is published. The web workspace, approvals and reporting are part of v2.0.
- **[v2.1](docs/product/prd/v2.1.0_customer-web.md)** — Homepage, live demo and consultation requests
- **[v2.2 · curl / irm](docs/product/prd/v2.2.0_curl-irm-distribution.md)** — The draft proposes `curl` for macOS/Linux and `irm` for Windows PowerShell. The installer will verify a versioned release archive with SHA-256 before onboarding.
- **[v2.3](docs/product/prd/v2.3.0_fde-agent-and-browser.md)** — Guided onboarding and browser automation

## Community & support

Search [GitHub Issues](https://github.com/jeseul-inc/agenxy/issues) before reporting a bug. Include the version, operating system, steps and expected result. Remove credentials from logs.

## Contributing

Read the [contribution guide](CONTRIBUTING.md). For a new specialist, start with an existing [agent definition](agents/specialists) and include an example request in your pull request.

## License

Released under the [MIT License](LICENSE).
