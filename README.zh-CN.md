<h1 align="center">
  <a href="https://agenxy.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/logo/agenxy/svg/agenxy-wordmark-pink-dark.svg">
      <img src="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/logo/agenxy/svg/agenxy-wordmark-pink.svg" width="280" alt="agenxy">
    </picture>
  </a>
</h1>

<p align="center"><strong>面向独立创业者和小型企业的开源 AI 团队</strong></p>

<p align="center">
  <a href="https://agenxy.app">官网</a> ·
  <strong><a href="#quick-start">快速开始</a></strong> ·
  <a href="python/README.md">Python 指南</a> ·
  <a href="docs/roadmap.md">路线图</a>
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.kr.md">한국어</a> · <strong>简体中文</strong> · <a href="README.ja.md">日本語</a></p>

<p align="center">
  <a href="https://www.npmjs.com/package/solosquad"><img alt="npm v1.4.3" src="https://img.shields.io/badge/npm-v1.4.3-CB3837"></a>
  <a href="python/pyproject.toml"><img alt="Python 3.12+" src="https://img.shields.io/badge/Python-3.12%2B-3776AB"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-555"></a>
</p>

在 Discord 中布置任务，负责协调的智能体 Chief 会将工作分配给各个专业智能体，再汇总结果。v1 基于 Claude Code，支持定时工作流，各组织的记忆相互独立。

**SoloSquad** 已更名为 **agenxy**。迁移期间，软件包和命令行工具仍使用 `solosquad`。

## 试试这个任务

> 比较三家竞争对手的定价页面，附上各自的来源链接，标明未公开的价格，并为我们的产品提出一个定价实验。

你可以在同一个 Discord 讨论串中追问，也可以安排每日简报或每周回顾。

<a id="quick-start"></a>

## 通过 npm 安装 v1.4.3

请准备 Node.js 20 或更高版本、Git、Claude Code 和 Discord 机器人。启用 Message Content Intent，备好机器人令牌，然后在新工作目录中运行以下命令。

```sh
npm install -g solosquad@1.4.3
solosquad init
solosquad doctor
solosquad bot
```

按照向导完成 Claude Code 身份验证并邀请机器人。启动后，在命令频道发送上面的示例。

## 使用 v2 Python 引擎开发

克隆仓库后，在根目录使用 Python 3.12 或更高版本和 `uv` 检查命令行工具。

```sh
cd python
uv sync
uv run solosquad --help
```

按照 [Python 指南](python/README.md) 创建组织、连接模型并开始对话。

### 发布计划

- **[v2.0 · Python](python/pyproject.toml)** — 正在准备通过 PyPI 发布。在软件包发布前，请使用上面的源码运行方式。
- **[v2.3.0 · curl / irm](docs/prd/v2.3.0_agency-connection.md)** — 草案计划在 macOS 和 Linux 上使用 `curl`，在 Windows PowerShell 中使用 `irm`。安装程序将通过 SHA-256 校验版本压缩包，再进入初始设置。

## 相关文档

- [v1 命令行参考](https://github.com/jeseul-inc/agenxy/blob/baa7fcae5df30abfbd023a6515f1bd47fcca2d31/README.md)
- [架构](docs/architecture.md) · [更新日志](CHANGELOG.md)
- [贡献指南](CONTRIBUTING.md) · [GitHub Issues](https://github.com/jeseul-inc/agenxy/issues) · [MIT](LICENSE)
