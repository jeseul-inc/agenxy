---
id: wiki:rule-chase-missing-purchase-fapiao
type: Rule
title: 매입 发票 미수취 시 공급사 지속 독촉
entities:
  - sup:fangze
owner_role: finance
sources:
  - doc:chats/wechat_internal_hanwi.txt
  - doc:chats/wechat_fangze.txt
confidence: 0.85
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 매입 发票가 오지 않으면 매입세액 공제와 出口退税를 받을 수 없으므로 공급사에 계속 독촉한다. 芳泽는 월말 통합 발행이라는 점을
  감안해 일정을 관리한다.
severity: warn
statement: 매입 发票가 오지 않으면 매입세액 공제와 出口退税를 받을 수 없으므로 공급사에 계속 독촉한다. 芳泽는 월말 통합 발행이라는
  점을 감안해 일정을 관리한다.
rule_candidates:
  - r26
  - r15
---

# 매입 发票 미수취 시 공급사 지속 독촉

## 규칙
- 매입 发票가 없으면 매입세액 공제도 出口退税도 받을 수 없다. 공급사에 계속 재촉한다.[^1]
- 芳泽는 货到仓 후에도 发票를 월말에 통합 발행한다고 했다. 월말까지 미수취인 건을 별도로 추적한다.[^2]
- 월말 이후에도 发票가 없으면 재촉 이력을 남기고 退税 일정 지연 가능성을 보고한다.[^1]

## 근거
- 이서윤, 사내 위챗 2026-11-20: "발票 없으면 매입세액 공제도 退税도 못 받아요."[^1]
- 芳泽 王总, 위챗 2026-10-15: "发票我们月底统一开."[^2]

## 예외
- 확인된 예외 없음. 다른 공급사의 발行 시점은 이 규칙 후보에서 확인되지 않았다.

[^1]: chats/wechat_internal_hanwi.txt — "발票 없으면 매입세액 공제도 退税도 못 받아요. 계속 재촉해주세요."
[^2]: chats/wechat_fangze.txt — "货到仓了。发票我们月底统一开。"
