---
id: wiki:customer-allday-beauty
type: Customer
title: 올데이뷰티 (Allday Beauty Co., Ltd.)
entities:
  - cus:allday-beauty
  - rule:allday-min-shelf-life
  - rule:allday-label-approval-before-shipment
  - rule:no-whitening-claim-on-korean-label
  - rule:sunscreen-label-check
  - rule:allday-mask-lot-expiry-on-order
  - rule:lot-exception-approval-and-short-lot-buyers
owner_role: sourcing
sources:
  - doc:export-invoices/HW-CI-2609-A_SO-2609-A.pdf
  - doc:export-invoices/HW-CI-2610-C_SO-2610-C.pdf
  - doc:export-invoices/HW-CI-2611-A_SO-2611-A.pdf
  - doc:bank/外币账户流水_USD_2026-09_11.csv
  - doc:chats/kakao_allday_beauty.txt
  - doc:memos/바이어_결제조건_메모.png
  - doc:chats/wechat_internal_hanwi.txt
  - doc:memos/대표_수첩메모_11-28.png
confidence: 0.85
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 30% 선입금·잔금 B/L+30일 조건의 한국 바이어. 잔여 유통기한 12개월 이상, 한글 라벨 승인·표시 요건이 까다롭다.
---

# 올데이뷰티 (Allday Beauty Co., Ltd.)

## 개요
- 표기: 올데이뷰티 · Allday Beauty Co., Ltd. · 올데이. 등록번호(license_no) 제0000-0001호.
- 거래 이력(주문):
- SO-2609-A: 주문일 2026-09-05, ETD 2026-09-22, 상태 draft로 기록됨. CI는 HW-CI-2609-A[^1].
- SO-2610-C: 주문일 2026-10-15, 상태 shipped. CI는 HW-CI-2610-C[^2].
- SO-2611-A: 상태 draft. CI HW-CI-2611-A는 'DRAFT — 선적 보류'로 표기됨[^3].
- 입금 이력(USD): 2026-09-08 5,527.50 (T/T 30% 선입금 SO-2609-A), 2026-10-18 5,635.50 (T/T 30% 선입금 SO-2610-C), 2026-10-24 12,897.50 (T/T 잔금 70% SO-2609-A)[^4].

## 결제조건
- 선입금 30%, 잔금은 B/L 일자 기준 30일. 출처별 표기가 조금씩 다름:
- 카톡(최유진, 09-05): "30% 선입금, 잔금은 B/L 일자 기준 30일"[^5]
- CI(2609-A·2610-C·2611-A): "선입금 30%, 잔금 B/L일+30일", FOB Shanghai[^6][^7][^8]
- 결제조건 메모: "올데이 — 30% 선, 잔금 B/L+30일"[^9]
- 외화 계좌 摘要: "T/T 30% 선입금", "T/T 잔금 70%"[^10]

## 품질 요구
- 입고 시점 잔여 유통기한 12개월 이상만 수령, 미만은 반품(최유진 09-05)[^11]. 대표도 12개월 미만 LOT는 보내지 말라고 지시[^12]. 메모에도 "유통기한 12개월↑ 필수"[^13]. → [[wiki:rule-allday-min-shelf-life]]
- 마스크류는 발주 시 LOT/유통기한을 함께 전달(10-15)[^14]. → [[wiki:rule-allday-mask-lot-expiry-on-order]]
- 12월 건은 한글 라벨 시안 승인 전 선적하지 않음(11-20)[^15]. → [[wiki:rule-allday-label-approval-before-shipment]]
- '미백' 문구는 기능성 심사 없이 불가, '브라이트닝' 등으로 대체 요청(나이아신아마이드 앰플·쌀겨 마스크)[^16]. 대표 메모도 12월 건 '미백'→브라이트닝[^17]. → [[wiki:rule-no-whitening-claim-on-korean-label]]
- 선크림은 자외선 차단 표시와 책임판매업 번호 확인 필요[^18]. → [[wiki:rule-sunscreen-label-check]]
- 짧은 LOT 배정 관련: [[wiki:rule-lot-exception-approval-and-short-lot-buyers]]

[^1]: export-invoices/HW-CI-2609-A_SO-2609-A.pdf
[^2]: export-invoices/HW-CI-2610-C_SO-2610-C.pdf
[^3]: export-invoices/HW-CI-2611-A_SO-2611-A.pdf — "COMMERCIAL INVOICE (DRAFT — 선적 보류)"
[^4]: bank/外币账户流水_USD_2026-09_11.csv
[^5]: chats/kakao_allday_beauty.txt — "결제조건은 30% 선입금, 잔금은 B/L 일자 기준 30일 맞죠? / 네 맞습니다."
[^6]: export-invoices/HW-CI-2609-A_SO-2609-A.pdf — "Terms: FOB Shanghai Payment: 선입금 30%, 잔금 B/L일+30일 Origin: CHINA Destination: Incheon Port"
[^7]: export-invoices/HW-CI-2610-C_SO-2610-C.pdf — "Payment: 선입금 30%, 잔금 B/L일+30일"
[^8]: export-invoices/HW-CI-2611-A_SO-2611-A.pdf — "Terms: FOB Shanghai Payment: 선입금 30%, 잔금 B/L일+30일 Origin: CHINA Destination: Incheon Port"
[^9]: memos/바이어_결제조건_메모.png — "올데이 — 30% 선, 잔금 B/L+30일"
[^10]: bank/外币账户流水_USD_2026-09_11.csv — "摘要 필드: "T/T 30% 선입금", "T/T 잔금 70%", "T/T 100% 선입금 (수수료 공제)""
[^11]: chats/kakao_allday_beauty.txt — "저희는 입고 시점 잔여 유통기한 12개월 이상만 받습니다. 그 미만은 반품입니다."
[^12]: chats/wechat_internal_hanwi.txt — "올데이뷰티는 유통기한 12개월 미만은 안 받아. 그쪽엔 절대 짧은 LOT 보내지 마."
[^13]: memos/바이어_결제조건_메모.png — "유통기한 12개월↑ 필수!"
[^14]: chats/kakao_allday_beauty.txt — "마스크는 이번에도 LOT/유통기한 같이 보내주세요."
[^15]: chats/kakao_allday_beauty.txt — "12월 건 한글 라벨 시안 승인 전에는 선적하지 말아주세요."
[^16]: chats/kakao_allday_beauty.txt — "'미백' 문구는 기능성 심사 없이는 안 됩니다. '브라이트닝' 같은 표현으로 바꿔 주세요."
[^17]: memos/대표_수첩메모_11-28.png — "12월 건 한글라벨 '미백'→브라이트닝"
[^18]: chats/kakao_allday_beauty.txt — "선크림은 자외선 차단 표시와 책임판매업 번호 확인이 필요합니다."
