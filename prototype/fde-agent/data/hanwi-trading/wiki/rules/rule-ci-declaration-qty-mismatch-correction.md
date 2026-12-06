---
id: wiki:rule-ci-declaration-qty-mismatch-correction
type: Rule
title: CI·报关单 수량 불일치 시 세관 정정
entities:
  - cus:happycos
owner_role: sourcing
sources:
  - doc:chats/wechat_internal_hanwi.txt
confidence: 0.8
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: CI와 出口报关单의 수량이 다르면 세관에 정정을 신청하고, 出口退税 심사에 걸릴 수 있음을 알린다.
severity: warn
statement: CI와 出口报关单의 수량이 다르면 세관에 정정을 신청하고, 出口退税 심사에 걸릴 수 있음을 알린다.
rule_candidates:
  - r25
---

# CI·报关单 수량 불일치 시 세관 정정

## 규칙
- CI와 出口报关单 수량이 다르면 세관에 정정을 신청한다.[^1]
- 정정은 刘洋이 절차를 알아보고 진행한다.[^1]
- 불일치를 그대로 두면 出口退税 심사에 걸릴 수 있다. 재무 AI에 退税 일정 영향을 공유한다.[^1]

## 근거
- 박도현, 사내 위챗 2026-11-19: "세관에 정정 신청해. 류양씨가 알아봐줘."[^1]
- 해피코스 건에서 나온 지시이며, 다른 바이어 건도 같은 방식으로 본다.

## 예외
- 확인된 예외 없음. 정정 절차와 소요 기간은 확인되지 않았다.

[^1]: chats/wechat_internal_hanwi.txt — "세관에 정정 신청해. 류양씨가 알아봐줘."
