# Handoff

## Summary

- PRD와 ideation의 결정을 Git 줄 범위에 연결했다.
- 사람 피드백으로 원문을 보존한 채 재검토 표시를 갱신한다.
- 형식 판정, 의미 검토, 실측 필요를 분리한다.

## Artifacts

- [프로토타입 PRD](PRD.md)
- [분석·실험 결과·화면](../../docs/research/strategic-decision-graph/README.md)

## Key Decisions

- 로컬 독립 모듈에 파일 기반 원본과 그래프 출처를 유지한다.
- 문서 명시 관계와 AI가 해석한 관계를 구분한다.

## Context for Next Agent

- A–D 비교는 `model.mjs`의 계약에서 시작하며 이번 실험에는 실행 데이터가 없다.
- Git 기준 커밋과 사람 피드백 저장소 경계는 별개다.

## Open Questions

- 근거의 실제 지지 여부, 조건부 실행의 보류 비용, 실측 결과로 후보 선택을 개선하는지 후속 실험에서 검증한다.
