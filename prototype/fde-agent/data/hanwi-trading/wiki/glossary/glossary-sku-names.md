---
id: wiki:glossary-sku-names
type: Glossary
title: 품목 표기 대조표 (SKU)
entities:
  - sku:C01
  - sku:C02
  - sku:C03
  - sku:C05
  - sku:C06
  - sku:F01
  - sku:F02
  - sku:F03
  - sku:F04
  - sku:F05
  - sku:H01
  - sku:H02
  - sku:H03
  - sku:H04
  - sku:H05
  - sku:H06
  - sku:Y01
  - sku:Y02
  - sku:Y03
  - sku:Y04
  - sku:Y05
  - sku:Y06
  - sku:Y07
  - sku:Y08
owner_role: sourcing
sources:
  - doc:purchase-fapiao/发票_彩韵_PO-2610-A.pdf
  - doc:export-invoices/HW-CI-2610-A_SO-2610-A.pdf
  - doc:export-invoices/HW-CI-2610-C_SO-2610-C.pdf
  - doc:export-invoices/HW-CI-2610-B_SO-2610-B.pdf
  - doc:export-declarations/出口报关单_SO-2610-B.pdf
  - doc:export-declarations/出口报关单_SO-2610-C.pdf
  - doc:packing-lists/PL_HW-CI-2610-B_SO-2610-B.pdf
  - doc:packing-lists/PL_HW-CI-2610-C_SO-2610-C.pdf
  - doc:packing-lists/PL_HW-CI-2610-A_SO-2610-A.pdf
  - doc:inventory/库存表_2026-11-28.csv
  - doc:chats/wechat_caiyun.txt
  - doc:chats/wechat_internal_hanwi.txt
  - doc:export-invoices/HW-CI-2611-A_SO-2611-A.pdf
  - doc:packing-lists/PL_HW-CI-2611-A_SO-2611-A.pdf
  - doc:chats/wechat_fangze.txt
  - doc:chats/kakao_allday_beauty.txt
  - doc:purchase-fapiao/发票_花沐_PO-2609-B.pdf
  - doc:purchase-fapiao/发票_花沐_PO-2611-B.pdf
  - doc:memos/대표_수첩메모_11-28.png
  - doc:chats/wechat_huamu.txt
  - doc:export-invoices/HW-CI-2609-A_SO-2609-A.pdf
  - doc:export-invoices/HW-CI-2609-B_SO-2609-B.pdf
  - doc:export-declarations/出口报关单_SO-2609-A.pdf
  - doc:export-declarations/出口报关单_SO-2609-B.pdf
  - doc:packing-lists/PL_HW-CI-2609-B_SO-2609-B.pdf
  - doc:packing-lists/PL_HW-CI-2609-A_SO-2609-A.pdf
  - doc:purchase-fapiao/发票_悦颜_PO-2609-A.pdf
  - doc:purchase-fapiao/发票_悦颜_PO-2611-A.pdf
  - doc:chats/wechat_yueyan.txt
  - doc:chats/kakao_happycos.txt
confidence: 0.85
status: needs_review
updated_at: 2026-11-30T07:16:36.024Z
summary: 발票(중문)·CI(영문)·재고표(한글 약칭)에 흩어진 품명을 SKU 코드 하나로 대조
---

# 품목 표기 대조표 (SKU)

## 정의
- 같은 품목이 문서마다 다른 이름으로 적힌다: 발票는 중문(`*化妆品*玻尿酸精华液30ml`), CI·PL은 영문, 재고표·카톡은 한글 약칭.
- 아래 표는 FDE agent가 2단계 병합에서 만든 매핑이며, 담당자(刘洋) 검수 전이다. 재고표에 없는 코드는 만들지 않았다.
- 코드 접두사: Y=悦颜(스킨케어), H=花沐(마스크팩), C=彩韵(색조), F=芳泽(선케어·바디).

