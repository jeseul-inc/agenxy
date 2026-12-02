---
id: wiki:rule-allday-mask-lot-expiry-on-order
type: Rule
title: 올데이뷰티 마스크 발주 시 LOT·유통기한 전달
entities:
  - cus:allday-beauty
  - sku:H01
  - sku:H02
  - sku:H03
  - sku:H04
  - sku:H05
  - sku:H06
owner_role: sourcing
sources:
  - doc:chats/kakao_allday_beauty.txt
confidence: 0.75
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 올데이뷰티 마스크 발주·선적 안내 시 LOT 번호와 유통기한을 함께 전달한다.
severity: warn
statement: 올데이뷰티 마스크 발주·선적 안내 시 LOT 번호와 유통기한을 함께 전달한다.
rule_candidates:
  - r4
---

# 올데이뷰티 마스크 발주 시 LOT·유통기한 전달

## 규칙
- 올데이뷰티 마스크 주문에는 LOT와 유통기한 정보를 함께 보낸다.[^1]
- 바이어가 12개월 이상 기준으로 검토할 수 있도록 배정한 LOT의 유통기한을 명시한다.[^1]

## 근거
- 올데이뷰티 최유진, 카카오 2026-10-15: "마스크는 이번에도 LOT/유통기한 같이 보내주세요."[^1]

## 예외
- 확인된 예외 없음. 마스크 외 품목에도 적용할지는 확인되지 않았다.

[^1]: chats/kakao_allday_beauty.txt — "마스크는 이번에도 LOT/유통기한 같이 보내주세요."
