<h1 align="center">
  <a href="https://agenxy.app">
    <img src="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/character/landing-penguin.webp" height="76" alt="">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/logo/agenxy/svg/agenxy-wordmark-pink-dark.svg">
      <img src="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/logo/agenxy/svg/agenxy-wordmark-pink.svg" width="280" alt="agenxy">
    </picture>
  </a>
</h1>

<p align="center"><strong>在网页办公室中与 AI 团队一起经营公司</strong></p>

<p align="center">
  <a href="https://agenxy.app">官网</a> ·
  <strong><a href="#quick-start">快速开始</a></strong> ·
  <a href="python/README.md">Python 指南</a> ·
  <a href="docs/product/roadmap.md">路线图</a>
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.kr.md">한국어</a> · <strong>简体中文</strong> · <a href="README.ja.md">日本語</a></p>

<p align="center">
  <a href="https://www.npmjs.com/package/solosquad"><img alt="npm v1.4.3" src="https://img.shields.io/badge/npm-v1.4.3-CB3837"></a>
  <a href="python/pyproject.toml"><img alt="Python 3.12+" src="https://img.shields.io/badge/Python-3.12%2B-3776AB"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-555"></a>
</p>

## 什么是 agenxy？

**agenxy** 是面向独立创业者和小型企业的开源虚拟办公室。打开浏览器即可向 AI 团队分配任务，查看每位智能体的工作进度，审批重要事项并阅读团队报告。

<p align="center">
  <a href="https://agenxy.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/assets/office/frames/style-evening.png?v=3">
      <img src="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/assets/office/frames/style-light.png?v=3" width="640" alt="在虚拟办公室工作的 agenxy 企鹅智能体团队">
    </picture>
  </a>
</p>

## 试试这个任务

> 比较三家竞争对手的定价页面，附上各自的来源链接，标明未公开的价格，并为我们的产品提出一个定价实验。

在办公室里跟踪调研进度，查看团队整理的对比表，再决定要开展哪项定价实验。

<a id="quick-start"></a>

## 快速开始

### 体验网页办公室

[在 agenxy.app 申请演示](https://agenxy.app)，通过示例公司的数据了解三项工作流程。下方的 npm 版本运行原有的 Discord 机器人。

**SoloSquad** 已更名为 **agenxy**。迁移期间，软件包和命令行工具仍使用 `solosquad`。

### 通过 npm 安装 v1.4.3

请准备 Node.js 20 或更高版本、Git、Claude Code 和 Discord 机器人。启用 Message Content Intent，备好机器人令牌，然后在新工作目录中运行以下命令。

```sh
npm install -g solosquad@1.4.3
solosquad init
solosquad doctor
solosquad bot
```

按照向导完成 Claude Code 身份验证并邀请机器人。启动后，在命令频道发送上面的示例。

在单台主机上，将最后一条命令换成 `solosquad start` 即可同时运行机器人和调度器。

### 使用 v2 Python 引擎开发

克隆仓库后，在根目录使用 Python 3.12 或更高版本和 `uv` 检查命令行工具。

```sh
cd python
uv sync
uv run solosquad --help
```

按照 [Python 指南](python/README.md) 创建组织、连接模型并开始对话。

## 核心功能

- **[网页办公室](web/src/views)** — 在同一处安排任务、跟踪进度并查看结果。
- **[负责人审批](docs/product/prd/v2.1.0_customer-web.md)** — 遇到审批环节时，团队会等待负责人做出决定再继续。

### v1.4.3

- **[AI 团队](agents/specialists)** — Chief 协调产品、工程、业务和品牌四个领域的 14 个专业智能体。
- **[可复用技能](skills)** — 复用市场调研、产品需求文档和复盘流程。
- **[定时任务](crons)** — 使用内置调度器运行晨报和晚间回顾。
- **[组织记忆](docs/product/architecture.md)** — 各组织分别保存决策、实验和工作记录。

## 工作原理

以上面的定价问题为例，团队可以这样分工。

```mermaid
flowchart TD
    A["比较价格"] --> B["Chief"]
    B --> C["研究员收集来源"]
    B --> D["业务策略师比较套餐"]
    C --> E["Chief 汇总结果"]
    D --> E
    E --> F["套餐对比表和定价实验"]
```

在任务讨论串中继续提问，例如要求按年付方案比较每个席位的价格，并列出未公开用量限制的套餐。

## 应用场景

- **[市场调研](skills/market-research/SKILL.md)** — 比较三款库存管理工具的入门套餐，指出店铺增长时最先遇到的用量限制。
- **[产品开发](skills/prd/SKILL.md)** — 根据这些新用户访谈写一页产品需求文档，列出验收标准和待确认的问题。
- **[业务自动化](skills/workflow-manager/SKILL.md)** — 根据销售数据起草周报，标出没有下一步计划的商机。
- **[日常运营](crons/morning-brief.md)** — 总结昨天的决策，列出今天需要我关注的实验。

## 架构

[v2 网页办公室](web/src/views)汇集任务、审批请求和报告。[Python 引擎](python/README.md)负责协调智能体的工作。

在 v1 中，Discord 机器人将消息交给 Chief。路由器选择对应的指令，Chief 直接将任务分配给专业智能体。调度器负责定期运行任务。

[消息路由](src/bot/agent-router.ts) · [Chief 执行逻辑](src/bot/chief-runner.ts) · [定时任务](crons)

## 文档

- [v1 命令行参考](https://github.com/jeseul-inc/agenxy/blob/baa7fcae5df30abfbd023a6515f1bd47fcca2d31/README.md)
- [架构](docs/product/architecture.md) · [更新日志](CHANGELOG.md)

## [路线图](docs/product/roadmap.md)

- **[v2.0 · Python](python/pyproject.toml)** — 正在准备通过 PyPI 发布。在软件包发布前，请使用上面的源码运行方式。网页工作区、审批与报告也属于 v2.0。
- **[v2.1](docs/product/prd/v2.1.0_customer-web.md)** — 官网、演示与咨询申请
- **[v2.2 · curl / irm](docs/product/prd/v2.2.0_curl-irm-distribution.md)** — 草案计划在 macOS 和 Linux 上使用 `curl`，在 Windows PowerShell 中使用 `irm`。安装程序将通过 SHA-256 校验版本压缩包，再进入初始设置。
- **[v2.3](docs/product/prd/v2.3.0_fde-agent-and-browser.md)** — 引导式配置和浏览器自动化

## 社区与支持

请先搜索 [GitHub Issues](https://github.com/jeseul-inc/agenxy/issues)。报告问题时请注明版本、操作系统、复现步骤和预期结果，并从日志中删除凭据。

## 参与贡献

请阅读[贡献指南](CONTRIBUTING.md)。添加智能体时，请参考现有的[智能体定义](agents/specialists)，并在拉取请求中附上示例任务。

## 许可证

采用 [MIT 许可证](LICENSE)。
