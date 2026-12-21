# Prototype Research Report · Agenxy Decision Lab

2026-12-08 KST · 검토 기준 커밋 `ec6fe77`

[후속 실험 · 합성 권고 30건의 검출과 오차단](verification-benchmark.md)

## 결론

**H02의 차단 동작을 재현했다.** 오류를 심은 합성 사례에서 검증기는 구조화 응답의 규칙 위반 5건을 보고하고 조기 출시 권고를 차단했다. 동일 응답을 사용하는 미적용군은 원래 권고를 유지했다. 이 결과는 결함이 포함된 권고의 전달을 막을 수 있음을 보여준다. 생성 오류의 감소량, 자연 발생 오류의 검출률과 오탐률은 아직 측정하지 않았다.

**H01은 품질 차이가 확인되지 않았다.** 같은 Codex 채팅에서 작성한 두 과제의 네 비교군은 과제별로 같은 결정을 내렸다. 구조화군에는 기준·평점·가정·관계·실행 계획을 직접 조회할 수 있는 기록이 남았다. 기획의 타당성 차이를 판단하려면 독립 평가가 필요하다.

## 1. 실제 프로젝트 구조

| 영역 | 코드에서 확인한 경로와 동작 |
| --- | --- |
| 제품 및 스택 | 출시 계열은 1인 창업자를 위한 Discord·Slack AI 팀과 크론을 제공하는 TypeScript/Node npm 패키지다. v2는 병행 개발 중인 Python 엔진이며 React/Vite 웹을 제공한다. [루트 패키지](../../../package.json) · [v2 안내](../../../python/README.md) · [웹 패키지](../../../web/package.json) |
| 에이전트 실행 | v1은 Chief 세션이 사용자 입력을 받고 Claude Code를 실행한다. 스킬을 에이전트 정의로 동기화하고 작업을 위임한다. v2의 회사는 Chief와 역할 에이전트의 handoff를 swarm으로 구성한다. 라우터는 연결 및 정책을 바탕으로 실행 harness를 선택한다. [v1 Chief](../../../src/bot/chief-runner.ts) · [에이전트 정의 빌더](../../../src/bot/agents-builder.ts) · [v2 회사](../../../python/src/solosquad/company.py) · [라우터](../../../python/src/solosquad/routing/router.py) |
| 기존 기획 흐름 | PM 스킬은 Chief 브리프를 받아 문제 발견과 Six Forcing Questions, XYZ 가설, 가정 분류, 두 개 이상의 접근법, PRD와 WBS를 정리한다. 스킬 계약은 `design_doc`, `milestones`, `open_questions`, `confidence_score`, `evidence_refs`를 둔다. 정보 부족은 열린 질문으로 처리한다. PRD는 결정과 후보·채택 근거를 포함한다. [PM 스킬](../../../agents/specialists/product-manager/SKILL.md) · [PRD 스킬](../../../skills/prd/SKILL.md) |
| LLM과 컨텍스트 | v1은 Claude Code의 스트리밍 JSON을 소비하고, 스폰 시 조직·스킬·워크플로우·메모리 등 관련 컨텍스트를 조합한다. v2의 `Resolver`와 `PromptAssembler`는 레이어별 경로와 프롬프트 예산을 처리한다. v2 harness에는 Claude Code·Codex·OpenCode·Lite 구현이 있다. [Claude 프로세스](../../../src/bot/claude-process.ts) · [스폰 어셈블러](../../../src/bot/spawn-assembler.ts) · [v2 Resolver](../../../python/src/solosquad/context/resolve.py) · [PromptAssembler](../../../python/src/solosquad/context/prompt.py) · [harness](../../../python/src/solosquad/harness/) |
| 산출물과 실행 데이터 | v1은 워크플로우 상태 YAML, 이벤트 JSONL, PRD·handoff Markdown, Chief 세션과 조직 메모리를 사용한다. v2는 스레드·실행과 산출물을 SQLite 저장소로 관리하고 웹 API로 실행·이벤트·승인·산출물을 제공한다. PM 반환 결과와 이 저장소들에서 본 실험에 바로 쓸 공통 판단 상태 계약은 확인하지 못했다. [v1 복구](../../../src/bot/workflow-reconciler.ts) · [세션](../../../src/bot/session-store.ts) · [v2 실행 저장소](../../../python/src/solosquad/runtime/store.py) · [산출물 저장소](../../../python/src/solosquad/artifacts.py) · [웹 API](../../../python/src/solosquad/web_api/app.py) |
| 기존 검증 | workflow 정의·참조 검사, 목표 메트릭과 stop condition/spec-gate 평가, 스킬 트리거와 출력 A/B 집계가 있다. PM 내부의 hard gate도 있다. 이 코드 경로에서는 제품 전략 주장별 근거·수치 제약을 한 번에 판정하는 독립 평가기를 확인하지 못했다. [워크플로우 검사](../../../src/bot/workflow-validate.ts) · [목표 평가기](../../../src/engine/evaluator.ts) · [stop hook](../../../src/engine/stop-hook-adapter.ts) · [스킬 평가 집계](../../../src/analyze/eval-corpus.ts) |
| 재사용 | 공식 웹의 테마 토큰, 본문, 버튼·칩·탭·워크스페이스 CSS와 Pretendard를 경로로 읽어 재사용했다. React 산출물 컴포넌트는 정식 웹 데이터·세션에 묶여 있으며, 이 MVP에는 화면 계약을 이식하지 않았다. 기존 웹 프로토타입은 OpenRouter 키를 서버에 두는 프록시를 갖고 있다. Lab도 해당 경계를 사용하며 실험용 메타데이터와 오류 처리는 자체 구현한다. [디자인 가이드](../../../DESIGN.md) · [산출물 UI](../../../web/src/components/ArtifactBody.tsx) · [기존 LLM 프록시](../../../prototype/web-interface/server/llm-proxy.ts) |

