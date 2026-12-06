-- 2026-12-07: the name shown for the demo's owner (대표) — set by the agency on its own accounts
-- (`inquiry.mjs demo create --name`); NULL shows the demo ID, as before. Accounts issued on a request
-- never get one (the request's contact name stays in `inquiries`, as the privacy policy says).
ALTER TABLE demo_accounts ADD COLUMN owner_name TEXT;