| 코드 | 한글 정식명 | 중문 | 영문 | 재고표 약칭 | 관측 표기 수 |
|---|---|---|---|---|---|
| C01 | 벨벳 립틴트 3.5g | 丝绒唇釉3.5g | Velvet Lip Tint 3.5g | 벨벳틴트 | 7 |
| C02 | 쿠션 파운데이션 15g | 气垫粉底15g | Cushion Foundation 15g | 쿠션 | 7 |
| C03 | 아이섀도 팔레트 9색 | 九色眼影盘 | Eyeshadow Palette 9 Colors | 섀도팔레트 | 6 |
| C05 | 틴티드 립밤 3.8g | 润唇膏3.8g | Tinted Lip Balm 3.8g | 립밤 | 6 |
| C06 | 파우더 팩트 12g | 粉饼12g | Powder Compact 12g | 팩트 | 7 |
| F01 | 선크림 SPF50+ 50ml | 防晒霜SPF50+50ml | Sunscreen SPF50+ 50ml | 선크림 | 6 |
| F02 | 선스틱 18g | 防晒棒18g | Sun Stick 18g | 선스틱 | 6 |
| F03 | 바디로션 250ml | 身体乳250ml | Body Lotion 250ml | 바디로션 | 6 |
| F04 | 바디워시 | 沐浴露 | Body Wash | 바디워시 | 3 |
| F05 | 핸드크림 | 护手霜 | Hand Cream | 핸드크림 | 3 |
| H01 | 히알루론산 마스크팩 10매 | 玻尿酸面膜10片 | Hyaluronic Sheet Mask 10pcs | 히알마스크 | 8 |
| H02 | 병풀 마스크팩 10매 | 积雪草面膜10片 | Centella Sheet Mask 10pcs | 시카마스크 | 7 |
| H03 | 콜라겐 탄력 마스크팩 5매 | 胶原紧致面膜5片 | Collagen Firming Mask 5pcs | 콜라겐마스크 | 8 |
| H04 | 쌀겨 브라이트닝 마스크팩 5매 | 米糠亮肤面膜5片 | Rice Bran Brightening Mask 5pcs | 쌀겨마스크 | 7 |
| H05 | 수면팩 100ml | 睡眠面膜100ml | Sleeping Pack 100ml | 수면팩 | 7 |
| H06 | 코팩 30매 | 鼻贴30片 | Nose Strips 30pcs | 코팩 | 7 |
| Y01 | 히알루론산 에센스 30ml | 玻尿酸精华液30ml | Hyaluronic Acid Essence 30ml | 히알에센스 | 7 |
| Y02 | 병풀 진정 크림 50g | 积雪草舒缓面霜50g | Centella Soothing Cream 50g | 시카크림 | 7 |
| Y03 | 비타민C 세럼 30ml | 维C精华30ml | Vitamin C Serum 30ml | 비씨세럼 | 7 |
| Y04 | 수분 토너 150ml | 补水爽肤水150ml | Hydrating Toner 150ml | 수분토너 | 8 |
| Y05 | 아이크림 20g | 眼霜20g | Eye Cream 20g | 아이크림 | 7 |
| Y06 | 클렌징폼 100g | 洁面泡沫100g | Cleansing Foam 100g | 클렌징폼 | 7 |
| Y07 | 나이아신아마이드 앰플 15ml | 烟酰胺安瓶15ml | Niacinamide Ampoule 15ml | 나이아앰플 | 7 |
| Y08 | 펩타이드 크림 50g | 多肽面霜50g | Peptide Cream 50g | 펩타이드크림 | 5 |

[^1]: purchase-fapiao/发票_彩韵_PO-2610-A.pdf
[^2]: export-invoices/HW-CI-2610-A_SO-2610-A.pdf
[^3]: export-invoices/HW-CI-2610-C_SO-2610-C.pdf
[^4]: export-invoices/HW-CI-2610-B_SO-2610-B.pdf
[^5]: export-declarations/出口报关单_SO-2610-B.pdf
[^6]: export-declarations/出口报关单_SO-2610-C.pdf
[^7]: packing-lists/PL_HW-CI-2610-B_SO-2610-B.pdf
[^8]: packing-lists/PL_HW-CI-2610-C_SO-2610-C.pdf
[^9]: packing-lists/PL_HW-CI-2610-A_SO-2610-A.pdf
[^10]: inventory/库存表_2026-11-28.csv
[^11]: chats/wechat_caiyun.txt
[^12]: chats/wechat_internal_hanwi.txt
[^13]: export-invoices/HW-CI-2611-A_SO-2611-A.pdf
[^14]: packing-lists/PL_HW-CI-2611-A_SO-2611-A.pdf
[^15]: chats/wechat_fangze.txt
[^16]: chats/kakao_allday_beauty.txt
[^17]: purchase-fapiao/发票_花沐_PO-2609-B.pdf
[^18]: purchase-fapiao/发票_花沐_PO-2611-B.pdf
[^19]: memos/대표_수첩메모_11-28.png
[^20]: chats/wechat_huamu.txt
[^21]: export-invoices/HW-CI-2609-A_SO-2609-A.pdf
[^22]: export-invoices/HW-CI-2609-B_SO-2609-B.pdf
[^23]: export-declarations/出口报关单_SO-2609-A.pdf
[^24]: export-declarations/出口报关单_SO-2609-B.pdf
[^25]: packing-lists/PL_HW-CI-2609-B_SO-2609-B.pdf
[^26]: packing-lists/PL_HW-CI-2609-A_SO-2609-A.pdf
[^27]: purchase-fapiao/发票_悦颜_PO-2609-A.pdf
[^28]: purchase-fapiao/发票_悦颜_PO-2611-A.pdf
[^29]: chats/wechat_yueyan.txt
[^30]: chats/kakao_happycos.txt
