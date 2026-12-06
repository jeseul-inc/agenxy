---
id: wiki:rule-sample-shipment-not-booked
type: Rule
title: 샘플 출고 장부·재고 미반영 관행 (재고 불일치 주의)
entities:
  - cus:happycos
  - sku:Y01
owner_role: finance
sources:
  - doc:chats/kakao_happycos.txt
  - doc:chats/wechat_internal_hanwi.txt
confidence: 0.8
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 해피코스 샘플은 정식 오더 전에 DHL로 보내지만, 현재 관행은 장부와 재고표에 반영하지 않는다. 이로 인한 실사 불일치를
  표시하고 대표에게 확인한다.
severity: warn
statement: 해피코스 샘플은 정식 오더 전에 DHL로 보내지만, 현재 관행은 장부와 재고표에 반영하지 않는다. 이로 인한 실사 불일치를
  표시하고 대표에게 확인한다.
rule_candidates:
  - r23
  - r10
---

# 샘플 출고 장부·재고 미반영 관행 (재고 불일치 주의)

## 규칙
- 해피코스에는 정식 오더 선적 전에 샘플을 DHL로 먼저 보낸다.[^1]
- 해피코스 히알루론산 에센스 샘플 120개는 장부에 올리지 않았고 재고표도 조정하지 않았다.[^2]
- 샘플 출고분은 재고 감소와 비용이 장부에 반영되지 않는다. 실사 수량과 재고표가 달라질 수 있다.[^2]
- 재고 대조에서 차이가 나오면 샘플 출고분(DHL 120개)부터 확인한다.

## 근거
- 박도현, 카카오 2026-10-01: "샘플은 DHL로 먼저 보내겠습니다."[^1]
- 박도현, 사내 위챗 2026-10-13: "장부엔 안 올려도 돼." "일단 그냥 둬."[^2]

## 예외
- 이 관행은 장부·재고 정합성에 영향을 준다. 샘플 처리 기준을 문서로 정한 것은 확인되지 않았다.
- '일단 그냥 둬'라는 임시 지시라서 확정이 필요하다.

[^1]: chats/kakao_happycos.txt — "샘플은 DHL로 먼저 보내겠습니다. 정식 오더는 10/10 선적입니다."
[^2]: chats/wechat_internal_hanwi.txt — "장부엔 안 올려도 돼. / 일단 그냥 둬."
