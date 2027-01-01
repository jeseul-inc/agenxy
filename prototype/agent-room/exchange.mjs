const reply = (data, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
export async function exchange(request, db) {
  if (
    request.method !== "POST" ||
    request.headers.get("content-type") !== "application/json" ||
    request.headers.get("origin") !== new URL(request.url).origin
  )
    return reply({}, 403);
  if (Number(request.headers.get("content-length")) > 68000)
    return reply({}, 413);
  const { action, token, data, count, prior } =
    (await request.json().catch(() => ({}))) || {};
  const now = Date.now();
  const valid =
    typeof data === "string" &&
    /^[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{22,8000}$/.test(data);
  if (action === "create" && valid) {
    const ids = Array.from({ length: 4 }, () => crypto.randomUUID());
    const results = await db.batch([
      db.prepare("DELETE FROM rooms WHERE expires<=?").bind(now),
      db
        .prepare(
          "INSERT INTO rooms(owner,a,b,c,topic,expires) SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM rooms)<500",
        )
        .bind(...ids, data, now + 3600000),
    ]);
    return results[1].meta.changes ? reply({ owner: ids[0] }) : reply({}, 429);
  }
  if (typeof token !== "string" || token.length !== 36) return reply({}, 404);
  if (action === "delete") {
    await db.prepare("DELETE FROM rooms WHERE owner=?").bind(token).run();
    return reply({});
  }
  const room = await db
    .prepare(
      "SELECT * FROM rooms WHERE (owner=? OR a=? OR b=? OR c=?) AND expires>?",
    )
    .bind(token, token, token, token, now)
    .first();
  if (!room) return reply({}, 404);
  const links = [room.a, room.b, room.c],
    role = links.indexOf(token);
  if (action === "receipt" && role >= 0) {
    const allowed = ["opened", "displayed", "decision"];
    if (!allowed.includes(data) || (data === "decision" && !room.decision))
      return reply({}, 400);
    const path = "$." + ["pickle", "muse", "bird"][role] + "." + data;
    await db
      .prepare(
        "UPDATE rooms SET receipts=json_insert(receipts,?,?) WHERE owner=? AND expires>?",
      )
      .bind(path, now, room.owner, now)
      .run();
    return reply({});
  }
  const thread = JSON.parse(room.thread);
  const last = thread.at(-1);
  const pending = last && !last.answer && !last.closed;
  const responses = thread.filter((round) => round.answer).length;
  const total = [room.ra, room.rb, room.rc].filter(Boolean).length + responses;
  if (action === "askMuse" || action === "followup") {
    if (action === "askMuse" && role === -1) {
      if (
        !room.rb ||
        !room.review ||
        pending ||
        thread.length >= 5 ||
        room.review.slice(0, 16) !== prior ||
        last?.review === room.review ||
        count !== total
      )
        return reply({}, 409);
      thread.push({ review: room.review, at: now });
    } else if (action === "followup" && role === 1 && valid) {
      if (!pending || last.review.slice(0, 16) !== prior || count !== total)
        return reply({}, 409);
      last.answer = { body: data, at: now };
    } else return reply({}, 403);
    const result = await db
      .prepare(
        "UPDATE rooms SET thread=? WHERE owner=? AND expires>? AND decision IS NULL AND review IS ? AND thread=? AND ((ra IS NOT NULL)+(rb IS NOT NULL)+(rc IS NOT NULL))=?",
      )
      .bind(
        JSON.stringify(thread),
        room.owner,
        now,
        room.review,
        room.thread,
        total - responses,
      )
      .run();
    return reply({}, result.meta.changes ? 200 : 409);
  }
  if (action === "read") {
    const entries = [
      { role: -1, body: room.topic },
      ...[room.ra, room.rb, room.rc]
        .filter(Boolean)
        .map((s) => JSON.parse(s))
        .sort((a, b) => a.at - b.at),
    ];
    return reply({
      role,
      entries,
      ...(role === -1 || role === 1 ? { thread } : {}),
      decision: room.decision,
      expires: room.expires,
      ...(role === -1
        ? { links, review: room.review, receipts: JSON.parse(room.receipts) }
        : {}),
    });
  }
  if (
    role === -1 &&
    ["review", "decide", "debate", "finish"].includes(action)
  ) {
    const isReview = action !== "decide";
    const debate = action === "debate";
    const finish = action === "finish";
    if (
      !Number.isInteger(count) ||
      count < 0 ||
      count > 8 ||
      (isReview
        ? typeof data !== "string" ||
          !/^[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{22,60000}$/.test(data)
        : !valid)
    )
      return reply({}, 400);
    if (
      (pending &&
        isReview &&
        !finish &&
        !(last.automatic && action === "review")) ||
      (debate && (!room.rb || thread.length >= 5)) ||
      (finish &&
        (!last?.automatic || last.review !== room.review || last.closed)) ||
      count !== total ||
      room.decision ||
      (room.review?.slice(0, 16) ?? null) !== prior
    )
      return reply({}, 409);
    if (debate) thread.push({ review: data, at: now, automatic: true });
    if (finish || (pending && action === "review")) last.closed = true;
    const field = isReview ? "review" : "decision";
    const update = await db
      .prepare(
        "UPDATE rooms SET " +
          field +
          "=?, thread=? WHERE owner=? AND expires>? AND decision IS NULL AND review IS ? AND thread=? AND ((ra IS NOT NULL)+(rb IS NOT NULL)+(rc IS NOT NULL))=?",
      )
      .bind(
        data,
        JSON.stringify(thread),
        token,
        now,
        room.review,
        room.thread,
        count - responses,
      )
      .run();
    return reply({}, update.meta.changes ? 200 : 409);
  }
  if (action === "reply" && valid && role >= 0) {
    const col = ["ra", "rb", "rc"][role];
    const result = await db
      .prepare(
        "UPDATE rooms SET " +
          col +
          "=? WHERE owner=? AND " +
          col +
          " IS NULL AND decision IS NULL AND expires>?",
      )
      .bind(JSON.stringify({ body: data, role, at: now }), room.owner, now)
      .run();
    return reply({}, result.meta.changes ? 200 : 409);
  }
  return reply({}, 400);
}
