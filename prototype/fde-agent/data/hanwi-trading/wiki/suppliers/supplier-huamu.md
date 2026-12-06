---
id: wiki:supplier-huamu
type: Supplier
title: 花沐 (杭州花沐化妆品有限公司)
entities:
  - sup:huamu
  - rule:lot-exception-approval-and-short-lot-buyers
  - rule:allday-min-shelf-life
  - rule:allday-mask-lot-expiry-on-order
  - rule:fx-rate-basis
owner_role: sourcing
sources:
  - doc:chats/wechat_huamu.txt
  - doc:bank/人民币对公账户流水_2026-09_11.csv
  - doc:memos/바이어_결제조건_메모.png
  - doc:purchase-fapiao/发票_花沐_PO-2609-B.pdf
  - doc:purchase-fapiao/发票_花沐_PO-2611-B.pdf
  - doc:chats/wechat_internal_hanwi.txt
  - doc:chats/kakao_allday_beauty.txt
confidence: 0.85
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 月结30天·매월 25일 대조 마스크 공급사. 비표준 LOT(HM2403)는 대표 승인 후 수령한다.
---

# 花沐 (杭州花沐化妆品有限公司)

## 개요
- 법인명: 杭州花沐化妆品有限公司. 표기: 花沐 · HZ HUAMU COSMETICS · 花沐面膜-小周. 통화 CNY, 增值税发票 필요.
- 취급 품목: 마스크류 H01~H06.
- 담당자: 小周(花沐面膜), 당사 측 窗口는 刘洋[^1].
- 거래 이력: PO-2609-B (2026-09-08, 합계 CNY 235,492.00), PO-2611-B (2026-11-10, 합계 CNY 210,632.00).
- 지급: 2026-10-25 CNY 235,492.00, 摘要 "货款 月结货款 PO-2609-B / HZ HUAMU COSMETICS"[^2].

## 결제조건
- 月结30天, 매월 25일 대조(小周: "老规矩月结30天，每月25日对账")[^3]. 결제조건 메모도 "花沐 25일 대조"[^4].
- 발票 발행 방식: 건별 发票 확인됨. 发票 fp:261200311117(PO-2609-B, 수금조건 표기 2026-09-21), fp:261200315585(PO-2611-B, 2026-11-23). 두 발票 모두 "月结30天，每月25日对账"[^5][^6].
- 지급 계좌 표기: 은행 적요상 HZ HUAMU COSMETICS(영문 표기)[^2]. 발票상 법인명은 杭州花沐化妆品有限公司.

## 특이사항
- 재고 원료·기존 LOT 등 통상과 다른 LOT 입고는 사전에 박 대표 승인을 받음. HM2403(유통기한 2027년 3월) LOT는 朴总이 "可以，先收"로 승인(09-20)[^1]. → [[wiki:rule-lot-exception-approval-and-short-lot-buyers]]
- 해피코스는 짧은 LOT도 받는 거래처로 언급됨[^7]. 올데이뷰티는 잔여 유통기한 12개월 미만 LOT를 받지 않음[^8]. → [[wiki:rule-allday-min-shelf-life]]
- 올데이뷰티 마스크 발주 시 LOT·유통기한 전달 필요[^9]. → [[wiki:rule-allday-mask-lot-expiry-on-order]]
- 환율 환산은 월말 환율 기준 장부[^10]. → [[wiki:rule-fx-rate-basis]]

[^1]: chats/wechat_huamu.txt — "我问下朴总 / 朴总说可以，先收"
[^2]: bank/人民币对公账户流水_2026-09_11.csv
[^3]: chats/wechat_huamu.txt — "老规矩月结30天，每月25日对账。"
[^4]: memos/바이어_결제조건_메모.png — "花沐 25일 대조"
[^5]: purchase-fapiao/发票_花沐_PO-2609-B.pdf — "收款条件：月结30天，每月25日对账"
[^6]: purchase-fapiao/发票_花沐_PO-2611-B.pdf — "收款条件：月结30天，每月25日对账"
[^7]: chats/wechat_internal_hanwi.txt — "해피코스 같은 데는 짧아도 받으니까."
[^8]: chats/wechat_internal_hanwi.txt — "올데이뷰티는 유통기한 12개월 미만은 안 받아. 그쪽엔 절대 짧은 LOT 보내지 마."
[^9]: chats/kakao_allday_beauty.txt — "마스크는 이번에도 LOT/유통기한 같이 보내주세요."
[^10]: chats/wechat_internal_hanwi.txt — "나는 결제일 은행 환율 기준으로 봐. 세관 신고는 월초 고시환율이라 또 다르고. 일단 서윤씨 방식(월말)으로 장부 유지해."