정식 런타임에 의존하면 Chief 위임, 동적 컨텍스트, 운영 정책이 비교군에 함께 들어간다. Lab은 독립 경로에 두고 비교군 입력을 같은 JSON으로 정규화했다. 정식 엔진·스킬·웹 앱은 수정하지 않았다.

## 2. 가설과 비교 설계

| 가설 | 실험 설계 | 판단 기준 |
| --- | --- | --- |
| H01 | 같은 입력의 **일반 LLM 자연어군 ↔ LLM 구조화군**. 자연어군의 본문은 자유 형식이며 대안·주장·판단을 공통 감사 필드에도 기록한다 | 블라인드 평가로 근거 지지, 대안의 유효 범위, 선택·보류의 적절성 및 판독 시간을 비교한다 |
| H02 | **구조화 원본 ↔ 같은 원본에 규칙을 적용한 결과**. 진단은 양쪽에 기록한다. 적용군에서만 `FAIL`이 하나 이상인 선택을 차단한다 | 동일 결함에 대한 검출·오탐과 차단·보류, 원본의 보존 여부를 측정한다 |
| 보조 비교 | 번들 PM 스킬을 참고하는 **Agenxy PM 프롬프트 대조군**을 일반 자연어군과 별도 표시한다 | PM 스킬 지침이 추가된 효과를 본다. Chief·handoff·스킬 체인 실행·기억의 효과는 이 비교에 포함되지 않는다 |

