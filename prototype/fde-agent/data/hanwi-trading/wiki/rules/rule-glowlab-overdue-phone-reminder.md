---
id: wiki:rule-glowlab-overdue-phone-reminder
type: Rule
title: 글로우랩 연체 15일 경과 시 대표 직접 전화 독촉
entities:
  - cus:glowlab
owner_role: finance
sources:
  - doc:memos/대표_수첩메모_11-28.png
  - doc:chats/kakao_glowlab.txt
confidence: 0.7
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 글로우랩 미수금이 연체 15일을 넘기면 대표가 직접 전화로 독촉하도록 보고한다.
severity: info
statement: 글로우랩 미수금이 연체 15일을 넘기면 대표가 직접 전화로 독촉하도록 보고한다.
rule_candidates:
  - r43
---

# 글로우랩 연체 15일 경과 시 대표 직접 전화 독촉

## 규칙
- 글로우랩 연체가 15일을 넘기면 직접 전화로 독촉한다.[^1]
- 재무 AI는 만기 후 15일째에 대표에게 알린다.[^1]

## 근거
- 대표 수첩 메모 11/28: "글로우랩 연체 15일 → 직접 전화".[^1]
- 글로우랩은 첫 거래에 B/L 후 45일 후불을 받았다. 이례적인 예외로 대표가 수락했다. 만기일은 거래처 페이지의 결제조건으로 계산한다.[^2]

## 예외
- 확인된 예외 없음. 연체 15일의 시작일(만기일 기준인지)은 메모에 적혀 있지 않아 확인이 필요하다.

[^1]: memos/대표_수첩메모_11-28.png — "글로우랩 연체 15일 → 직접 전화"
[^2]: chats/kakao_glowlab.txt — "결제는 B/L 후 45일 후불로 부탁드려요. / 첫 거래라 이례적인데 알겠습니다."
