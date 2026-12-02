---
id: wiki:rule-buyer-shortfall-bank-fee-tolerance
type: Rule
title: 바이어 입금 차액 USD 50 이하는 수수료로 처리
entities:
  - cus:beauty-on
owner_role: finance
sources:
  - doc:chats/wechat_internal_hanwi.txt
  - doc:memos/바이어_결제조건_메모.png
confidence: 0.9
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 뷰티온 입금액이 청구액보다 USD 50 이하로 적으면 은행 수수료 공제로 보고 미수로 올리지 않는다.
severity: info
statement: 뷰티온 입금액이 청구액보다 USD 50 이하로 적으면 은행 수수료 공제로 보고 미수로 올리지 않는다.
rule_candidates:
  - r24
  - r47
---

# 바이어 입금 차액 USD 50 이하는 수수료로 처리

## 규칙
- 입금 차액이 USD 50 이하이면 은행 수수료 공제로 보고 넘어간다.[^1]
- 뷰티온은 100% 선입금이며 수수료 차액 $50 이하는 허용한다.[^2]
- 차액이 USD 50 이하여도 입금 대조 내역에는 수수료로 기록한다.

## 근거
- 박도현, 사내 위챗 2026-10-23: "USD 50 이하 차이는 그냥 넘어가."[^1]
- 바이어 결제조건 메모: 뷰티온 "수수료 ≤$50 OK".[^2]

## 예외
- USD 50을 초과하면 허용 한도 밖이므로 미수 확인이 필요하다.
- 뷰티온 외 다른 바이어에 같은 한도를 적용할지는 확인되지 않았다.

[^1]: chats/wechat_internal_hanwi.txt — "은행 수수료로 공제된 거야. USD 50 이하 차이는 그냥 넘어가."
[^2]: memos/바이어_결제조건_메모.png — "뷰티온 — 100% 선입금 (수수료 ≤$50 OK)"
