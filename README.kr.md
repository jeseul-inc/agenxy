<h1 align="center">
  <a href="https://agenxy.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/logo/agenxy/svg/agenxy-wordmark-pink-dark.svg">
      <img src="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/logo/agenxy/svg/agenxy-wordmark-pink.svg" width="280" alt="agenxy">
    </picture>
  </a>
</h1>

<p align="center"><strong>1인 창업자와 소규모 비즈니스를 위한 오픈소스 AI 팀</strong></p>

<p align="center">
  <a href="https://agenxy.app">공식 사이트</a> ·
  <strong><a href="#quick-start">빠른 시작</a></strong> ·
  <a href="python/README.md">Python 가이드</a> ·
  <a href="docs/roadmap.md">로드맵</a>
</p>

<p align="center"><a href="README.md">English</a> · <strong>한국어</strong> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a></p>

<p align="center">
  <a href="https://www.npmjs.com/package/solosquad"><img alt="npm v1.4.3" src="https://img.shields.io/badge/npm-v1.4.3-CB3837"></a>
  <a href="python/pyproject.toml"><img alt="Python 3.12+" src="https://img.shields.io/badge/Python-3.12%2B-3776AB"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-555"></a>
</p>

Discord에서 일을 맡기면 총괄 에이전트인 Chief가 전문 에이전트에게 작업을 나누고 결과를 모아 전달합니다. v1은 Claude Code로 실행되며, 반복 업무를 예약하고 조직별로 업무 기록을 분리할 수 있습니다.

**SoloSquad**의 새 이름은 **agenxy**입니다. 이전이 진행되는 동안 패키지와 CLI는 `solosquad`를 사용합니다.

## 이렇게 일을 맡겨 보세요

> 경쟁사 세 곳의 요금제를 비교해 줘. 각 출처를 링크하고, 공개되지 않은 가격은 따로 표시해 줘. 우리 제품에서 시도해 볼 가격 실험도 하나 제안해 줘.

같은 Discord 스레드에서 이어서 질문할 수 있습니다. 매일 아침 브리핑을 받거나 주간 회고를 진행하도록 예약할 수도 있습니다.

<a id="quick-start"></a>

## npm으로 v1.4.3 설치하기

Node.js 20 이상, Git, Claude Code와 Discord 봇이 필요합니다. 봇 설정에서 Message Content Intent를 켜고 토큰을 준비한 뒤 새 작업 폴더에서 실행하세요.

```sh
npm install -g solosquad@1.4.3
solosquad init
solosquad doctor
solosquad bot
```

설정 마법사에서 Claude Code 인증과 봇 초대를 마치세요. 봇이 실행되면 명령 채널에 위 예시를 보내 보세요.

## v2 Python 엔진 개발하기

저장소를 복제한 뒤 루트에서 Python 3.12 이상과 `uv`로 CLI 실행을 확인하세요.

```sh
cd python
uv sync
uv run solosquad --help
```

[Python 가이드](python/README.md)에 따라 조직을 만들고 모델을 연결한 뒤 대화를 시작할 수 있습니다.

### 배포 계획

- **[v2.0 · Python](python/pyproject.toml)** — PyPI 배포를 준비하고 있습니다. 패키지가 공개되기 전까지는 위 소스 실행 방법을 이용하세요.
- **[v2.3.0 · curl / irm](docs/prd/v2.3.0_agency-connection.md)** — 초안에서는 macOS·Linux에 `curl`, Windows PowerShell에 `irm`을 사용할 예정입니다. 설치 프로그램은 버전별 릴리스 압축본을 SHA-256으로 검증한 뒤 초기 설정을 시작합니다.

## 관련 문서

- [v1 CLI 사용법](https://github.com/jeseul-inc/agenxy/blob/baa7fcae5df30abfbd023a6515f1bd47fcca2d31/README.kr.md)
- [아키텍처](docs/architecture.md) · [변경 이력](CHANGELOG.md)
- [기여 가이드](CONTRIBUTING.md) · [GitHub Issues](https://github.com/jeseul-inc/agenxy/issues) · [MIT](LICENSE)
