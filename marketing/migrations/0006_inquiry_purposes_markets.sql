-- 2026-12-07: the request asks what it is for and which countries the business deals with
-- (user: "맨 처음에 목적을 추가해서 무료 사전 진단, AX 지원사업 컨설팅, 제휴/파트너십 복수로" · "나라는 '비즈니스 연관 국가'로
-- … 대한민국, 중국, 미국, 일본, 베트남, 기타 … 기타 선택하면 텍스트 입력"). `country` stays: the country of the
-- registration number (kr · cn · other), now picked with the number's kind. Older rows keep NULL here.
ALTER TABLE inquiries ADD COLUMN purposes TEXT;       -- JSON: diagnosis · ax_grant · partnership
ALTER TABLE inquiries ADD COLUMN markets TEXT;        -- JSON: kr · cn · us · jp · vn · other
ALTER TABLE inquiries ADD COLUMN markets_other TEXT;  -- 60, the countries typed for "other"
ALTER TABLE inquiries ADD COLUMN referrer TEXT;       -- 80, optional: the company or person who referred them
