<h1 align="center">
  <a href="https://agenxy.app">
    <img src="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/character/landing-penguin.webp" height="76" alt="">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/logo/agenxy/svg/agenxy-wordmark-pink-dark.svg">
      <img src="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/logo/agenxy/svg/agenxy-wordmark-pink.svg" width="280" alt="agenxy">
    </picture>
  </a>
</h1>

<p align="center"><strong>내 AI 팀과 함께 회사를 운영하는 웹 사무실</strong></p>

<p align="center">
  <a href="https://agenxy.app">공식 사이트</a> ·
  <strong><a href="#quick-start">빠른 시작</a></strong> ·
  <a href="python/README.md">Python 가이드</a> ·
  <a href="docs/product/roadmap.md">로드맵</a>
</p>

<p align="center"><a href="README.md">English</a> · <strong>한국어</strong> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a></p>

<p align="center">
  <a href="https://www.npmjs.com/package/solosquad"><img alt="npm v1.4.3" src="https://img.shields.io/badge/npm-v1.4.3-CB3837"></a>
  <a href="python/pyproject.toml"><img alt="Python 3.12+" src="https://img.shields.io/badge/Python-3.12%2B-3776AB"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-555"></a>
</p>

## agenxy란?

**agenxy**는 1인 창업자와 소규모 기업을 위한 오픈소스 웹 사무실입니다. 브라우저에서 AI 팀에 일을 맡기고, 누가 어떤 일을 하고 있는지 확인하세요. 중요한 결정은 대표가 직접 승인하고, 팀이 완성한 보고서도 같은 사무실에서 받아볼 수 있습니다.

<p align="center">
  <a href="https://agenxy.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/assets/office/frames/style-evening.png?v=3">
      <img src="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/assets/office/frames/style-light.png?v=3" width="640" alt="웹 사무실에서 일하는 agenxy 펭귄 에이전트 팀">
    </picture>
  </a>
</p>

## 이렇게 일을 맡겨 보세요

> 경쟁사 세 곳의 요금제를 비교해 줘. 각 출처를 링크하고, 공개되지 않은 가격은 따로 표시해 줘. 우리 제품에서 시도해 볼 가격 실험도 하나 제안해 줘.

사무실에서 팀의 조사 진행 상황을 확인하고, 완성된 비교표를 보며 어떤 가격 실험을 진행할지 결정할 수 있습니다.

<a id="quick-start"></a>

## 빠른 시작

### 웹 사무실 둘러보기

