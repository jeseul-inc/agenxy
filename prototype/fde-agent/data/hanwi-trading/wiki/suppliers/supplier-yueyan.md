---
id: wiki:supplier-yueyan
type: Supplier
title: 悦颜 (广州悦颜生物科技有限公司)
entities:
  - sup:yueyan
  - rule:yueyan-balance-deadline
  - rule:no-whitening-claim-on-korean-label
  - rule:fx-rate-basis
  - rule:holiday-lead-time-buffer
owner_role: sourcing
sources:
  - doc:chats/wechat_yueyan.txt
  - doc:bank/人民币对公账户流水_2026-09_11.csv
  - doc:purchase-fapiao/发票_悦颜_PO-2609-A.pdf
  - doc:purchase-fapiao/发票_悦颜_PO-2611-A.pdf
  - doc:chats/wechat_internal_hanwi.txt
  - doc:memos/대표_수첩메모_11-28.png
confidence: 0.85
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 30% 선지급·발송 후 15일 내 잔금 공급사. 잔금이 늦으면 단가를 올린다고 해 기한 엄수가 필요하다.
---

# 悦颜 (广州悦颜生物科技有限公司)

## 개요
- 법인명: 广州悦颜生物科技有限公司. 표기: 悦颜 · YUEYAN BIOTECH GZ. 통화 CNY, 增值税发票 필요.
- 취급 품목: Y01~Y08 (신제품 烟酰胺安瓶 포함).
- 담당자: 陈经理(悦颜 측)[^1].
- 거래 이력:
- PO-2609-A: 발주일 2026-09-02, 합계 CNY 159,996.70. 발票 fp:261200310000. 9월 주문 가격은 지난번과 동일[^2].
- PO-2611-A: 발주일 2026-11-04, 합계 CNY 131,927.50. 발票 fp:261200314468.
- 지급(CNY): 2026-09-03 47,999.01 (预付30% PO-2609-A), 2026-10-05 111,997.69 (尾款70% PO-2609-A), 2026-11-05 39,578.25 (预付30% PO-2611-A)[^3].

## 결제조건
- 30% 선지급, 발송 후 15일 이내 잔금 완납[^1]. 발票도 동일 표기[^4][^5]. 대표 안내: "선금 30%, 잔금은 발송 후 15일"[^6].
- 은행 적요는 "선급30% + 잔금70%" 패턴[^3].
- 발票 발행 방식: 건별 발票(PO별). 지급 계좌 표기: 적요상 广州悦颜生物科技有限公司 또는 YUEYAN BIOTECH GZ로 혼용됨[^3].

## 특이사항
- 잔금을 다시 늦추면 단가를 조정할 수 있다는 사장 방침(陈经理 10-05)[^7]. 대표 메모 11/28: "悦颜 尾款 12/3 !! 또 늦으면 단가↑"[^8]. → [[wiki:rule-yueyan-balance-deadline]]
- 烟酰胺安瓶 외박스에 중국어 '美白'이 인쇄돼 있음. 한국용 무문구 버전 제작 가능하나, 한글 라벨은 자사에서 부착하고 현 포장 그대로 발송 예정(박도현 11-04)[^9]. 한글 라벨의 '미백'은 '브라이트닝'으로 대체[^10]. → [[wiki:rule-no-whitening-claim-on-korean-label]]
- 환율 환산은 월말 환율 기준 장부[^11]. → [[wiki:rule-fx-rate-basis]]

[^1]: chats/wechat_yueyan.txt — "付款条件不变：30%预付，发货后15天内付清尾款。"
[^2]: chats/wechat_yueyan.txt — "价格同上次。"
[^3]: bank/人民币对公账户流水_2026-09_11.csv
[^4]: purchase-fapiao/发票_悦颜_PO-2609-A.pdf — "收款条件：30%预付，发货后15天内付清尾款"
[^5]: purchase-fapiao/发票_悦颜_PO-2611-A.pdf — "收款条件：30%预付，发货后15天内付清尾款"
[^6]: chats/wechat_internal_hanwi.txt — "선금 30%, 잔금은 발송 후 15일. 늦으면 다음 단가 올린다고 하니까 기한 꼭 지켜."
[^7]: chats/wechat_yueyan.txt — "下次再晚的话单价要调整，我们老板说的。"
[^8]: memos/대표_수첩메모_11-28.png — "悦颜 尾款 12/3 !! 또 늦으면 단가↑"
[^9]: chats/wechat_yueyan.txt — "韩国那边需要的话我们可以出无字版 / 韩文标签我们这边贴，先按现有包装发"
[^10]: memos/대표_수첩메모_11-28.png — "12월 건 한글라벨 '미백'→브라이트닝"
[^11]: chats/wechat_internal_hanwi.txt — "나는 결제일 은행 환율 기준으로 봐. 세관 신고는 월초 고시환율이라 또 다르고. 일단 서윤씨 방식(월말)으로 장부 유지해."
