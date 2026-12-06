---
id: wiki:rule-holiday-lead-time-buffer
type: Rule
title: 국경절·춘절 전후 리드타임 7일 가산
entities: []
owner_role: sourcing
sources:
  - doc:chats/wechat_internal_hanwi.txt
confidence: 0.8
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 국경절·춘절 전후에는 공급사 리드타임에 7일을 더해 납기와 선적 일정을 잡는다.
severity: warn
statement: 국경절·춘절 전후에는 공급사 리드타임에 7일을 더해 납기와 선적 일정을 잡는다.
rule_candidates:
  - r27
---

# 국경절·춘절 전후 리드타임 7일 가산

## 규칙
- 국경절이나 춘절 전후에는 공급사 리드타임에 7일을 더한다.[^1]
- 모든 공급사에 적용하며 선적·납기 일정과 선적 서류 작성일 계산에 반영한다.[^1]

## 근거
- 박도현, 사내 위챗 2026-11-25: "국경절이나 춘절 전후엔 공급사 리드타임에 7일 더해서 잡아."[^1]

## 예외
- 확인된 예외 없음. '전후'의 구체적인 기간은 정해지지 않았다.

[^1]: chats/wechat_internal_hanwi.txt — "국경절이나 춘절 전후엔 공급사 리드타임에 7일 더해서 잡아."
