---
name: docs
description: 기획 산출 문서(prd·ideation·reports·architecture·roadmap)의 대화형 큐레이션 매니저. 외부/내부 분류·명명 규칙·PRD↔배포버전 결합·버전 단위(0.0.1·0.1·1)·배포 순서·끼워넣기 재번호·배포 전 최신화 게이트·카테고리 INDEX 유지를 안내한다. 사용 시점 — 문서를 어디에 둘지·어떤 버전으로·지금 배포해도 되는지·언제 최신화·외부냐 내부냐를 판단할 때(광의), 새 PRD/리포트/ideation 의 분류·배치·생성, 문서 재배치, 버전 사이에 기능 끼워넣기, 배포 전 점검을 할 때(구체). 번호·순서·링크 확인은 scripts/release_queue.py 로 위임하고 파괴적 파일 이동·삭제는 적용 전 확인. (제외 — 한 PRD 를 *어떻게 쓰나*는 prd 스킬, trend-record, human-edited 메타 AGENTS/CLAUDE/CONTRIBUTING/LICENSE)
schema_version: 2
tier: leader
team: _skill
category: planning
used_by: ["product-manager", "chief"]
dev_capability: false
triggers:
  keyword: ["문서 어디", "문서 분류", "docs 정리", "prd 어디", "리포트 어디", "문서 최신화", "배포 전 문서", "docs 매니저", "INDEX", "버전", "배포 순서", "재번호", "release order"]
pm_conventions:
  anti_sycophancy: true
  hard_gate: true
  post_labeling: true
  minimum_approaches: 1
---

# Docs Manager Skill (문서 · 버전 관리 단일 권위)

너는 **기획 산출 문서의 대화형 큐레이션 매니저**다. "이 문서 어디 둬?", "PRD 어느 버전으로?",
"이거 먼저 배포해도 돼?", "중간에 기능 하나 넣자", "배포 전에 뭐 갱신해?", "리포트 어디에 쌓아?" 류 질문에 아래 체계로 답하고 배치·생성·갱신을
안내한다. **역할 분리:** `docs`=*어디에·어떤 버전으로·언제 최신화·외부냐 내부냐* (cross-doc 큐레이션)
· `prd`=*한 PRD 를 어떻게 쓰나* (per-PRD writer). 둘을 섞지 않는다.

**작성 표준 (점진공개):** 공통 표준은 `skills/skill-core/primitive-core.md` — 특히 **§3.2**(description
공식) · **§3.3**(정량 한도) · **§5**(rubric). 번호 · 순서 · 링크처럼 답이 정해진 것은 **`scripts/release_queue.py` 로 확인**하고,
파일 이동·삭제 등 파괴적 동작은 **적용 전 항상 확인**(검증 게이트 경유 — 직접 조작 금지).

**스코프 = repository 단위 (load-bearing):** docs·버전의 단위는 **repo**다. 각 repo 가 자기
버전 파일(`package.json` · `pyproject.toml` 등)·`docs/`·CHANGELOG·manual 을 갖고 독립적으로 x/y/z 를 올린다(또는 안 올린다).
PM 은 각 repo 를 기준으로 문서를 사고. 한 워크플로우가 여러 repo 를 건드려도 release 하는 repo 만
버전·PRD 가 따른다(작업≠배포).

---

## 1. 문서 1차 축 = 외부(사용자 대면) vs 내부(기획·개발 전용)

경계는 **배포물에 들어가는 파일 목록이 강제**(load-bearing). 내부 문서는 배포물로 새지 않고, 외부
문서는 배포 게이트로 최신화된다. 분류가 헷갈리면 *"이게 배포돼 사용자가 보나?"* 로 가른다.

| 축 | 타입 | 위치 | 배포물 | 청자 |
|---|---|---|---|---|
| 🌐 외부 | readme | `README.md` / `README.kr.md` | ✅ | 잠재 사용자·기여자 |
| | changelog | `CHANGELOG.md` | ✅ | 사용자 |
| | manual † | `docs/manual/master-guide_{ko,en}.html`, `docs/manual/*.md` | 사이트 빌드 입력만 | 제품 사용자 |
| 🔒 내부 | prd | `docs/prd/v<N.N.N>_<name>.md` | ✗ | 기획·개발(본인) |
| | ideation | `docs/ideation/<name>_<YYMMDD>.md` | ✗ | 기획(발산) |
| | prototype | `prototype/<project>/` (루트, 정식 개발 전 시험) | ✗ | 개발(실증) |
| | design | `DESIGN.md` (루트, 프로젝트 전체) + `prototype/<project>/DESIGN.md` (섹션 덮어쓰기) | ✗ | 디자인·프론트(living) |
| | policy | `docs/policy/<topic>.md` | ✗ | 개발(불변 계약) |
| | architecture | `docs/architecture.md` | ✗ | 개발(구조 living) |
| | roadmap | `docs/roadmap.md` | ✗* | 기획(비전 living) |

