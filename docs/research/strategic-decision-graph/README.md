# Prototype Research Report · Strategic Decision Graph

2026-12-08 KST · 문서 기준 커밋 `ec6fe77`

이 연구의 목표는 AI가 불확실한 문제에서 여러 전략을 비교하고, 근거와 제약을 확인한 뒤 실행 결과에 따라 판단을 갱신할 수 있게 하는 것이다. 이번 단계에서는 그 과정에 필요한 **검증 가능한 의사결정 기록**을 만들었다. 실제 PRD에서 결정과 근거를 추출하고, 사람이 전제에 이의를 제기하면 관련 결정을 다시 검토하도록 표시한다.

## 1. 기존 연구와 구현의 발전

| 근거 | 확인한 변화와 실험에 재사용한 요소 |
| --- | --- |
| [로드맵](../../product/roadmap.md) · [CHANGELOG](../../../CHANGELOG.md) · [v1.3.5 PRD](../../product/prd/v1.3.5-planning-workflows.md) | 신규 구축·개선 2개 흐름과 6개 서브워크플로, 요구사항 리뷰 게이트가 생겼다. 당시 PRD 양식은 둘이었다. 완료한 결정에는 `B-D1` 같은 ID와 서술형 기록이 공존한다. [2fa4484](https://github.com/jeseul-inc/agenxy/commit/2fa4484) |
| [2026-06 기획 인사이트](../../ideation/260625-ai-planning-insights.md) · [PRD Skill](../../../skills/prd/SKILL.md) | 기획을 단일 정답 정의에서 허용 범위, 평가 자료, 가드레일 정의로 확장했다. 현재 스킬은 단일 양식을 쓰며 결정 ID, 후보, 채택·기각, 근거, 반증과 실측 결과를 누적한다. [7aece65](https://github.com/jeseul-inc/agenxy/commit/7aece65) |
| [v1.4.3 연구 워크플로우](../../product/prd/v1.4.3_research-workflow-implementation.md) · [가상 시장 수요 연구](../virtual-market-demand-simulation/) | 연구가 세 번째 내장 워크플로우가 됐다. 가설 수립 → 실험 반복 → 블라인드 백테스트 → 독립 검증 → 보고를 문서화했다. 시뮬레이션 연구는 C6의 소표본 5/5가 C7의 N=14에서 0.64로 낮아졌고 C8에서도 개선되지 않아, 원시 예측의 기능화를 보류했다. 그래프에 C6~C8의 실험과 결과 및 재평가 관계를 보존했다. [c4881cf](https://github.com/jeseul-inc/agenxy/commit/c4881cf) · [1b0d7ec](https://github.com/jeseul-inc/agenxy/commit/1b0d7ec) |
| [2026-08 재설계 ideation](../../ideation/260803-solosquad-architecture-redesign.md) · [v2.0.0 엔진 PRD](../../product/prd/v2.0.0_orchestration-and-harness-platform.md) | 호환 계약이 사라지면서 언어 결정을 다시 열었다. ideation 결정 19·20의 실행 그래프와 handoff 방향이 PRD의 I3 등으로 이어진다. Python 코드와 골든 테스트 구현도 확인했다. v2 PRD의 rev9는 이전 구현을 새 단일 양식으로 옮겼으므로 재서식화와 구현 시점을 구분했다. [5008899](https://github.com/jeseul-inc/agenxy/commit/5008899) · [a9bf921](https://github.com/jeseul-inc/agenxy/commit/a9bf921) · [f762419](https://github.com/jeseul-inc/agenxy/commit/f762419) |
| [v2.x 지식 온톨로지 PRD](../../product/prd/v2.x-knowledge-ontology.md) · [FDE 설계](../../../prototype/fde-agent/docs/product/architecture.md) | 온톨로지 문서의 파일 우선, 시점·출처, `derived_from` 등의 설계 개념을 재사용했다. FDE는 고객 자료를 추출하고 병합해 질문·검증·승인으로 이어가는 별도 실험이다. 온톨로지 PRD의 Markdown-LD와 외부 동기화는 설계 항목으로 취급했다. |
| [결정 백필](https://github.com/jeseul-inc/agenxy/commit/303e296) · [DESIGN.md](../../../DESIGN.md) | 최근 v2.1 변경에서 빠진 결정을 뒤늦게 기록한 사례도 있다. 결정의 존재와 기록 시각이 다를 수 있어 본 도구의 줄 위치는 선택한 Git 스냅샷에 고정한다. UI는 정식 웹의 테마, 표면, 타이포그래피를 사용했다. |

### PRD 규약 매핑

| 규약 | 이번 구현에 반영한 부분 |
| --- | --- |
| K1 안정 ID | `v2.0.0#I3`, `v1.3.5#B-D1`, `v1.4.3#AC-1`을 유지한다. 같은 문서에서 번호가 없는 일부 항목은 역할 키나 제목의 해시를 쓴다. 표시 줄 번호는 ID 계산에 쓰지 않는다. |
| K2 결정 이력 | 원본 Git 문서와 과거 채택·기각 관계를 보존한다. 사람의 수정안과 재검토는 별도 이벤트로 기록한다. |
| K3 출처 | 결정 → 선택 근거 → 문서상 결정 ID·링크·커밋으로 탐색한다. 노드와 관계에 원본 커밋, 줄 범위, 인용문을 붙인다. |
| K4 결과 | `§7 결과` 표와 연구 결과를 별도 노드로 추출한다. 계획, 추정, 관측 범위를 각각 남긴다. |
| K5 고정 메타 | 첫 메타 블록의 상태·유형·선행·대체 키와 추출에 쓰인 장·절 의미를 보존한다. 이전 양식은 문서별 제한된 파서를 사용한다. |
| R6 평가 | 실제 PRD의 AI 부록과 인수 조건을 기록한다. 후속 비교에서는 답변 허용 범위와 규칙·독립 평가·사람 평가의 층을 따로 둔다. |
| R9·R10 | 후보별 장점·비용·기각 이유, 채택 근거, 반증과 `I# → K#` 부작용을 구조화한다. 원문에 보강 필요로 적힌 반증은 검사 결과로 드러난다. |

## 2. FDE 재사용 선택

| 방법 | 장점 | 비용 |
| --- | --- | --- |
| FDE에 직접 추가 | React Flow의 노드 선택과 이웃 강조, Next 화면, SQLite, 질문·승인 UI와 추출 배선을 바로 쓸 수 있다. | 거래처·인보이스 등에 고정된 레인과 타입, 테넌트 데이터, 병합·거래 검증과 전략 판단의 계약을 함께 일반화해야 한다. |
| 독립 경로 **채택** | 체크아웃된 Git 문서만 있으면 실행된다. 형식 검사와 변경 영향 추적을 독립적으로 실험할 수 있다. | 그래프 상호작용과 피드백 입력을 작게 구현했다. 공용 그래프 컴포넌트 승격은 별도 검증이 필요하다. |

FDE의 [GraphView](../../../prototype/fde-agent/app/components/GraphView.tsx)에서 선택 노드와 이웃을 중심으로 보는 방식을, [SQLite 스키마](../../../prototype/fde-agent/app/db/schema.ts)에서 엔티티·관계와 provenance를 분리하는 방식을 가져왔다. [검증 파이프라인](../../../prototype/fde-agent/app/pipeline/validate.ts)은 코드 판정과 LLM 검토의 구분을 참고했다. [질문 화면](../../../prototype/fde-agent/app/app/questions/page.tsx)과 [승인 화면](../../../prototype/fde-agent/app/app/approvals/page.tsx)의 사람 판단 기록은 반박·수정안·재검토 이벤트로 적용했다. 원본 FDE는 수정하지 않았다.

## 3. 구현과 데이터 흐름

1. [sources.mjs](../../../prototype/strategic-decision-graph/sources.mjs)가 등록된 PRD·ideation·연구 문서 7개를 Git 커밋으로 고정한다.
2. [extract.mjs](../../../prototype/strategic-decision-graph/extract.mjs)가 헤딩, 표, R9 필드, 명시 참조를 읽는다. [annotations.mjs](../../../prototype/strategic-decision-graph/annotations.mjs)는 서술형 자료의 제한된 원문 위치를 연결한다. 원문에 직접 선언되지 않은 AI 해석은 `origin: inferred`, `status: unchecked`로 기록한다.
3. [verify.mjs](../../../prototype/strategic-decision-graph/verify.mjs)가 그래프 전체의 참조와 결정별 요건을 확인한다. 역방향 의존 관계는 전제 변경의 영향을 상위 결정으로 전파한다.
4. [server.mjs](../../../prototype/strategic-decision-graph/server.mjs)가 원문과 그래프를 로컬 UI에 제공한다. 반박·수정안·재검토 완료는 별도 JSON 이벤트로 저장하고 새로고침 때 같은 원본 위에 재적용한다. UI의 원문 이동은 Git 커밋과 줄에 고정된다.

그래프에는 목표, 문제, 관찰, 근거, 전제, 가설, 불확실성, 대안, 기준, 제약, 결정, 요구사항, 반증 조건, 실험, 결과를 담을 수 있다. 노드와 관계에 ID, 생성 주체, 출처, 버전, 검토 상태가 있다. 알려지지 않은 내용은 검증 화면에서 표시한다. 화면은 기록된 근거와 관계를 표시하며 모델 내부 추론은 관찰할 수 없다.

### 검증 경계

- **형식 검증**은 참조의 대상과 종류, R9 근거·반증 조건의 유무, 같은 지표·단위의 수치, 전제 변경의 전파를 확인한다.
- **의미 검토**는 연결된 근거가 주장을 실제로 지지하는지 판단해야 한다. 화면에서는 `NOT_CHECKED`로 표시한다.
- **실측 검증**은 실제 환경에서 확인할 가설을 드러낸다. 수요 보고서의 부분 지지 가설 H9에 의존하는 조건부 도입은 `INCONCLUSIVE`로 표시한다.

## 4. 실제 문서로 확인한 결과

기준 커밋에서 **7개 문서, 노드 348개, 관계 366개**를 추출했다. AI 추론 관계 4개는 명시 관계와 별도로 표시했다. 기준 스냅샷에서 깨진 내부 참조는 0건이었다. R9 결정의 반증 조건 누락 표시는 10건, 지원 가능한 형태의 근거 참조 누락 표시는 9건이었다. 후자의 집계에는 현재 파서가 인식하는 ID·링크·커밋으로 연결되지 않은 선택 근거도 포함된다. 전략 오류 수로 해석할 수 없다.

| 실제 사례 | 관측 |
| --- | --- |
| v2.0.0 `I3` | 자체 재구현 채택, 라이브러리 의존 기각, 골든 불일치라는 반증 조건, ideation 결정 19 및 구현 커밋 `a9bf921`을 원문에서 역추적했다. |
| v2.0.0 `I1` | 반증 조건이 보강 필요로 남아 형식 검사에서 미기록으로 표시됐다. |
| v2.0.0 `I12` / M12 | 실측 0.39%와 기준 60%를 비교해 통과했다. 검증 전용 수정안으로 기준을 0.2%로 입력하면 같은 측정값의 비교가 실패로 바뀌었다. 원문 기준은 유지됐다. |
| ideation의 Python 참조 구현 전제 | 반박하면 `I1`과 `I3`에 재검토가 열렸다. `I3`은 AI 추론 경로를 통한 영향으로 표시됐다. `I3`만 재검토 완료 처리했을 때 `I1`은 열린 상태를 유지했다. |
| 가상 시장 수요 연구 | C6 결과와 C7 재평가, C8 결과를 추적할 수 있다. 보정 시뮬레이션 조건부 도입에서 H9가 부분 검증된 상태로 남는다. |

Node 테스트 **8개**와 Chrome 브라우저 검증을 통과했다. 같은 Git 원본의 인용문 일치, 원문 줄 이동, 후보 비교, 수정안 채택과 이전 결정 보존, 전제 반박과 재검토, 수치 비교, 새로고침 후 이력, 오래된 화면의 저장 충돌, 모바일 다크 모드를 확인했다. 외부 모델 호출 없이 수행했다.

## 5. 실행 및 스크린샷

Node.js 20 이상과 Git 체크아웃이 필요하다. 기본 실행에는 추가 의존성 설치가 필요 없다.

```sh
npm --prefix prototype/strategic-decision-graph start
npm --prefix prototype/strategic-decision-graph test
node prototype/strategic-decision-graph/snapshot.mjs > /tmp/strategic-decision-graph.json
```

[로컬 UI](http://127.0.0.1:4182)를 열면 `I3` 결정이 표시된다. 그래프에서 근거 노드를 선택한 뒤 **이 기록에서 이어서 탐색**을 누르면 커밋 등 연결 근거를 더 확인할 수 있다. 로컬 피드백은 기본 `data/`에 저장되며 다른 경로는 `SDG_DATA_DIR`로 지정한다. 서버 시작 시 `SDG_REF`를 지정하면 다른 Git 커밋을 읽을 수 있다. 해당 커밋에도 등록된 문서 경로가 있어야 한다. 현재 화면은 단일 로컬 리뷰어용이다.

![I3 결정 그래프, PRD 원문, 채택안과 기각안](decision-and-prd.png)

[전제 반박 후 I3 재검토 화면](premise-feedback.png) · [가정한 수치 제약 위반 화면](constraint-check.png)

Chrome 자동 검증을 재현하려면 **새 임시 저장소**를 사용해 서버를 띄우고 다음을 실행한다. 테스트가 실제로 로컬 피드백을 기록한다.

```sh
SDG_DATA_DIR="$(mktemp -d)" npm --prefix prototype/strategic-decision-graph start
```

```sh
PLAYWRIGHT_MODULE=/path/to/node_modules/playwright/index.mjs \
CHROME_EXECUTABLE='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' \
SDG_SCREENSHOTS=docs/research/strategic-decision-graph \
node prototype/strategic-decision-graph/browser-smoke.mjs
```

## 6. 한계와 후속 연구

**현재 효용**은 결정 근거 추적, 누락과 제약 경고, 사람의 반박과 영향 범위 기록이다. **현재 한계**는 지원하는 Markdown 양식과 일부 수동 앵커, 아직 검증하지 않은 의미 해석, 출처가 확정된 단위 수치의 제한된 비교다. 추출 개수만으로 재현율이나 그래프의 품질을 판단할 수 없다. 외부 링크의 내용을 가져오거나 시장 효과를 증명하지 않으며, 기록된 피드백이 모델이나 정책을 자동으로 학습시키지도 않는다.

후속 실험은 [model.mjs](../../../prototype/strategic-decision-graph/model.mjs)의 A–D 비교 계약에서 시작한다. 동일한 과제의 사전 자료, 루브릭, 설정을 고정하고 각 비교군의 실행과 결과를 따로 저장한다.

| 군 | 바뀌는 부분 |
| --- | --- |
| A | 범용 LLM 자연어 기획 |
| B | 실제 Agenxy 기획 워크플로우 |
| C | 구조화 상태 기반 기획 |
| D | C의 구조화 상태를 공유하고 독립 검증과 판단을 적용 |

1. **추출과 판단을 별도로 평가한다.** 실제 PRD 표본에서 사람 두 명이 결정·근거·반증 관계를 독립 라벨링해 추출 오류를 측정한다. 전략 실험은 결정 당시 알 수 있었던 자료만 제공하고, 뒤의 결과는 평가·피드백에만 사용한다.
2. **창의성·논리·보류를 함께 측정한다.** R6에 따라 20~30개 과제의 허용 답변과 실패를 사전에 고정한다. 규칙은 명시된 강제 제약을 평가하고, 사람은 대안의 다양성·실용성과 핵심 주장 지지를 블라인드로 평가한다. 보류의 정확성과 검토 비용도 기록한다.
3. **형식 도구는 번역 가능한 식만 시험한다.** Z3로 명시적 상·하한, 일정 또는 자원 제약의 동시 충족 여부를 확인할 수 있는 후보 실험을 설계한다. 안정적인 불변식은 Lean에서 증명할 수 있는지 조사한다. 자연어를 식으로 변환할 때 발생하는 의미 손실과 원자료의 정확성은 따로 평가한다. [Z3 공식 가이드](https://microsoft.github.io/z3guide/docs/logic/intro/) · [Lean 공식 교재](https://lean-lang.org/theorem_proving_in_lean4/)
4. **Jev는 좁은 판단으로 비교한다.** TypeSafe가 문서화한 Choice·Score·Noul을 고정 후보 평가, 근거 지지 판정 등 미리 정한 질문과 연결한다. 규칙·LLM 판단과 같은 상태 및 라벨에서 보류, 정밀도, 지연, 비용을 비교한다. 모델의 응답 확률은 사업 성공 확률로 쓰지 않는다. 현재 Jev와 형식 도구는 조사만 진행했다. [TypeSafe 공식 문서](https://docs.typesafe.ai/introduction) · [Jev 발표](https://typesafe.ai/blog/introducing-system-one-models-and-jev)
5. **학습 여부는 실행 결과로 확인한다.** 반증 조건과 실측 기준을 실행 전에 고정하고, 결과를 연결한 뒤 전략 갱신 전후를 서로 다른 사례에서 비교한다. 시장 수요처럼 현실 관측이 필요한 가설에는 실제 행동 자료를 사용한다.
