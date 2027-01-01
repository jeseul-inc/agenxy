import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { exchange } from "./exchange.mjs";
const sqlite = new DatabaseSync(":memory:");
for (const f of ["0000_rooms", "0001_review", "0002_receipts", "0003_thread"])
  sqlite.exec(readFileSync(new URL(f + ".sql", import.meta.url), "utf8"));
const db = {
  prepare(sql) {
    const st = sqlite.prepare(sql);
    return {
      bind(...args) {
        return {
          run: () => ({ meta: st.run(...args) }),
          first: () => st.get(...args),
        };
      },
    };
  },
  batch: (list) => list.map((s) => s.run()),
};
const data = "a".repeat(16) + "." + "b".repeat(22);
async function send(action, token, params = {}, status = 200) {
  const res = await exchange(
    new Request("https://example.org/exchange", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        origin: "https://example.org",
      },
      body: JSON.stringify({ action, token, ...params }),
    }),
    db,
  );
  assert.equal(res.status, status, action);
  return res.json();
}
const { owner } = await send("create", null, { data });
const {
  links: [pickle, muse, bird],
} = await send("read", owner);
await send("reply", muse, { data });
await send("reply", muse, { data }, 409);
let prior = null;
for (let count = 1; count <= 5; count++) {
  const review = String(count) + data.slice(1);
  await send("review", owner, { count, prior, data: review });
  prior = review.slice(0, 16);
  assert.equal((await send("read", muse)).thread.length, count - 1);
  await send("askMuse", muse, { count, prior }, 403);
  await send("askMuse", owner, { count, prior });
  await send("askMuse", owner, { count, prior }, 409);
  for (const t of [pickle, bird]) {
    const r = await send("read", t);
    assert(!r.thread && !r.review && !r.links);
    await send("followup", t, { count, prior, data }, 403);
  }
  assert.equal((await send("read", muse)).thread.at(-1).review, review);
  await send("followup", muse, { count, prior: null, data }, 409);
  await send("followup", muse, { count, prior, data });
  await send("followup", muse, { count, prior, data }, 409);
  await send("decide", owner, { count, prior, data }, 409);
}
await send("decide", owner, { count: 6, prior, data });
await send("reply", bird, { data }, 409);
assert.equal((await send("read", owner)).thread.length, 5);
console.log("5 rounds OK");
for (const reply of [true, false]) {
  const { owner } = await send("create", null, { data });
  const {
    links: [p, m],
  } = await send("read", owner);
  await send("debate", owner, { data, count: 0, prior: null }, 409);
  await send("reply", m, { data });
  await send("debate", owner, { data, count: 1, prior: null });
  assert.equal((await send("read", m)).thread[0].automatic, true);
  assert.equal((await send("read", p)).thread, undefined);
  const prior = data.slice(0, 16);
  await send("debate", owner, { data, count: 1, prior }, 409);
  if (reply) await send("followup", m, { count: 1, prior, data });
  const count = reply ? 2 : 1;
  const final = "x" + data.slice(1);
  await send("finish", owner, { data: final, count, prior });
  await send("followup", m, { count, prior, data }, 409);
  const guest = await send("read", m);
  assert(guest.thread[0].closed);
  assert.equal(guest.review, undefined);
  await send("decide", owner, { data, count, prior: final.slice(0, 16) });
}
console.log("automatic + timeout OK");
