---
id: wiki:customer-beauty-on
type: Customer
title: 뷰티온 (Beauty On Co., Ltd.)
entities:
  - cus:beauty-on
  - rule:buyer-shortfall-bank-fee-tolerance
owner_role: sourcing
sources:
  - doc:export-invoices/HW-CI-2610-B_SO-2610-B.pdf
  - doc:bank/外币账户流水_USD_2026-09_11.csv
  - doc:memos/바이어_결제조건_메모.png
  - doc:chats/wechat_internal_hanwi.txt
confidence: 0.85
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 100% 선입금 바이어이며, 입금 차액 USD 50 이하는 은행 수수료로 허용된다.
---

# 뷰티온 (Beauty On Co., Ltd.)

## 개요
- 표기: 뷰티온 · Beauty On Co., Ltd. 등록번호(license_no) 제0000-0004.
- 거래 이력(주문): SO-2610-B (USD). CI는 HW-CI-2610-B, FOB Shanghai, 목적지 Incheon Airport[^1].
- 입금 이력: 2026-10-16 USD 3,503.50, 摘要 "T/T 100% 선입금 SO-2610-B (수수료 공제)"[^2].
- 문서에 기록된 다른 주문·입금은 현재 없음.

## 결제조건
- 100% 선입금. 출처별 표기:
- CI: "Payment: 100% 선입금"[^1]
- 결제조건 메모: "뷰티온 — 100% 선입금 (수수료 ≤$50 OK)"[^3]
- 외화 계좌 摘要: "T/T 100% 선입금 (수수료 공제)"[^4]
- 허용 차액: 입금 차액이 USD 50 이하이면 은행 수수료로 보고 넘어감(박도현 10-23)[^5]. 속성값 fee_tolerance_usd = 50. → [[wiki:rule-buyer-shortfall-bank-fee-tolerance]]
- 잔금 기한 기준은 해당 없음(전액 선입금).

## 품질 요구
- 유통기한·라벨·표시에 관한 뷰티온 고유 요구는 현재 문서에 기재되어 있지 않음.
- 한글 라벨·표시 일반 점검은 sourcing AI가 별도 규칙 페이지에서 확인.

[^1]: export-invoices/HW-CI-2610-B_SO-2610-B.pdf — "Terms: FOB Shanghai Payment: 100% 선입금 Origin: CHINA Destination: Incheon Airport"
[^2]: bank/外币账户流水_USD_2026-09_11.csv
[^3]: memos/바이어_결제조건_메모.png — "뷰티온 — 100% 선입금 (수수료 ≤$50 OK)"
[^4]: bank/外币账户流水_USD_2026-09_11.csv — "摘要 필드: "T/T 30% 선입금", "T/T 잔금 70%", "T/T 100% 선입금 (수수료 공제)""
[^5]: chats/wechat_internal_hanwi.txt — "은행 수수료로 공제된 거야. USD 50 이하 차이는 그냥 넘어가."
