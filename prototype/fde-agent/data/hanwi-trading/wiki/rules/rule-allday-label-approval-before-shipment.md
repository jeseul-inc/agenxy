---
id: wiki:rule-allday-label-approval-before-shipment
type: Rule
title: 올데이뷰티 한글 라벨 승인 전 선적 금지
entities:
  - cus:allday-beauty
owner_role: sourcing
sources:
  - doc:chats/kakao_allday_beauty.txt
confidence: 0.8
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 올데이뷰티 12월 건은 한글 라벨 시안 승인을 받기 전에는 선적하지 않는다.
severity: block
statement: 올데이뷰티 12월 건은 한글 라벨 시안 승인을 받기 전에는 선적하지 않는다.
rule_candidates:
  - r5
---

# 올데이뷰티 한글 라벨 승인 전 선적 금지

## 규칙
- 올데이뷰티 12월 건은 한글 라벨 시안을 바이어가 승인하기 전에 선적하지 않는다.[^1]
- 선적 서류 확정과 선적 일정은 라벨 승인 확인 후에 진행한다.[^1]

## 근거
- 올데이뷰티 최유진, 카카오 2026-11-20: "12월 건 한글 라벨 시안 승인 전에는 선적하지 말아주세요."[^1]
- 이 요청은 한 번만 확인됐다. 12월 건에 한정된 요청인지, 이후 주문에도 적용되는지는 확인되지 않았다.

## 예외
- 확인된 예외 없음. 이후 주문에도 적용할지는 바이어에게 확인이 필요하다.

[^1]: chats/kakao_allday_beauty.txt — "12월 건 한글 라벨 시안 승인 전에는 선적하지 말아주세요."
