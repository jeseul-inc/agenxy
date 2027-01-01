const names = ["피클", "뮤즈", "네이버 버드"];
const $ = (s) => document.querySelector(s);
const form = $("form"),
  input = $("textarea"),
  statusLine = $("#status");
let [token, key] = location.hash.slice(1).split(".");
const toPhone = location.search === "?share";
const guestMode = location.search === "?join";
$("#example").onclick = () => {
  input.value =
    "금요일 저녁 모임에 네 명이 참석해요. 온정은 7시부터 90분, 소담은 7시 반부터 150분 이용할 수 있어요. 한 명이 9시에 떠나야 한다면 어디가 좋을까요?";
  input.focus();
};
function showRoom() {
  $("#starter").hidden = true;
  $("#roomInfo").hidden = false;
  $("#example").hidden = true;
}
const deliveries = new Set();
async function acknowledge(stage) {
  if (deliveries.has(stage) || toPhone) return;
  try {
    await call("receipt", stage);
    deliveries.add(stage);
  } catch {}
}

let timer,
  revision = "";
const encode = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll("/", "_")
    .replaceAll("+", "-")
    .replaceAll("=", "");
const decode = (s) =>
  Uint8Array.from(atob(s.replaceAll("_", "/").replaceAll("-", "+")), (c) =>
    c.charCodeAt(0),
  );
const secret = () =>
  crypto.subtle.importKey("raw", decode(key), "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
async function seal(text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await secret(),
    new TextEncoder().encode(text),
  );
  return encode(iv) + "." + encode(new Uint8Array(cipher));
}
async function read(text) {
  const [iv, data] = text.split(".");
  const bytes = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: decode(iv) },
    await secret(),
    decode(data),
  );
  return new TextDecoder().decode(bytes);
}
async function call(action, data, extra = {}) {
  const res = await fetch("/exchange", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, token, data, ...extra }),
  });
  if (!res.ok)
    throw Error(
      res.status === 404
        ? "종료되었거나 만료된 초대입니다."
        : res.status === 409
          ? "방이 변경됐습니다. 최신 의견과 결정을 확인해 주세요."
          : "요청을 처리하지 못했습니다. 다시 시도해 주세요.",
    );
  return res.json();
}
function link(t) {
  return location.origin + location.pathname + "#" + t + "." + key;
}
function error(e) {
  if (e.name === "OperationError" || e.name === "InvalidCharacterError") {
    statusLine.textContent =
      "초대 내용을 열 수 없어요. 초대 주소를 처음부터 끝까지 다시 복사해 주세요.";
    form.hidden = true;
    return;
  }
  statusLine.textContent = e.message;
  if (e.message.includes("만료")) {
    form.hidden = true;
    $("#owner").hidden = true;
    clearTimeout(timer);
  } else if (token) {
    clearTimeout(timer);
    timer = setTimeout(() => refresh().catch(error), 6000);
  }
}
let currentRoom,
  generation = 0;
