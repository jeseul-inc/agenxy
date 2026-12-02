---
id: wiki:rule-lot-exception-approval-and-short-lot-buyers
type: Rule
title: 비표준·유통기한 짧은 LOT는 대표 승인 후 수령·배정
entities:
  - lot:HM2403A
  - sup:huamu
  - cus:happycos
  - cus:allday-beauty
owner_role: sourcing
sources:
  - doc:chats/wechat_huamu.txt
  - doc:chats/wechat_internal_hanwi.txt
confidence: 0.8
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: "기존 재고 LOT 등 통상과 다른 LOT를 입고하거나 유통기한이 짧은 LOT를 배정할 때는 박 대표 승인을 받고, 짧은
  LOT는 이를 수령하는 바이어(예: 해피코스)에게만 배정한다."
severity: warn
statement: "기존 재고 LOT 등 통상과 다른 LOT를 입고하거나 유통기한이 짧은 LOT를 배정할 때는 박 대표 승인을 받고, 짧은
  LOT는 이를 수령하는 바이어(예: 해피코스)에게만 배정한다."
rule_candidates:
  - r17
  - r20
---

# 비표준·유통기한 짧은 LOT는 대표 승인 후 수령·배정

## 규칙
- 통상과 다른 LOT는 입고 전에 박 대표 승인을 받는다. 사례는 花沐 HM2403 LOT(유통기한 2027년 3월)이다.[^1]
- 刘洋이 문의하고 대표가 "可以，先收"로 승인했다.[^1]
- 유통기한이 짧은 LOT는 해피코스처럼 받아주는 바이어에게 배정한다.[^2]
- 올데이뷰티에는 12개월 미만 LOT를 배정하지 않는다. 별도 규칙을 따른다.

## 근거
- 刘洋·박도현·花沐, 위챗 2026-09-20.[^1]
- 박도현, 사내 위챗 2026-09-20: "해피코스 같은 데는 짧아도 받으니까."[^2]

## 예외
- 바이어마다 LOT 허용 기준이 다르다. 올데이뷰티는 12개월 이상 필수이고, 해피코스는 짧은 LOT도 수령한다.[^2]
- 뷰티온·글로우랩의 허용 기준은 확인되지 않았다. 확정이 필요하다.
- 해피코스가 짧은 LOT를 받는다는 말은 대표 구두 진술이다. 해피코스가 직접 확인한 기록은 없다.

[^1]: chats/wechat_huamu.txt — "我问下朴总 / 朴总说可以，先收"
[^2]: chats/wechat_internal_hanwi.txt — "해피코스 같은 데는 짧아도 받으니까."
