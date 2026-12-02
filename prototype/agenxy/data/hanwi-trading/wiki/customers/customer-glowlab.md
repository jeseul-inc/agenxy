---
id: wiki:customer-glowlab
type: Customer
title: 글로우랩 (GlowLab Inc.)
entities:
  - cus:glowlab
  - rule:glowlab-overdue-phone-reminder
owner_role: sourcing
sources:
  - doc:export-invoices/HW-CI-2609-B_SO-2609-B.pdf
  - doc:chats/kakao_glowlab.txt
  - doc:memos/바이어_결제조건_메모.png
  - doc:memos/대표_수첩메모_11-28.png
confidence: 0.85
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: B/L 후 45일 후불(O/A) 바이어. 첫 거래 후불은 예외로 수락했고, 연체 15일 경과 시 대표가 직접 전화한다.
---

# 글로우랩 (GlowLab Inc.)

## 개요
- 표기: 글로우랩 · GlowLab Inc. · 글로우 · 글로우랩 김대표(김대표). 등록번호(license_no) 제0000-0002호.
- 주소 표기: 서울 성동구 (가상).
- 거래 이력(주문): SO-2609-B (USD), 주문일 2026-09-10, ETD 2026-09-29, 상태 shipped. CI는 HW-CI-2609-B[^1].
- 수출 조건: FOB Shanghai, 원산지 CHINA, 목적지 Incheon Port[^2].
- 현재 문서의 입금 레코드에는 글로우랩 건이 없음.

## 결제조건
- B/L 후 45일 후불. 출처별 표기:
- 카톡(김대표, 09-10): "결제는 B/L 후 45일 후불"[^3]
- CI: "Payment: B/L일+45일 후불(O/A)"[^4]
- 결제조건 메모: "글로우 — B/L+45일 후불 (첫거래...)" (문구 미완결)[^5]
- 첫 거래에 후불은 이례적인 예외이며 박도현이 수락함[^3].
- 연체 시: 15일 경과하면 대표가 직접 전화로 독촉(대표 메모 11/28)[^6]. → [[wiki:rule-glowlab-overdue-phone-reminder]]
- 선입금 비율·허용 차액은 문서에 기재 없음.

## 품질 요구
- 글로우랩 고유의 유통기한·라벨·표시 요구는 현재 문서에 기재되어 있지 않음.

[^1]: export-invoices/HW-CI-2609-B_SO-2609-B.pdf
[^2]: export-invoices/HW-CI-2609-B_SO-2609-B.pdf — "Terms: FOB Shanghai ... Origin: CHINA Destination: Incheon Port"
[^3]: chats/kakao_glowlab.txt — "결제는 B/L 후 45일 후불로 부탁드려요. / 첫 거래라 이례적인데 알겠습니다."
[^4]: export-invoices/HW-CI-2609-B_SO-2609-B.pdf — "Payment: B/L일+45일 후불(O/A)"
[^5]: memos/바이어_결제조건_메모.png — "글로우 — B/L+45일 후불 (첫거래...)"
[^6]: memos/대표_수첩메모_11-28.png — "글로우랩 연체 15일 → 직접 전화"