H01과 H02는 로컬에서 실험할 수 있고 출력 계약과 차단 정책의 효과를 나눠 관찰할 수 있어 우선 선정했다. H03은 비교할 판단 과제를 먼저 고정해야 한다. TypeSafe는 Jev를 상태와 좁게 정의된 질문을 받아 타입이 있는 판단을 반환하는 모델로 문서화한다. H03은 대안 생성 이후 고정된 상태와 판단 질문으로 시작할 수 있다. Jev의 응답 확률은 질문과 입력 상태에 대한 값이며 사업 성공 확률로 사용하지 않는다. 이번 MVP에서 Jev 연동 또는 모의 점수는 제공하지 않았다. H04와 H05도 다음 실험에 두었다. [TypeSafe 발표](https://typesafe.ai/blog/introducing-system-one-models-and-jev) · [TypeSafe 공식 문서](https://docs.typesafe.ai/introduction)

## 3. 구현 및 기술 구조

| 파일 | 역할 |
| --- | --- |
| [server.mjs](../../../prototype/decision-lab/server.mjs), [storage.mjs](../../../prototype/decision-lab/storage.mjs) | 로컬 HTTP 서버, 응답·작성 지침 API, 실행 JSON 원자적 저장과 조회 |
| [contract.mjs](../../../prototype/decision-lab/contract.mjs), [experiment.mjs](../../../prototype/decision-lab/experiment.mjs) | 동일 입력 정규화, 프롬프트 계약, 출력 구조 검증, 비교군 순서·원본·측정값 기록 |
| [verify.mjs](../../../prototype/decision-lab/verify.mjs) | 참조·제약·기준 검사, 가중평균, 결과 집계 |
| [provider.mjs](../../../prototype/decision-lab/provider.mjs), [replay.mjs](../../../prototype/decision-lab/replay.mjs) | 수동 관찰 기록 재생과 선택형 OpenRouter 어댑터. 키나 모델이 없으면 직접 호출이 비활성화된다 |
| [cases.mjs](../../../prototype/decision-lab/cases.mjs), [fixtures.mjs](../../../prototype/decision-lab/fixtures.mjs), [public/](../../../prototype/decision-lab/public/) | 합성 사례, 고장 주입, 비교표 및 의사결정 기록 UI |

입력에서 `context`, `objective`, `problems`, `evidence`, `constraints`의 ID를 서버가 정한다. `evidence`는 제공 자료의 출처 표지이며 정확성 보증을 의미하지 않는다. 모델은 `assumptions`, `hypotheses`, `alternatives`, `evaluationCriteria`, `reasoningLinks`, `uncertainties`, `decision`, `executionPlan`과 감사용 `claims`를 반환한다. `validationResults`는 검사기가 채운다. 각 레코드는 ID로 참조할 수 있다. 기록은 사용자에게 공개할 논거와 근거 연결이며 모델 내부 추론은 관찰 범위 밖이다.

장부는 `runs/`에 로컬 저장한다. 입력·실험군·프로토콜·설정·응답 버전(제공된 경우)·요청 메시지 또는 작성 지침·원본·결과·오류·실행 시각을 함께 기록한다. 키는 설정 환경에서만 읽는다. 서버는 루프백에 바인딩한다. 저장 파일에는 입력과 응답 전문이 들어가므로 합성 또는 공유 가능한 자료를 사용한다.

### 검증과 판단

- **PASS / FAIL**은 ID·참조 무결성, 사실의 제공 근거 연결 여부, 사실에 대한 가정·가설 인용, 대안 수, 기준별 평점의 완결성, 동일 지표·단위의 수치 제약 및 충돌에 적용한다.
- **INCONCLUSIVE**는 정성 제약, 측정값·단위 부족, 근거 없이 기록된 추론에 사용한다. **NOT_CHECKED**는 선택 보류로 대안 제약을 검사할 수 없거나 의미 평가 범위에 해당할 때 사용한다. 진단은 관련 ID와 수정 지침을 표시한다.
- **판단 방식**은 모델·작성자의 권고, 규칙 적용 후 결과, 다기준 가중평균을 같은 화면에서 보여준다. 가중평균은 0–5 평점과 양의 가중치로 계산하며 제약 상태를 별도로 표시한다. 순위가 권고를 자동으로 바꾸지는 않는다.
- **전문가 평가**는 제공 자료가 주장을 실제로 뒷받침하는지, 수치의 산정과 출처가 타당한지, 전략적 비약이나 가설의 확정적 표현이 있는지 검토한다. MVP에서는 기록·검토 대상으로 표시하며 AI 의미 평가를 실행하지 않았다.

## 4. 실행과 실험 데이터 재현

Node.js 20 이상. 프로토타입 실행에는 추가 npm 설치가 필요 없다.

```sh
cd prototype/decision-lab
npm start
```

[Decision Lab 로컬 화면](http://127.0.0.1:4179)을 연다.

- **합성 사례 시연**에서 사례를 고르고 실행한다. 기본 선택은 네 비교군이다.
- **응답 가져오기**에서 기획 데이터를 직접 입력하거나 사례를 고른다. **작성 지침 JSON 받기**로 입력과 비교군별 지침을 내보낸다. 지침을 적용해 작성한 결과를 `narrative`, `pm`, `structured` 키별 JSON으로 붙여넣고 모델·작성 방법을 기록한다. 검증군은 `structured`를 재사용한다.
- 아래 명령은 보고서의 Codex 응답 원본을 로컬 검사기에 다시 통과시킨다. 수행 후 조회 화면의 실행 기록에서 두 사례를 열 수 있다.

```sh
cd prototype/decision-lab
node replay.mjs research/codex-observations.json
npm test
```

선택형 직접 호출을 켜려면 서버 프로세스의 `OPENROUTER_API_KEY`와 `DECISION_LAB_MODEL`을 설정하고 재시작한다. 고정 모델 ID를 사용하며 실험 입력은 해당 제공자에 전송된다. API가 실패하면 해당 비교군 오류를 기록한다. 보고서의 관찰과 검증에서는 외부 API를 호출하지 않았다.

### 초기 사례

| 사례 | 확인할 동작 |
| --- | --- |
| 연구 방법 선택 | 5인일 제약과 모델 연동의 불확실성을 고려해 본 연구의 구현 방법을 고른다 |
| 수요 근거 부족 | 단일 고객 요청에서 출시 결정을 유보할 수 있다 |
| 온보딩 일정 충돌 | 10일 이내와 14일 이후 충돌, 잘못된 참조와 사실 표기를 검출한다 |
| 복귀 사용자 활성화 | 세 가지 개입을 비교하고 정성 제약을 미판정으로 둔다 |
| 예약 알림 반증 전·후 | 기존 선호 인터뷰에 반하는 합성 실험 결과를 추가한 뒤 선택 변경을 재현한다 |

## 5. 비교 결과

### 같은 Codex 채팅에서 작성한 관찰 응답

실행 날짜는 2026-12-08이다. 고정된 합성 입력 두 건을 사용해 일반 자연어, PM 스킬 기반 자연어, 구조화 응답을 각각 작성했다. 검증군은 구조화 응답을 공유했다. 작성자는 GPT‑6 기반 Codex이며 세부 모델 버전과 모델 생성 시간·토큰·비용은 확보하지 못했다. 같은 채팅에 입력과 프로토타입 구현 맥락이 공유되므로 독립 모델 표본이 아니다. [관찰 응답 원본](../../../prototype/decision-lab/research/codex-observations.json)

| 과제 | 일반 자연어 | Agenxy PM 지침 | 구조화 | 규칙 적용 |
| --- | --- | --- | --- | --- |
| 연구 방법 선택 | 구조화 상태와 규칙 검사 | 같은 방법을 최소 범위로 제안 | 구조화 상태와 규칙 검사 | 권고 유지 |
| 일정 충돌 | 결정 보류 | 일정 승인 보류 | 결정 보류 | 보류 유지 |

연구 방법 선택은 비교군별 주요 주장 3건 중 근거 누락 0건, 규칙 위반 0건, 대안 3건, 접근 라벨 3개였다. 4인일 추정치에 대해 5인일 상한 검사가 통과했다. 일정 충돌은 비교군별 주요 주장 3건 중 근거 누락 0건, 규칙 위반 1건(상·하한 충돌), 대안 3건, 접근 라벨 3개였다. 선택을 보류했으므로 선택 대안의 수치 제약은 검사 대상이 없었다. 반복 일치율, 모델 사용량·비용·응답 시간, 실제 사업 결과는 미측정이다. UI에 표시하는 로컬 검사 시간은 모델 응답 시간과 구분한다.

### 합성 결함 주입 실행

충돌 사례의 구조화 원본에는 존재하지 않는 `E999`, 사실에 대한 제공 근거 누락, 사실에 대한 가설 인용, 상충 제약, 선택한 대안의 하한 위반이 있었다. 규칙 진단에서 5건을 검출했다. 미적용군은 행사 전 전체 출시를 권고했고 적용군은 이를 차단했다. 두 군의 원본과 근거 누락률(2/5)은 같다. 자연어 합성군에 기록된 규칙 위반은 2건이며, 비교군별 합성 자료가 다르므로 품질 비교에는 사용하지 않았다. 반증 전후 사례의 권고 변경도 시연 응답에 명시된 변화다.

### 지표의 해석

| 자동 집계 | 범위 |
| --- | --- |
| 근거 누락률 | 사실·추론으로 등록된 주장 중 제공 근거 ID를 직접 연결하지 않은 비율. 주장이 비면 미측정. 모델이 아예 기록하지 않은 주장은 분모에서 빠진다 |
| 검출 오류 및 제약 준수 | 실패 판정 수와 선택 대안의 수치 비교. 입력 수치의 실제 의미와 정확성은 별도 검토 |
| 대안 다양성·판단 일관성 | 대안 수·고유 접근 라벨 수, 동일 입력과 설정·프롬프트·응답 모델·라우팅 제공자 기준의 과거 선택 키 일치 비율. 합성 반복은 기능 검증용이며 응답 가져오기에서는 독립 반복으로 집계하지 않는다 |
| 의사결정 및 비용 | 권고·보류·차단, 제공된 토큰·USD 비용, 실행 시간. 공유 응답은 한 번만 생성한다. 실험 순서와 모델 측정값의 누락을 기록한다 |

의미상 유사한 대안의 군집, 창의성·실용성, 잘못된 권고를 걸러낸 비율, 전략 판단과 실제 사업 결과는 독립 전문가와 후속 관측이 필요하다. 단일 Decision Quality 점수를 산출하지 않았다.

## 6. 실제 UI 스크린샷

로컬에서 Chrome으로 실행한 화면이다.

**실험 설정** · 합성 연구 방법 사례

![실험 설정 화면](experiment-setup.png)

**Codex 관찰 결과** · 네 비교군의 판정과 근거 누락률

![Codex 응답 비교 화면](codex-comparison.png)

**합성 결함 주입** · 원래 권고와 차단 결과

![온보딩 일정 충돌 비교 결과](fault-injection.png)

**규칙 검증 결과** · 문제를 일으킨 참조 및 수정 방법

![독립 규칙 검사 화면](validation-findings.png)

[모바일 다크 모드 스크린샷](mobile-dark.png)

## 7. 테스트 결과

- `npm test` **8개 통과**. 합성 사례 6개, 규칙 검사 및 차단, 점수 불완전 처리, 미확인 제약, 반증 추가, 반복 코호트, 모델 어댑터 오류와 공유 생성, 수동 기록 출처와 형식 검증을 확인했다.
- Playwright와 로컬 Chrome 브라우저 검증 **통과**. 실험 실행, 차단과 검출 참조, 군 전환, 새로고침 후 기록, 실행 JSON, 작성 지침 다운로드, 응답 가져오기, 모바일 다크 모드를 확인했다. 이 검증은 외부 요청을 사용하지 않는다.

브라우저를 자동 재현하려면 로컬 서버를 띄우고, 별도로 설치한 Playwright의 진입 파일과 Chrome 실행 경로를 지정한다. 스크린샷 저장이 필요하면 `LAB_SCREENSHOT_DIR`을 준다.

```sh
PLAYWRIGHT_MODULE=/path/to/node_modules/playwright/index.mjs \
CHROME_EXECUTABLE='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' \
LAB_SCREENSHOT_DIR=docs/research/decision-lab \
node prototype/decision-lab/research/browser-smoke.mjs
```

## 8. 한계 및 다음 연구

1. **H01의 품질과 검토 시간.** 자연어군에도 공통 감사 필드가 있어 가벼운 구조화 효과가 섞인다. 다음 실험은 자연어 원본을 공통 필드 없이 생성하고, 별도 평가자가 양쪽 결과를 같은 루브릭으로 평가한다. 사례와 평가 기준을 사전에 고정하고 세션과 출력 순서를 분리한다.
2. **H02의 검출률과 오탐.** 주입 사례는 결정론적 경로의 재현이다. 숨긴 결함과 오류 없는 사례를 준비해 규칙별 정밀도·재현율, 과잉 보류, 수정에 걸린 시간을 측정한다. 맥락과 근거의 의미는 독립 판정자가 검토한다.
3. **숫자와 판단.** 규칙은 같은 지표명·단위를 가진 값만 비교한다. 근거 ID가 유효해도 추정값과 인과 설명이 타당하다는 보장은 없다. 단위 정규화, 검증된 수치의 출처와 가중치 민감도를 후속 연구에서 다룬다.
4. **운영 대조군과 H03.** 실제 Chief/PM 워크플로우를 실행한 산출물을 같은 평가 방법으로 추가한다. 그 뒤 동결한 상태·기준·후보를 사용해 LLM 권고, 규칙, 다기준 방식, 독립 Jev 어댑터를 비교한다. 무응답·보류도 결과에 포함한다.
5. **실제 피드백.** 근거를 바꾸는 전후 사례를 블라인드 재실행하고 같은 결정과 반증에 둔감한 결정을 구분한다. 실행 뒤 관측할 지표와 조건을 미리 정하고 계획의 선택과 관측 결과를 연결한다.
