---
id: wiki:rule-allday-min-shelf-life
type: Rule
title: 올데이뷰티 잔여 유통기한 12개월 이상
entities:
  - cus:allday-beauty
  - lot:HM2403A
owner_role: sourcing
sources:
  - doc:chats/kakao_allday_beauty.txt
  - doc:chats/wechat_internal_hanwi.txt
  - doc:memos/바이어_결제조건_메모.png
confidence: 0.96
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 올데이뷰티에는 입고 시점 잔여 유통기한이 12개월 이상인 LOT만 배정하고, 12개월 미만 LOT는 절대 보내지 않는다.
severity: block
statement: 올데이뷰티에는 입고 시점 잔여 유통기한이 12개월 이상인 LOT만 배정하고, 12개월 미만 LOT는 절대 보내지 않는다.
rule_candidates:
  - r2
  - r22
  - r45
---

# 올데이뷰티 잔여 유통기한 12개월 이상

## 규칙
- 올데이뷰티는 입고 시점 잔여 유통기한 12개월 이상만 수령한다. 미만이면 반품(입고 불가)이다.[^1]
- LOT 배정 시 선적일이 아니라 입고 시점 기준 잔여 기간으로 계산해 12개월 미만이면 배정하지 않는다.[^1]
- 대표도 "그쪽엔 절대 짧은 LOT 보내지 마"라고 지시했다.[^2]
- 대표 결제조건 메모에도 "유통기한 12개월↑ 필수"로 적혀 있다.[^3]

## 근거
- 올데이뷰티 최유진, 카카오 2026-09-05: 12개월 미만 반품.[^1]
- 박도현, 사내 위챗 2026-10-04: 짧은 LOT 금지.[^2]
- 바이어 결제조건 메모: 12개월↑ 필수.[^3]

## 예외
- 확인된 예외 없음. 해피코스는 짧은 유통기한 LOT도 수령하지만 올데이뷰티에는 적용되지 않는다.[^4]

[^1]: chats/kakao_allday_beauty.txt — "저희는 입고 시점 잔여 유통기한 12개월 이상만 받습니다. 그 미만은 반품입니다."
[^2]: chats/wechat_internal_hanwi.txt — "올데이뷰티는 유통기한 12개월 미만은 안 받아. 그쪽엔 절대 짧은 LOT 보내지 마."
[^3]: memos/바이어_결제조건_메모.png — "유통기한 12개월↑ 필수!"
[^4]: chats/wechat_internal_hanwi.txt — "해피코스 같은 데는 짧아도 받으니까."
