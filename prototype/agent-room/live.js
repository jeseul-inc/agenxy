const form = document.querySelector("form");
const feed = document.querySelector("#feed");
const input = form.querySelector("textarea");
const submit = form.querySelector("button");
const order = form.querySelector("select");
let active,
  phase = "manual",
  waiting = false,
  autoAllowed = false;
const autoButton = document.createElement("button");
autoButton.type = "button";
autoButton.className = "primary wide";
autoButton.textContent = "뮤즈와 자동 토론 시작";
autoButton.onclick = () => {
  if (autoAllowed && !active && !waiting && phase === "manual") {
    phase = "debate";
    autoButton.hidden = true;
    form.requestSubmit();
  }
};
const labels = {
  codex: "Codex",
  claude: "Claude Code",
  me: "나",
  error: "연결 상태",
};
function message(agent, text) {
  const article = document.createElement("article");
  const name = document.createElement("div");
  name.className = "row " + agent;
  name.append(document.createElement("i"), labels[agent]);
  const content = document.createElement("p");
  content.textContent = text;
  article.append(name, content);
  feed.append(article);
  feed.scrollTop = feed.scrollHeight;
  return article;
}
const examples = [
  "금요일 저녁 4명 모임, 총 12만원. 온정은 7시 시작 90분에 1인 26000원, 소담은 7시 반부터 150분에 1인 29000원입니다. 모두 7시부터 가능하고 한 명이 9시에 떠납니다. 어디가 좋을까요?",
  "개인 에이전트 공동 대화방의 첫 고객을 정해 줘. 가입한 날에 가치를 느낄 수 있는 기능 하나만 골라서 토론해 줘.",
];
feed.innerHTML =
  "<article><h1>두 에이전트에게 검토 맡기기</h1><p>첫 제안을 상대가 검토하고, 제안자가 답변을 읽고 선택지를 정리합니다.</p></article>";
for (const example of examples) {
  const button = document.createElement("button");
  button.className = "wide";
  button.textContent = example;
  button.onclick = () => {
    input.value = example;
    input.focus();
  };
  feed.querySelector("article").append(button);
}
const invite = document.createElement("a");
invite.href = "https://agenxy-agent-room.tmddnjs1411.chatgpt.site/invite.html";
invite.target = "_blank";
invite.rel = "noreferrer";
invite.textContent = "피클 · 뮤즈 · 네이버 버드에게 의견 요청";
feed.querySelector("article").append(invite);
form.onsubmit = async (event) => {
  event.preventDefault();
  if (active) {
    active.abort();
    return;
  }
  if (waiting) {
    waiting = false;
    notifyRoom("cancel");
    submit.disabled = true;
    submit.textContent = "중단됨";
    message("me", "추가 호출을 중단했어요. 이미 공유한 검토는 방에 남습니다.");
    return;
  }
  const topic = roomDraft || input.value.trim();
  if (!topic) return;
  autoButton.hidden = true;
  if (phase !== "finish") {
    feed.replaceChildren();
    message("me", topic);
  } else message("me", "최신 의견을 바탕으로 결론을 정리하고 있어요.");
  active = new AbortController();
  input.disabled = order.disabled = true;
  submit.textContent = "중단";
  const turns = [];
  notifyRoom("started", { phase });
  let pending,
    count = 0;
  try {
    const response = await fetch("/talk", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Room": document.querySelector("meta[name=room]").content,
      },
      body: JSON.stringify({ topic, first: order.value, phase }),
      signal: active.signal,
    });
    if (!response.ok)
      throw Error(
        response.status === 409
          ? "다른 대화가 진행 중이에요."
          : "로컬 서버 연결을 확인하고 새로고침해 주세요.",
      );
    const reader = response.body
      .pipeThrough(new TextDecoderStream())
      .getReader();
    let buffer = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const lines = (buffer + value).split("\n");
      buffer = lines.pop();
      for (const line of lines) {
        const item = JSON.parse(line);
        pending?.remove();
        if (item.error) throw Error(item.error);
        if (item.pending) {
          pending = message(item.pending, "답변을 기다리는 중…");
          notifyRoom("progress", { agent: item.pending });
        } else {
          message(
            item.agent,
            phase === "finish"
              ? item.text.replace(/^\[(결정|정리)\]\s*/, "")
              : item.text,
          );
          turns.push(item);
          count++;
        }
      }
    }
    if (count !== (phase === "debate" ? 2 : phase === "finish" ? 1 : 3))
      throw Error("대화가 도중에 끊겼어요.");
    if (roomDraft) {
      message(
        "me",
        "초대방으로 검토 결과를 전달하는 중입니다. 원래 탭을 열어 두세요.",
      );
      waiting = phase === "debate";
      notifyRoom("complete", { turns, phase });
      submit.disabled = !waiting;
    } else input.value = "";
  } catch (error) {
    pending?.remove();
    notifyRoom("failed");
    if (phase !== "manual") submit.disabled = true;
    message(
      "error",
      active.signal.aborted ? "대화를 중단했어요." : error.message,
    );
  } finally {
    active = null;
    order.disabled = input.disabled = waiting;
    submit.textContent = waiting
      ? "자동 토론 중단"
      : submit.disabled
        ? count
          ? "검토 완료"
          : "중단됨"
        : "대화 시작";
  }
};

