---
id: wiki:supplier-caiyun
type: Supplier
title: 彩韵 (深圳彩韵美妆科技有限公司)
entities:
  - sup:caiyun
  - rule:caiyun-discount-invoice-gap
  - rule:fx-rate-basis
  - rule:holiday-lead-time-buffer
owner_role: sourcing
sources:
  - doc:chats/wechat_caiyun.txt
  - doc:purchase-fapiao/发票_彩韵_PO-2610-A.pdf
  - doc:bank/人民币对公账户流水_2026-09_11.csv
  - doc:memos/바이어_결제조건_메모.png
  - doc:chats/wechat_internal_hanwi.txt
confidence: 0.85
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 100% 선결제 공급사. 대량 주문 시 3% 할인으로 발票는 원가, 송금은 할인 후 금액이다.
---

# 彩韵 (深圳彩韵美妆科技有限公司)

## 개요
- 법인명: 深圳彩韵美妆科技有限公司. 표기: 彩韵. 통화 CNY, 增值税发票 필요.
- 취급 품목: C01, C02, C03, C05, C06.
- 담당자: 彩韵-Lily (위챗 대화 상대)[^1].
- 거래 이력: PO-2610-A, 발주일 2026-10-03, 세금 포함 합계 CNY 159,420.40. 발票 fp:261200312234[^2].
- 지급: 2026-10-04 CNY 154,458.00, 摘要 "货款 预付款(优惠后) PO-2610-A / 深圳彩韵美妆科技有限公司"[^3].

## 결제조건
- 기본 조건은 100% 선결제(100%预付款)[^1]. 발票에도 "收款条件：100%预付款"[^4].
- 대량 주문 시 총액의 97%만 송금하는 할인 적용(10-03, 이전에 합의된 우대)[^5]. 결제조건 메모에는 "彩韵 3%DC"[^6].
- 발票 발행 방식: 할인해도 发票는 원가(할인 전 금액)로 발행, 송금은 할인 후 금액[^7]. 송금액은 대표가 알려주는 금액[^8].
- 월 대조일: 해당 없음(선결제).
- 지급 계좌 표기: 은행 적요에 법인명 深圳彩韵美妆科技有限公司로 표기됨[^3].

## 특이사항
- 발票 금액과 송금액의 차이는 3% 할인분에서 오는 것으로 설명됨[^7]. → [[wiki:rule-caiyun-discount-invoice-gap]]
- 환율 환산 시 장부는 월말 환율 기준(대표 개인은 결제일 은행 환율, 세관은 월초 고시환율로 서로 다름)[^9]. → [[wiki:rule-fx-rate-basis]]
- 국경절·춘절 전후에는 공급사 리드타임에 7일 가산[^10]. → [[wiki:rule-holiday-lead-time-buffer]]

[^1]: chats/wechat_caiyun.txt — "我们是100%预付款哦。"
[^2]: purchase-fapiao/发票_彩韵_PO-2610-A.pdf
[^3]: bank/人民币对公账户流水_2026-09_11.csv
[^4]: purchase-fapiao/发票_彩韵_PO-2610-A.pdf — "收款条件：100%预付款"
[^5]: chats/wechat_caiyun.txt — "这次量大，按总额97%付吧，上次说好的优惠 / 可以"
[^6]: memos/바이어_결제조건_메모.png — "※ 彩韵 3%DC"
[^7]: chats/wechat_caiyun.txt — "发票还是按原价开，您按优惠后金额汇款"
[^8]: chats/wechat_internal_hanwi.txt — "彩韵는 이번에도 3% 깎아주기로 했어. 인보이스는 원가 그대로 오니까 입금은 내가 알려주는 금액으로."
[^9]: chats/wechat_internal_hanwi.txt — "나는 결제일 은행 환율 기준으로 봐. 세관 신고는 월초 고시환율이라 또 다르고. 일단 서윤씨 방식(월말)으로 장부 유지해."
[^10]: chats/wechat_internal_hanwi.txt — "국경절이나 춘절 전후엔 공급사 리드타임에 7일 더해서 잡아."