async function refresh() {
  const sequence = ++generation;
  clearTimeout(timer);
  const room = await call("read");
  if (toPhone && room.role >= 0) {
    showPhone(room.role);
    return;
  }
  if (room.role >= 0) await acknowledge("opened");
  showRoom();
  const left = Math.ceil((room.expires - Date.now()) / 60000);
  $("#remaining").textContent = left > 0 ? left + "분 남음" : "만료";
  if (revision !== JSON.stringify(room)) {
    const box = document.createDocumentFragment();
    for (const entry of room.entries) {
      const label = document.createElement("b"),
        content = document.createElement("p");
      label.textContent =
        entry.role < 0 ? "" : names[entry.role] + " 초대 링크로 받은 의견";
      content.textContent = await read(entry.body);
      if (entry.role >= 0) box.append(label);
      box.append(content);
    }
    if (sequence !== generation) return;
    $("#conversation").replaceChildren(box);
    currentRoom = room;
    const last = room.thread?.at(-1);
    const waiting = last && !last.closed && !last.answer && !room.decision;
    await renderThread(room);
    if (sequence !== generation) return;
    if (room.decision) {
      $("#outcome p").textContent = await read(room.decision);
      $("#outcome").hidden = false;
      form.hidden = true;
      $("#transfer").hidden = true;
      $("#progress").hidden = true;
      statusLine.textContent = "의견 접수가 끝났습니다.";
    }
    if (room.links) {
      $("#owner").hidden = false;
      if (room.review) await showReview(room);
      $("#transfer").disabled = Boolean(waiting && !last.automatic);
      if (last && bridge?.waiting) advance(currentRoom);
      if (bridge?.waiting || bridge?.finishing) {
        $("#decision").hidden = true;
        $("#transfer").disabled = true;
        $("#roundStatus").textContent = "";
      }
      $("#transfer").textContent =
        (canAuto(room)
          ? "자동 토론 또는 일반 검토 열기 · 의견 "
          : "이 Mac에서 검토 열기 · 의견 ") +
        snapshot(room).count +
        "건";
      if (room.decision && !room.review) $("#review").hidden = true;
      renderLinks(room);
    } else {
      const sent = room.entries.some((e) => e.role === room.role);
      form.hidden = (sent && !waiting) || Boolean(room.decision);
      form.querySelector("button[type=submit]").textContent =
        names[room.role] + (waiting ? " 추가 의견 제출" : " 의견 제출");
      input.placeholder = "기존 의견을 참고해 답글을 남겨 주세요.";
      await acknowledge(room.decision ? "decision" : "displayed");
      if (sent && !room.decision)
        statusLine.textContent = waiting
          ? "새 검토가 도착했습니다. 위의 반론에 답해 주세요."
          : room.role === 1
            ? "의견을 전달했습니다. 이 탭에서 다음 검토를 자동으로 표시합니다."
            : "의견을 전달했습니다.";
    }
    revision = JSON.stringify(room);
  }
  if (sequence === generation && (!room.decision || room.links))
    timer = setTimeout(() => refresh().catch(error), 6000);
}
form.onsubmit = async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  const button = form.querySelector("button[type=submit]");
  button.disabled = true;
  try {
    if (!token) key = encode(crypto.getRandomValues(new Uint8Array(32)));
    const last = currentRoom?.thread?.at(-1);
    const result =
      last && !last.closed && !last.answer
        ? await call("followup", await seal(text), {
            count: snapshot(currentRoom).count,
            prior: last.review.slice(0, 16),
          })
        : await call(token ? "reply" : "create", await seal(text));
    input.value = "";
    if (result.owner) {
      token = result.owner;
      history.replaceState(null, "", link(token));
    }
    form.hidden = true;
    await refresh();
  } catch (e) {
    error(e);
  } finally {
    button.disabled = false;
  }
};
$("#finish").onclick = async () => {
  if (!confirm("모든 링크를 종료하고 이 방의 답글을 삭제할까요?")) return;
  try {
    await call("delete");
    location.replace(location.pathname);
  } catch (e) {
    error(e);
  }
};
const localOrigin = "http://127.0.0.1:4196";
const progress = $("#progress");
let bridge, unsaved;
const agentName = (agent) => (agent === "claude" ? "Claude Code" : "Codex");
const snapshot = (room) => ({
  count:
    room.entries.length -
    1 +
    (room.thread || []).filter((r) => r.answer).length,
  prior: room.review?.slice(0, 16) ?? null,
});
function appendReview(box, review) {
  for (const turn of review.turns) {
    const title = document.createElement("b"),
      body = document.createElement("p");
    title.textContent = agentName(turn.agent);
    body.textContent = turn.text;
    box.append(title, body);
  }
}
async function renderThread(room) {
  const box = document.createDocumentFragment();
  for (const [index, round] of (room.thread || []).entries()) {
    const heading = document.createElement("h2");
    heading.textContent = "뮤즈와 이어서 토론 · " + (index + 1) + "차";
    box.append(heading);
    appendReview(box, JSON.parse(await read(round.review)));
    if (round.closed && !round.answer) {
      const note = document.createElement("p");
      note.textContent = "뮤즈 회신 없이 정리했습니다.";
      box.append(note);
    }
    if (round.answer) {
      const title = document.createElement("b"),
        body = document.createElement("p");
      title.textContent = "뮤즈 추가 의견";
      body.textContent = await read(round.answer.body);
      box.append(title, body);
    }
  }
  $("#thread").replaceChildren(box);
}
async function showReview(room) {
  const review = JSON.parse(await read(room.review));
  const last = room.thread?.at(-1);
  const shared = last?.review === room.review;
  const changed = review.count !== snapshot(room).count;
  const box = $("#turns");
  box.replaceChildren();
  if (!shared) appendReview(box, review);
  $("#roundStatus").textContent = room.decision
    ? ""
    : shared
      ? last.answer
        ? "뮤즈가 답했어요. 지금 결정하거나 새 의견으로 다시 검토하세요."
        : "뮤즈 답변 대기 중 · 작업이 끝났다면 기존 뮤즈 대화에 ‘같은 방에서 새 검토에 답해 줘’라고 보내세요. 지금 결정하면 답변 접수가 끝납니다."
      : changed
        ? "새 의견으로 다시 검토해 주세요."
        : "의견 " + review.count + "건을 반영한 검토";
  $("#askPanel").hidden = Boolean(
    review.outcome ||
    room.decision ||
    changed ||
    shared ||
    room.thread?.length >= 5 ||
    !room.entries.some((e) => e.role === 1),
  );
  $("#decision").hidden =
    (changed && !shared) ||
    Boolean(room.decision) ||
    review.outcome === "summary";
  if (review.outcome && !room.decision && !shared && !changed) {
    const needed = review.outcome === "decision";
    $("#roundStatus").textContent = needed
      ? "결정이 필요해요 · 아래에 선택을 남겨 주세요."
      : "토론 완료 · 추가 결정이 필요하지 않아요. 외부 실행은 하지 않았습니다.";
    document.title = needed
      ? "결정 요청 · Agent Room"
      : "토론 완료 · Agent Room";
  }
  if (
    shared &&
    last.automatic &&
    !last.answer &&
    !room.decision &&
    bridge?.waiting
  )
    $("#roundStatus").textContent =
      "뮤즈에 검토를 공유했어요. 회신을 기다리고 있습니다.";
}
$("#askMuse").onclick = async () => {
  $("#askMuse").disabled = true;
  try {
    await call("askMuse", null, snapshot(currentRoom));
    await refresh();
    $("#roundStatus").scrollIntoView({ block: "center" });
  } catch (e) {
    error(e);
    await refresh().catch(error);
  } finally {
    $("#askMuse").disabled = false;
  }
};
function reviewTopic() {
  const base = $("#conversation").innerText;
  const thread = $("#thread").innerText.trim();
  if (!thread) return base;
  const remaining = 6500 - base.length - 40;
  return (
    base + "\n\n최근 토론 (최신 발언 우선 보존)\n" + thread.slice(-remaining)
  );
}
function canAuto(room) {
  return (
    !(
      room.thread.at(-1)?.automatic &&
      !room.thread.at(-1)?.answer &&
      !room.thread.at(-1)?.closed
    ) &&
    room.entries.some((e) => e.role === 1) &&
    room.thread.length < 5 &&
    room.expires > Date.now() + 150000
  );
}
function advance(room) {
  if (!bridge?.waiting || !room || room.decision) return;
  const round = room.thread.at(-1);
  if (!round || round.review !== bridge.shared || room.review !== bridge.shared)
    return;
  if (!round.answer && Date.now() < bridge.deadline) return;
  bridge.waiting = false;
  clearTimeout(bridge.timeout);
  if (bridge.popup.closed) {
    $("#transfer").disabled = false;
    $("#decision").hidden = false;
    progress.textContent = "로컬 창이 닫혀 자동 토론이 중단됐습니다.";
    return;
  }
  Object.assign(bridge, snapshot(room), {
    finished: false,
    finishing: true,
    phase: "finish",
  });
  progress.textContent = "결론을 정리하고 있어요.";
  bridge.popup.postMessage(
    {
      type: "finish",
      requestId: bridge.requestId,
      topic: round.answer
        ? reviewTopic()
        : "이번 회차 뮤즈 회신 없음.\n" + reviewTopic().slice(0, 6470),
      answer: round.answer ? $("#thread p:last-child").textContent : "",
    },
    localOrigin,
  );
}
$("#transfer").onclick = () => {
  if (!currentRoom?.links || currentRoom.decision) return;
  if (
    bridge &&
    (!bridge.finished || bridge.waiting || bridge.finishing) &&
    !bridge.popup.closed
  ) {
    bridge.popup.focus();
    return;
  }
  const requestId = crypto.randomUUID();
  const popup = window.open(localOrigin + "/#" + requestId, "_blank");
  if (!popup) {
    progress.textContent = "팝업을 허용한 뒤 다시 열어 주세요.";
    return;
  }
  bridge = {
    popup,
    requestId,
    topic: reviewTopic(),
    autoAllowed: canAuto(currentRoom),
    ...snapshot(currentRoom),
  };
  progress.textContent = "로컬 대화창에 연결 중…";
  window.setTimeout(() => {
    if (bridge?.requestId === requestId && !bridge.ready) {
      bridge.finished = true;
      progress.textContent =
        "로컬 서버 연결을 확인해 주세요. 이 Mac의 agent-room 폴더에서 npm run live를 실행한 뒤 다시 열어 주세요.";
    }
  }, 6000);
};
window.addEventListener("message", (event) => {
  const data = event.data;
  if (
    !bridge ||
    event.origin !== localOrigin ||
    event.source !== bridge.popup ||
    data?.requestId !== bridge.requestId
  )
    return;
  switch (data.type) {
    case "hello":
      bridge.popup.postMessage(
        {
          type: "draft",
          autoAllowed: bridge.autoAllowed,
          topic: bridge.topic,
          requestId: bridge.requestId,
        },
        localOrigin,
      );
      break;
    case "ready":
      bridge.ready = true;
      progress.textContent = "로컬 창에서 내용을 확인하고 대화를 시작하세요.";
      break;
    case "cancel":
    case "failed":
      clearTimeout(bridge.timeout);
      bridge.cancelled = true;
      bridge.waiting = bridge.finishing = false;
      bridge.finished = true;
      revision = "";
      refresh().catch(error);
      progress.textContent =
        "자동 호출이 멈췄습니다. 도착한 의견은 방에 남아요.";
      return;
    case "started":
      if (data.phase === "debate" && bridge.autoAllowed)
        bridge.phase = "debate";
      else if (!bridge.finishing) bridge.phase = "manual";
      bridge.cancelled = false;
      bridge.finished = false;
      progress.textContent = "검토 중…";
      break;
    case "progress":
      progress.textContent = data.agent
        ? agentName(data.agent) + " 답변을 기다리는 중…"
        : "검토 중…";
      break;
    case "complete":
      if (
        bridge.finished ||
        !Array.isArray(data.turns) ||
        bridge.cancelled ||
        data.turns.length !==
          (bridge.phase === "debate" ? 2 : bridge.phase === "finish" ? 1 : 3)
      )
        return;
      bridge.finished = true;
      unsaved = { ...bridge, turns: data.turns };
      saveReview();
  }
});
async function saveReview() {
  const pending = unsaved;
  if (!pending) return;
  const { turns, count, prior, requestId, popup } = pending;
  $("#retry").hidden = true;
  try {
    progress.textContent = "결과를 저장하고 있어요.";
    const phase = pending.phase || "manual";
    const review = { count, turns };
    if (phase === "finish") {
      const final = turns[0];
      review.outcome = /^\[정리\]/.test(final.text) ? "summary" : "decision";
      review.turns = [
        { ...final, text: final.text.replace(/^\[(결정|정리)\]\s*/, "") },
      ];
    }
    const encrypted = await seal(JSON.stringify(review));
    await call(phase === "manual" ? "review" : phase, encrypted, {
      count,
      prior,
    });
    unsaved = null;
    if (
      phase === "debate" &&
      bridge.requestId === requestId &&
      !bridge.cancelled
    ) {
      Object.assign(bridge, {
        waiting: true,
        shared: encrypted,
        deadline: Date.now() + 120000,
      });
      bridge.timeout = setTimeout(() => {
        if (bridge?.requestId === requestId && bridge.waiting)
          refresh()
            .then(() => advance(currentRoom))
            .catch(error);
      }, 120050);
      popup.postMessage({ type: "waiting", requestId }, localOrigin);
      progress.textContent =
        "뮤즈 답변 대기 중 · 최대 2분 후 자동으로 정리합니다.";
      await refresh();
      return;
    }
    bridge.finishing = false;
    popup.postMessage(
      { type: "saved", requestId, outcome: review.outcome },
      localOrigin,
    );
    await refresh();
    progress.textContent =
      phase === "finish" ? "자동 토론 완료" : "검토가 끝났습니다.";
    $("#turns").scrollIntoView({ block: "start" });
  } catch (e) {
    if (pending.phase === "finish" || pending.phase === "debate") {
      bridge.finishing = false;
      revision = "";
      popup.postMessage({ type: "halt", requestId }, localOrigin);
    }
    progress.textContent = e.message;
    await refresh().catch(error);
    if (
      currentRoom &&
      snapshot(currentRoom).count === count &&
      snapshot(currentRoom).prior === prior
    )
      $("#retry").hidden = false;
    else
      progress.textContent =
        "검토 중 새 의견이나 결과가 도착했습니다. 최신 내용으로 다시 검토해 주세요.";
  }
}
$("#retry").onclick = saveReview;
$("#decision").onsubmit = async (e) => {
  e.preventDefault();
  const body = $("#decision textarea").value.trim();
  if (!body) return;
  const button = $("#decision button");
  button.disabled = true;
  const version = snapshot(currentRoom);
  try {
    await call("decide", await seal(body), version);
    await refresh();
    $("#outcome").scrollIntoView();
  } catch (e) {
    error(e);
    await refresh().catch(error);
  } finally {
    button.disabled = false;
  }
};
if (!token && (guestMode || toPhone)) {
  form.hidden = true;
  showRoom();
  statusLine.textContent =
    "초대 주소가 잘렸어요. # 뒤의 내용까지 포함해 원래 링크를 다시 열어 주세요.";
} else if (token) {
  showRoom();
  form.hidden = true;
  refresh().catch(error);
}