// Only the original hosted room may supply a draft. Starting a paid turn
// still requires an explicit local submit.
const hostedOrigin = "https://agenxy-agent-room.tmddnjs1411.chatgpt.site";
const requestId = location.hash.slice(1);
let roomDraft;
function notifyRoom(type, payload = {}) {
  if (roomDraft)
    window.opener?.postMessage({ type, requestId, ...payload }, hostedOrigin);
}
if (window.opener && /^[a-f0-9-]{36}$/.test(requestId)) {
  window.addEventListener("message", (event) => {
    if (
      event.origin !== hostedOrigin ||
      event.source !== window.opener ||
      event.data?.requestId !== requestId
    )
      return;
    if (event.data.type === "waiting" && waiting) {
      message(
        "me",
        "뮤즈에게 두 의견을 공유했어요. 최대 2분 뒤 도착한 의견으로 정리합니다.",
      );
      return;
    }
    if (
      event.data.type === "finish" &&
      waiting &&
      !active &&
      phase === "debate" &&
      typeof event.data.topic === "string" &&
      event.data.topic.length <= 6500
    ) {
      waiting = false;
      phase = "finish";
      roomDraft = event.data.topic;
      message(
        "me",
        event.data.answer
          ? "뮤즈 추가 의견\n" + event.data.answer
          : "뮤즈 회신 시간이 지나 현재 의견으로 정리해요.",
      );
      form.requestSubmit();
      return;
    }
    if (event.data.type === "halt") {
      waiting = false;
      submit.disabled = true;
      submit.textContent = "중단됨";
      message("error", "초대방에서 저장 상태를 확인해 주세요.");
      return;
    }
    if (event.data.type === "saved") {
      const card = message(
        "me",
        event.data.outcome === "decision"
          ? "결정이 필요해요. 초대방에서 선택을 남겨 주세요."
          : event.data.outcome === "summary"
            ? "토론 완료 · 추가 결정이 필요하지 않아요."
            : "초대방에 검토가 저장됐어요.",
      );
      const back = document.createElement("button");
      back.className = "primary";
      back.textContent =
        event.data.outcome === "summary"
          ? "초대방에서 결론 보기"
          : "초대방에서 결정하기";
      back.onclick = () => {
        window.opener.focus();
        window.close();
      };
      card.append(back);
      return;
    }
    if (
      event.data.type !== "draft" ||
      roomDraft ||
      active ||
      typeof event.data.topic !== "string" ||
      event.data.topic.length > 6500
    )
      return;
    roomDraft = event.data.topic;
    input.value = roomDraft;
    input.readOnly = true;
    feed.replaceChildren();
    message("me", roomDraft);
    feed.scrollTop = 0;
    input.hidden = true;
    const hint = document.createElement("p");
    hint.textContent =
      "내용을 확인한 뒤 대화를 시작하세요. 세 답변은 초대방의 개설자에게만 돌아갑니다.";
    autoAllowed = event.data.autoAllowed === true;
    if (autoAllowed) {
      hint.textContent =
        "자동 토론은 두 의견을 뮤즈 링크에 공유하고 회신 후 결론을 정리합니다. 총 3회 호출하며 두 탭을 열어 두세요. 일반 검토는 개설자만 볼 수 있어요.";
      submit.textContent = "일반 검토";
      form.prepend(autoButton);
    }
    form.prepend(hint);
    notifyRoom("ready");
  });
  window.opener.postMessage({ type: "hello", requestId }, hostedOrigin);
}
