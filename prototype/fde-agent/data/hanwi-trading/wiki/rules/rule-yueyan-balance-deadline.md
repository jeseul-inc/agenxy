---
id: wiki:rule-yueyan-balance-deadline
type: Rule
title: 悦颜 잔금 발송 후 15일 엄수 (지연 시 단가 인상)
entities:
  - sup:yueyan
owner_role: finance
sources:
  - doc:chats/wechat_yueyan.txt
  - doc:purchase-fapiao/发票_悦颜_PO-2609-A.pdf
  - doc:purchase-fapiao/发票_悦颜_PO-2611-A.pdf
  - doc:chats/wechat_internal_hanwi.txt
  - doc:memos/대표_수첩메모_11-28.png
confidence: 0.95
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 悦颜 잔금은 발송 후 15일 이내에 완납한다. 또 늦으면 다음 단가가 오르므로 기한 전에 지급 일정을 올린다.
severity: warn
statement: 悦颜 잔금은 발송 후 15일 이내에 완납한다. 또 늦으면 다음 단가가 오르므로 기한 전에 지급 일정을 올린다.
rule_candidates:
  - r19
  - r28
  - r29
  - r41
  - r52
  - r53
---

# 悦颜 잔금 발송 후 15일 엄수 (지연 시 단가 인상)

## 규칙
- 悦颜은 30% 선지급, 발送 후 15일 이내 잔금 완납 조건이다.[^1][^2][^3]
- 잔금이 늦으면 다음 단가를 올린다. 사장 방침이라고 했다.[^4][^5]
- 대표 메모 11/28에 "悦颜 尾款 12/3 !! 또 늦으면 단가↑"가 적혀 있다. 12/3을 지급 기한으로 관리한다.[^6]
- 지급 승인은 기한 며칠 전까지 대표에게 올린다.[^5]

## 근거
- 悦颜 陈经理, 위챗 2026-09-02, 2026-10-05.[^1][^4]
- 박도현, 사내 위챗 2026-09-02: "기한 꼭 지켜."[^5]
- 悦颜 发票 PO-2609-A, PO-2611-A의 收款条件.[^2][^3]
- 대표 수첩 메모 11/28.[^6]

## 예외
- 확인된 예외 없음. 이미 한 번 늦은 이력이 있다.[^4]

[^1]: chats/wechat_yueyan.txt — "付款条件不变：30%预付，发货后15天内付清尾款。"
[^2]: purchase-fapiao/发票_悦颜_PO-2609-A.pdf — "收款条件：30%预付，发货后15天内付清尾款"
[^3]: purchase-fapiao/发票_悦颜_PO-2611-A.pdf — "收款条件：30%预付，发货后15天内付清尾款"
[^4]: chats/wechat_yueyan.txt — "下次再晚的话单价要调整，我们老板说的。"
[^5]: chats/wechat_internal_hanwi.txt — "선금 30%, 잔금은 발송 후 15일. 늦으면 다음 단가 올린다고 하니까 기한 꼭 지켜."
[^6]: memos/대표_수첩메모_11-28.png — "悦颜 尾款 12/3 !! 또 늦으면 단가↑"
