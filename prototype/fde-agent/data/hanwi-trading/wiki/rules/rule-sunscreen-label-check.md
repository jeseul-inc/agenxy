---
id: wiki:rule-sunscreen-label-check
type: Rule
title: 선크림 자외선 차단 표시·책임판매업 번호 확인
entities:
  - sku:F01
  - cus:allday-beauty
owner_role: sourcing
sources:
  - doc:chats/kakao_allday_beauty.txt
confidence: 0.75
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 선크림은 한글 라벨에 자외선 차단 표시와 책임판매업 번호가 있는지 확인한 뒤 선적한다.
severity: warn
statement: 선크림은 한글 라벨에 자외선 차단 표시와 책임판매업 번호가 있는지 확인한 뒤 선적한다.
rule_candidates:
  - r7
---

# 선크림 자외선 차단 표시·책임판매업 번호 확인

## 규칙
- 선크림은 자외선 차단 표시와 책임판매업 번호 기재를 확인해야 한다.[^1]
- 한글 라벨 점검 시 두 항목을 체크리스트에 포함한다.[^1]

## 근거
- 올데이뷰티 최유진, 카카오 2026-11-20: "선크림은 자외선 차단 표시와 책임판매업 번호 확인이 필요합니다."[^1]

## 예외
- 확인된 예외 없음. 선스틱 등 다른 자외선 차단 제품에 적용할지는 확인되지 않았다.

[^1]: chats/kakao_allday_beauty.txt — "선크림은 자외선 차단 표시와 책임판매업 번호 확인이 필요합니다."