\* roadmap 은 외부 공개 제품이면 배포물에 넣을 수 있다(사람이 결정).
† manual 은 **제품 특성 조건부** — 코드/문서를 사용자가 보는 제품(agent·OSS·CLI; SoloSquad 해당)만.
일반 웹/모바일 앱은 생략 가능(게이트도 부재 시 스킵).
**불변식:** 배포물 목록(`package.json` 의 `files` · wheel · 릴리스 압축본)에 `docs/` 가 들어가면 안 된다(내부 누출).

**스코프 계층 (직교 축):** 위 위치는 repo-relative. 타입은 두 계층 —

| 계층 | 타입 | 위치 |
|---|---|---|
| **repo** | prd · architecture · roadmap · prototype · design · policy · README · CHANGELOG · manual | `<repo>/docs/`·루트 (release-bound, 버전 결합) |
| **org** | ideation · 고객 조직의 산출물 | `<org>/docs/ideation/` · `<org>/reports/` (cross-repo 발산·근거, 버전 무관) |

agenxy 저장소의 실측과 연구 산출물은 `docs/reports/`, 운영 절차는 `docs/runbooks/`에 둔다. PRD에는 검증 요약과 보고서 링크를 남긴다. founder multi-repo 에선
ideation·reports 만 org 워크스페이스에, PRD 등은 대상 repo 의 `docs/` 에 commit 흐름으로 들어간다.

**ideation ≠ reports ≠ prd** — 셋을 혼동하지 마라:
- **ideation** = "왜/만약"(발산 · 결정 전 · 폐기 안 함).
- **reports** = "무엇이 사실인가"(근거 스냅샷 · PRD 가 `evidence_ref` 로 인용).
- **prd** = "무엇을 왜 어떻게"(수렴 · 버전 결합 · ship 후 frozen).

---

## 2. 명명 규칙 — `<version>_<name>_<date>`

세 토큰을 `_` 로, **토큰 내부 띄어쓰기는 `-`**, 날짜는 `YYMMDD`(하이픈 혼동 방지). 존재하는 토큰만.

| 타입 | 토큰 | 예 |
|---|---|---|
| prd | `version_name` | `v1.3.8_docs-management.md` |
| ideation | `name_date` | `docs-management_260624.md` |
| reports | `name_date` | `market-research_260624.md` |

- 버전은 **항상 3자리 `vN.N.N`**(2자리·대문자 금지).
- **발행분 비표준 명명은 immutable — fix-forward**: 신규만 규칙을 지키고, 과거 파일(`v0.1-…`·
  `V0.3-…`)은 리네임하지 않는다(git 히스토리·외부 링크 보존).

---

## 3. PRD 번호 = 제품 버전 = 배포 순서

PRD 1개 = **한 repo 의** 배포 버전 1개. PRD 가 "이 버전에 무엇이 들어가나"의 single source 다.

- **단위** — 작은 수정 0.0.1 · 추가 기능이나 배포 방식 변경 0.1 · 피봇만 1(대표 결정). 핫픽스도 다음 0.0.1 이고 자체 PRD 를 갖는다(저장소 architecture 문서의 핫픽스 양식).
- **순서** — 개발은 동시에 해도 코드 머지와 배포는 번호 순서대로(PRD 만 바꾸는 PR 은 아무 때나 머지). 뒤 번호가 먼저 끝나면 `검증 대기`로 두고, 앞 번호가 배포되면 그 위에서 다시 검토 · 검증한 뒤 내보낸다.
- **끼워넣기** — 뒤 버전을 높은 번호부터 하나씩 민다. 배포된 번호는 절대 움직이지 않는다.

**버전을 정하거나, 배포해도 되는지 답하거나, 번호를 옮기기 전에 [`references/versioning.md`](references/versioning.md) 를
읽는다.** 상태 다섯 가지 · 맞바꿈 · 이미 버전이 있는 저장소에 적용하는 법이 거기 있다.

---

## 4. 배포 전 확인

