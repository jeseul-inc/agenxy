---
id: wiki:supplier-fangze
type: Supplier
title: 芳泽 (SH FANGZE DAILYCHEM)
entities:
  - sup:fangze
  - rule:chase-missing-purchase-fapiao
  - rule:holiday-lead-time-buffer
  - rule:sunscreen-label-check
owner_role: sourcing
sources:
  - doc:bank/人民币对公账户流水_2026-09_11.csv
  - doc:chats/wechat_fangze.txt
  - doc:chats/wechat_internal_hanwi.txt
confidence: 0.8
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 月结45天 공급사. 发票를 월말에 통합 발행하므로 미수취 시 지속 독촉이 필요하다.
---

# 芳泽 (SH FANGZE DAILYCHEM)

## 개요
- 표기: 芳泽 · SH FANGZE DAILYCHEM · 芳泽-王总(王总). 통화 CNY, 增值税发票 필요.
- 취급 품목: F01, F02, F03, F04, F05.
- 담당자: 王总.
- 거래 이력: PO-2610-B, 발주일 2026-10-06.
- 지급: 2026-11-29 CNY 127,916.00, 摘要 "货款 月结货款 PO-2610-B / SH FANGZE DAILYCHEM"[^1].

## 결제조건
- 月结45天(월 마감 후 45일), 王总 확인 2026-10-06[^2].
- 은행 적요 표기는 "月结货款"[^1].
- 별도의 월 대조일은 문서에 기재되어 있지 않음.
- 발票 발행 방식: 월말에 통합하여 발행(10-15, "货到仓了。发票我们月底统一开")[^3].
- 지급 계좌 표기: 은행 적요상 상대방은 SH FANGZE DAILYCHEM[^1].

## 특이사항
- 매입 发票가 없으면 매입세액 공제도 出口退税도 받을 수 없으므로 공급사에 계속 재촉(이서윤 11-20)[^4]. → [[wiki:rule-chase-missing-purchase-fapiao]]
- 국경절·춘절 전후 리드타임 7일 가산[^5]. → [[wiki:rule-holiday-lead-time-buffer]]
- F01(선크림 계열 SKU 포함 공급): 올데이뷰티 선크림 표시 점검은 [[wiki:rule-sunscreen-label-check]] 참조.

[^1]: bank/人民币对公账户流水_2026-09_11.csv
[^2]: chats/wechat_fangze.txt — "好的，月结45天。"
[^3]: chats/wechat_fangze.txt — "货到仓了。发票我们月底统一开。"
[^4]: chats/wechat_internal_hanwi.txt — "발票 없으면 매입세액 공제도 退税도 못 받아요. 계속 재촉해주세요."
[^5]: chats/wechat_internal_hanwi.txt — "국경절이나 춘절 전후엔 공급사 리드타임에 7일 더해서 잡아."
