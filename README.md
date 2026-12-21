<h1 align="center">
  <a href="https://agenxy.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/logo/agenxy/svg/agenxy-wordmark-pink-dark.svg">
      <img src="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/logo/agenxy/svg/agenxy-wordmark-pink.svg" width="280" alt="agenxy">
    </picture>
  </a>
</h1>

<p align="center"><strong>An open-source AI team for solo founders and small businesses</strong></p>

<p align="center">
  <a href="https://agenxy.app">Website</a> ·
  <strong><a href="#quick-start">Quick start</a></strong> ·
  <a href="python/README.md">Python guide</a> ·
  <a href="docs/roadmap.md">Roadmap</a>
</p>

<p align="center"><strong>English</strong> · <a href="README.kr.md">한국어</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a></p>

<p align="center">
  <a href="https://www.npmjs.com/package/solosquad"><img alt="npm v1.4.3" src="https://img.shields.io/badge/npm-v1.4.3-CB3837"></a>
  <a href="python/pyproject.toml"><img alt="Python 3.12+" src="https://img.shields.io/badge/Python-3.12%2B-3776AB"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-555"></a>
</p>

Give your team a task in Discord. A lead agent called Chief splits the work among specialists and brings their findings back to you. This multi-agent system uses Claude Code in v1 and supports scheduled workflows and separate memory for each organization.

Formerly **SoloSquad**. The package and CLI still use `solosquad` during the transition to **agenxy**.

## Try a task

> Compare three competitors’ pricing pages. Link to each source, flag missing prices, and suggest one pricing experiment for our product.

You can follow up in the same Discord thread. For recurring work, schedule a morning briefing or a weekly review.

<a id="quick-start"></a>

## Install v1.4.3 from npm

Start with Node.js 20+, Git, Claude Code and a Discord bot. Enable Message Content Intent and have your bot token ready. Run these commands in a new workspace.

```sh
npm install -g solosquad@1.4.3
solosquad init
solosquad doctor
solosquad bot
```

Follow the setup wizard to authenticate Claude Code and invite the bot. Once it starts, send the example above in your command channel.

## Develop with the v2 Python engine

From a repository checkout, use Python 3.12+ and `uv`. Check the CLI before setting up a workspace.

```sh
cd python
uv sync
uv run solosquad --help
```

Follow the [Python guide](python/README.md) to initialize an organization, connect a model and start a chat.

### Distribution roadmap

- **[v2.0 · Python](python/pyproject.toml)** — PyPI packaging is in progress. Use the source checkout until a release is published.
- **[v2.3.0 · curl / irm](docs/prd/v2.3.0_agency-connection.md)** — The draft proposes `curl` for macOS/Linux and `irm` for Windows PowerShell. The installer will verify a versioned release archive with SHA-256 before onboarding.

## Resources

- [v1 CLI reference](https://github.com/jeseul-inc/agenxy/blob/baa7fcae5df30abfbd023a6515f1bd47fcca2d31/README.md)
- [Architecture](docs/architecture.md) · [Release notes](CHANGELOG.md)
- [Contributing](CONTRIBUTING.md) · [GitHub Issues](https://github.com/jeseul-inc/agenxy/issues) · [MIT](LICENSE)