[agenxy.app에서 데모를 신청](https://agenxy.app)하면 예시 회사의 사무실에서 세 가지 업무가 진행되는 모습을 볼 수 있습니다. 아래 npm 버전은 기존 Discord 봇을 실행합니다.

**SoloSquad**의 새 이름은 **agenxy**입니다. 이전이 진행되는 동안 패키지와 CLI는 `solosquad`를 사용합니다.

### npm으로 v1.4.3 설치하기

Node.js 20 이상, Git, Claude Code와 Discord 봇이 필요합니다. 봇 설정에서 Message Content Intent를 켜고 토큰을 준비한 뒤 새 작업 폴더에서 실행하세요.

```sh
npm install -g solosquad@1.4.3
solosquad init
solosquad doctor
solosquad bot
```

설정 마법사에서 Claude Code 인증과 봇 초대를 마치세요. 봇이 실행되면 명령 채널에 위 예시를 보내 보세요.

한 서버에서 봇과 스케줄러를 함께 실행하려면 마지막 명령으로 `solosquad bot` 대신 `solosquad start`를 사용하세요.

### v2 Python 엔진 개발하기

저장소를 복제한 뒤 루트에서 Python 3.12 이상과 `uv`로 CLI 실행을 확인하세요.

```sh
cd python
uv sync
uv run solosquad --help
```

[Python 가이드](python/README.md)에 따라 조직을 만들고 모델을 연결한 뒤 대화를 시작할 수 있습니다.

## 핵심 기능

- **[웹 사무실](web/src/views)** — 일을 맡기고 진행 상황과 결과를 한곳에서 확인합니다.
- **[대표 승인](docs/product/prd/v2.1.0_customer-web.md)** — 승인이 필요한 단계에 도달하면 팀은 대표의 결정을 기다린 뒤 다음 작업을 진행합니다.

### v1.4.3

- **[AI 팀](agents/specialists)** — Chief가 제품·엔지니어링·사업·브랜드 분야의 전문 에이전트 14명에게 일을 나눠 맡깁니다.
- **[업무 스킬](skills)** — 시장 조사, 제품 요구사항 작성, 회고에 필요한 절차를 재사용합니다.
- **[예약 실행](crons)** — 내장 스케줄러로 아침 브리핑과 저녁 회고를 실행합니다.
- **[조직별 메모리](docs/product/architecture.md)** — 회사별로 의사결정과 실험, 작업 기록을 분리해 보관합니다.

## 작동 방식

앞서 요청한 가격 비교를 예로 들면 다음과 같이 일을 나눌 수 있습니다.

```mermaid
flowchart TD
    A["요금제 비교 요청"] --> B["Chief"]
    B --> C["리서처 · 출처 수집"]
    B --> D["사업 전략 담당 · 요금제 비교"]
    C --> E["Chief · 결과 종합"]
    D --> E
    E --> F["비교표와 가격 실험 제안"]
```

작업 스레드에서 후속 질문으로 범위를 좁혀 보세요. 예를 들어 연간 결제 기준으로 좌석당 가격을 비교하고 사용 한도가 공개되지 않은 요금제를 따로 정리해 달라고 요청할 수 있습니다.

## 활용 사례

- **[시장 조사](skills/market-research/SKILL.md)** — 재고 관리 도구 세 개의 기본 요금제를 비교해 줘. 매장이 성장하면서 가장 먼저 부딪힐 사용 제한도 알려 줘.
- **[제품 개발](skills/prd/SKILL.md)** — 이 온보딩 인터뷰를 바탕으로 완료 조건과 미결 질문을 담은 한 페이지짜리 PRD를 작성해 줘.
- **[업무 자동화](skills/workflow-manager/SKILL.md)** — 이 영업 현황 파일로 주간 보고서 초안을 만들고, 다음 일정이 없는 거래를 표시해 줘.
- **[일상 운영](crons/morning-brief.md)** — 어제 내린 결정을 요약하고 오늘 내가 확인해야 할 실험을 정리해 줘.

## 아키텍처

[v2 웹 사무실](web/src/views)에서 업무와 승인 요청, 보고서를 확인할 수 있습니다. [Python 엔진](python/README.md)이 에이전트들의 작업을 조율합니다.

v1에서는 Discord 봇이 메시지를 Chief에게 전달합니다. 라우터가 작업에 맞는 지침을 선택하면 Chief가 전문 에이전트에게 직접 일을 맡깁니다. 스케줄러는 반복 작업을 실행합니다.

[메시지 라우팅](src/bot/agent-router.ts) · [Chief 실행 코드](src/bot/chief-runner.ts) · [예약 작업](crons)

## 문서

- [v1 CLI 사용법](https://github.com/jeseul-inc/agenxy/blob/baa7fcae5df30abfbd023a6515f1bd47fcca2d31/README.kr.md)
- [아키텍처](docs/product/architecture.md) · [변경 이력](CHANGELOG.md)

## [로드맵](docs/product/roadmap.md)

- **[v2.0 · Python](python/pyproject.toml)** — PyPI 배포를 준비하고 있습니다. 패키지가 공개되기 전까지는 위 소스 실행 방법을 이용하세요. 웹 작업 공간, 승인, 보고도 v2.0에 포함됩니다.
- **[v2.1](docs/product/prd/v2.1.0_customer-web.md)** — 홈페이지, 데모, 상담 문의
- **[v2.2 · curl / irm](docs/product/prd/v2.2.0_curl-irm-distribution.md)** — 초안에서는 macOS·Linux에 `curl`, Windows PowerShell에 `irm`을 사용할 예정입니다. 설치 프로그램은 버전별 릴리스 압축본을 SHA-256으로 검증한 뒤 초기 설정을 시작합니다.
- **[v2.3](docs/product/prd/v2.3.0_fde-agent-and-browser.md)** — 맞춤형 온보딩과 브라우저 자동화

## 커뮤니티와 지원

오류를 발견하면 먼저 [GitHub Issues](https://github.com/jeseul-inc/agenxy/issues)에서 비슷한 사례를 검색하세요. 새 이슈에는 버전, 운영체제, 재현 절차와 기대한 결과를 적고 로그에서 인증 정보를 지워 주세요.

## 기여하기

[기여 가이드](CONTRIBUTING.md)를 확인하세요. 전문 에이전트를 추가할 때는 기존 [에이전트 정의](agents/specialists)를 참고하고 PR에 실제 요청 예시를 포함해 주세요.

## 라이선스

[MIT 라이선스](LICENSE)를 적용합니다.