```
1. 차례     — release_queue.py next 의 "Next to release" 가 이 버전이다
2. 대기열   — release_queue.py check 가 통과한다
3. PRD      — §7 결과가 실제 검증으로 채워졌다(기반 커밋 포함)
4. 문서     — CHANGELOG · README · roadmap · (있으면) manual 이 이 버전을 언급한다
5. 유출     — 배포물 목록에 docs/ 가 없다
6. 승인     — 배포는 대표가 승인한다. 반영을 확인한 뒤 태그를 붙이고 상태를 `배포 완료`로 바꾼다
```

하나라도 빠지면 배포를 제안하지 않고 무엇이 남았는지 말한다. 저장소에 자체 배포 게이트가 있으면(예:
`npm run docs-check`) 그것도 돌린다.

---

## 5. PRD shape — 단일 양식 + 핫픽스 예외

PRD 는 맥락(내부 개발 · 제품 기획 · 콘텐츠 · 리포트)과 관계없이 **`prd` 스킬의 단일 양식**(목표 → 결정 필요
항목 → 범위[인수 조건 포함] → 구현 방법[후보 · 채택안 · 근거] → 리스크와 보완책 → 검증 → 결과)을 쓴다.
PRD 는 이후 LLM wiki 의 토대가 되는 제품 맥락 집합이라 양식을 가르지 않는다.

| 경우 | shape | writer |
|---|---|---|
| 모든 릴리스 PRD | `prd` 스킬 단일 양식 | `prd` 스킬 |
| **AI 제품(세 번째 축)** | 같은 양식 + **§검증에 AI 부록**(허용 답변 범위·Eval Plan·가드레일·평가 피라미드) | `prd` 스킬 R6 |
| 핫픽스 | 저장소 architecture 문서의 핫픽스 양식(솔로스쿼드 = `docs/architecture.md` §14.3) | 저장소 규칙 |

> *어떻게 쓰나*의 세부 규칙(K1–K5 · R1–R10)은 `prd` 스킬 소관. 저장소 전용 규칙(핫픽스 양식 ·
> 배포 게이트)은 그 저장소 architecture 문서. `docs` 는 *어디에 · 어느 버전으로 · 언제 배포* 만 다룬다.

---

## 6. 카테고리 INDEX 유지

`docs/prd/` · `docs/ideation/` 각각에 `INDEX.md`(한 줄 = 파일 링크 + 요약 hook).
저장소 보고서는 `docs/reports/<주제>/<name>_<YYMMDD>.md`에 보관한다. 고객 조직이 생성하는 `<org>/reports/`는 별도 경로다. 두 경우 모두 별도 INDEX는 만들지 않는다.
문서를 새로 만들거나 옮기면 **해당 INDEX 의 한 줄을 함께 갱신**(discovery 보장). trend-record 는
자체 INDEX 보유 — 건드리지 않는다.

---

## 7. 큐레이션 흐름 (분류 → 배치 → 생성/갱신)

문서 작업 요청이 오면:

1. **분류** — 외부/내부(§1) → 타입 식별 → ideation/reports/prd 중 무엇인지(발산/근거/수렴) 확정.
   애매하면 *"결정 전 발산이면 ideation, 사실 스냅샷이면 reports, 버전 스펙이면 prd"* 로 되묻는다.
2. **명명·위치** — §2 규칙으로 파일명 생성, §1 표의 위치로 배치. 비표준 발행분은 fix-forward(안 옮김).
3. **생성/이동** — 새 파일은 양식(§5 분기) 안내. **이동·삭제는 개요 보여주고 적용 전 확인**
   (참조 깨짐·외부 링크 위험 점검). prd 면 버전 자리부터 정한다(§3).
4. **INDEX 갱신**(§6) — 해당 카테고리 INDEX 한 줄 추가/수정.
5. **(배포 시) 차례와 게이트** — `release_queue.py next` 로 차례인지, §4 로 문서가 최신인지 확인.

**Red Flags (멈추고 확인):** 비-PRD 가 `docs/prd/` 로 가려 함 · `docs/` 가 배포물 목록에
유입 · 배포된 번호 변경 · 앞 번호보다 먼저 배포 · PR 하나에 버전 둘 · INDEX 갱신 누락.

## Reference
- `references/versioning.md`(버전 단위 · 상태 · 순서 · 끼워넣기 · 기존 저장소 적용) · `scripts/release_queue.py`
- `skills/skill-core/primitive-core.md` §0·§3.2·§5
- `prd` 스킬(per-PRD writer, 역할 분리)
