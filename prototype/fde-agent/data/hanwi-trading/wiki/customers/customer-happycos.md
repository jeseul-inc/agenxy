---
id: wiki:customer-happycos
type: Customer
title: 해피코스 (Happycos Co., Ltd.)
entities:
  - cus:happycos
  - rule:sample-shipment-not-booked
  - rule:ci-declaration-qty-mismatch-correction
  - rule:lot-exception-approval-and-short-lot-buyers
owner_role: sourcing
sources:
  - doc:export-invoices/HW-CI-2610-A_SO-2610-A.pdf
  - doc:chats/kakao_happycos.txt
  - doc:bank/外币账户流水_USD_2026-09_11.csv
  - doc:chats/wechat_internal_hanwi.txt
  - doc:memos/바이어_결제조건_메모.png
confidence: 0.85
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 30% 선입금·잔금 B/L+14일 바이어. 유통기한이 짧은 LOT도 받으며, 샘플 출고와 CI·报关单 수량 정정 이슈가 있다.
---

# 해피코스 (Happycos Co., Ltd.)

## 개요
- 표기: 해피코스 · Happycos Co., Ltd. · 해피. 등록번호(license_no) 제0000-0003.
- 주소 표기: 경기 성남시 (가상) / 호(가상).
- 거래 이력(주문): SO-2610-A (USD), 주문일 2026-10-01, ETD 2026-10-10. CI HW-CI-2610-A는 2026-10-08자[^1]. 정식 오더는 10/10 선적 예정으로 안내됨[^2].
- 입금 이력(USD): 2026-10-03 5,350.50 (T/T 30% 선입금 SO-2610-A), 2026-10-25 12,484.50 (T/T 잔금 70% SO-2610-A)[^3].
- 샘플: 정식 오더 전에 DHL로 먼저 발송(박도현 10-01)[^2]. 히알에센스 120개 샘플은 장부에 올리지 않고 재고표도 조정하지 않음[^4]. → [[wiki:rule-sample-shipment-not-booked]]

## 결제조건
- 선입금 30%, 잔금 B/L 발행일+14일. 출처별 표기:
- CI: "선입금 30%, 잔금 B/L일+14일"[^1]
- 결제조건 메모: "해피 — 30% 선, 잔금 B/L+14일"[^5]
- 카톡(이팀장, 10-24): "잔금은 B/L+14일이라 오늘 처리됩니다"[^6]
- 외화 계좌 摘要: "T/T 30% 선입금", "T/T 잔금 70%"[^7]
- 허용 차액 기준은 문서에 기재 없음.

## 품질 요구
- 유통기한이 짧은 LOT도 받아 주는 거래처로 알려져 있음(花沐 마스크 HM2403, 2027년 3월 유통기한 수령 승인)[^8]. → [[wiki:rule-lot-exception-approval-and-short-lot-buyers]]
- CI와 出口报关单 수량이 다르면 세관에 정정 신청하며, 出口退税 심사에 걸릴 수 있음(박도현 11-19, 담당 刘洋)[^9]. → [[wiki:rule-ci-declaration-qty-mismatch-correction]]
- 라벨·표시에 관한 해피코스 고유 요구는 문서에 기재 없음.

[^1]: export-invoices/HW-CI-2610-A_SO-2610-A.pdf — "Terms: FOB Shanghai Payment: 선입금 30%, 잔금 B/L일+14일"
[^2]: chats/kakao_happycos.txt — "샘플은 DHL로 먼저 보내겠습니다. 정식 오더는 10/10 선적입니다."
[^3]: bank/外币账户流水_USD_2026-09_11.csv
[^4]: chats/wechat_internal_hanwi.txt — "장부엔 안 올려도 돼. / 일단 그냥 둬."
[^5]: memos/바이어_결제조건_메모.png — "해피 — 30% 선, 잔금 B/L+14일"
[^6]: chats/kakao_happycos.txt — "잔금은 B/L+14일이라 오늘 처리됩니다."
[^7]: bank/外币账户流水_USD_2026-09_11.csv — "摘要 필드: "T/T 30% 선입금", "T/T 잔금 70%", "T/T 100% 선입금 (수수료 공제)""
[^8]: chats/wechat_internal_hanwi.txt — "해피코스 같은 데는 짧아도 받으니까."
[^9]: chats/wechat_internal_hanwi.txt — "세관에 정정 신청해. 류양씨가 알아봐줘."
