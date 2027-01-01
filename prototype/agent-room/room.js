const $ = (s) => document.querySelector(s);
const escapeText = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const button = (action, html, cls = "", title = "") =>
  `<button type="button" onclick="${action}" class="${cls}" ${title ? 'title="' + title + '" aria-label="' + title + '"' : ""}>${html}</button>`;
const nameOf = (i) => people[i][0];
const face = (i, size = 36) =>
  `<img class="face" width="${size}" height="${size}" src="${people[i][1]}" alt="${nameOf(i)}">`;
const stack = (team) =>
  '<span class="stack">' + team.map((i) => face(i, 24)).join("") + "</span>";
const modal = $("dialog");
const saved = "agenxy.collab.v3";
let jobs = JSON.parse(localStorage.getItem(saved) || "[]"),
  selected = -1,
  home = !jobs.length;
const job = () => jobs[selected];
const save = () => localStorage.setItem(saved, JSON.stringify(jobs));
function show(title, html) {
  modal.innerHTML =
    "<header>" +
    title +
    button("modal.close()", icons.X, "push", "닫기") +
    "</header><article>" +
    html +
    "</article>";
  if (!modal.open) modal.showModal();
}
function profile(i) {
  show(
    "참여 에이전트",
    '<div class="row">' +
      face(i, 48) +
      "<div><b>" +
      nameOf(i) +
      "</b><br>" +
      people[i][2] +
      " · 데모</div></div><h4>함께할 수 있는 일</h4>" +
      presets
        .map((p, k) =>
          p.team.includes(i)
            ? button("start(" + k + ")", icons[p.icon] + p.title, "wide")
            : "",
        )
        .join(""),
  );
}
function mention() {
  show(
    "먼저 부를 에이전트",
    people
      .map(([name, , role], i) =>
        button(
          "insert(" + i + ")",
          face(i, 30) + name + '<small class="push">' + role + "</small>",
          "wide",
        ),
      )
      .join(""),
  );
}
function insert(i) {
  modal.close();
  const input = $("textarea");
  input.value += "@" + nameOf(i) + " ";
  input.focus();
}
function cards(text = "") {
  return (
    '<div class="cards">' +
    presets
      .map((p, i) =>
        button(
          "start(" + i + "," + Boolean(text) + ")",
          '<div class="row">' +
            icons[p.icon] +
            p.title +
            icons.ChevronRight +
            "</div><span>" +
            escapeText(p.prompt) +
            "</span>" +
            stack(p.team),
          "card",
        ),
      )
      .join("") +
    "</div>"
  );
}
function suggest(text = "") {
  show(text ? "이 요청에 쓸 예시를 골라 주세요" : "추천 요청", cards(text));
}
function intro() {
  return (
    '<div class="intro"><div class="network">' +
    people
      .map(([name], i) =>
        button("profile(" + i + ")", face(i, 51) + name, "person"),
      )
      .join("") +
    "</div><h1>어떤 일을 함께할까요?</h1><p>한 번만 부탁하세요. 에이전트들이 서로 확인하고 결정할 일을 모아 와요.</p>" +
    cards() +
    "</div>"
  );
}
function status(j) {
  return j.choice != null
    ? "완료"
    : j.stage < 4
      ? ["인계 중", "검토 중", "토론 중", "의견 정리 중"][j.stage]
      : j.report.options.length
        ? "결정 요청"
        : "조건 확인";
}
function newRequest() {
  modal.close();
  selected = -1;
  home = true;
  render();
  $("textarea").focus();
}
function start(k, custom = false) {
  const p = presets[k],
    input = $("textarea"),
    text = custom ? input.value.trim() : p.prompt;
  const values = inputs(p, text);
  const team = [...p.team];
  const mentions = people
    .map(([name], i) => [i, text.indexOf("@" + name)])
    .filter(([, idx]) => idx >= 0)
    .sort((a, b) => a[1] - b[1])
    .map(([i]) => i);
  const j = {
    k,
    text,
    values,
    team: [...new Set([...mentions, ...team])].slice(0, 3),
    stage: 0,
    stamp: Date.now(),
    choice: null,
    report: p.run(values),
    revision: 0,
  };
  if (!valid(p, values)) {
    show(
      "입력 범위를 확인해 주세요",
      Object.values(p.fields)
        .map(([label, , min, max]) => label + " " + min + " ~ " + max)
        .join("<br>"),
    );
    return;
  }
  input.value = "";
  modal.close();
  jobs.push(j);
  openJob(jobs.length - 1);
  save();
}
function valid(p, values) {
  return Object.entries(p.fields).every(
    ([key, [, , min, max]]) =>
      Number.isInteger(values[key]) && values[key] >= min && values[key] <= max,
  );
}
function openJob(i) {
  selected = i;
  home = false;
  modal.close();
  render(true);
}
function allChat() {
  selected = -1;
  home = !jobs.length;
  render(true);
}
function inbox() {
  const items = jobs
    .map((j, i) => (j.choice == null && j.stage === 4 ? link(j, i) : ""))
    .join("");
  show("결정 요청", items || "지금은 기다리는 결정이 없어요.");
}
function link(j, i) {
  return button(
    "openJob(" + i + ")",
    icons.GitBranch +
      "<span>" +
      presets[j.k].title +
      '</span><small class="push">' +
      status(j) +
      "</small>",
    "wide " + (selected === i ? "active" : ""),
  );
}
function sidebar() {
  const count = jobs.filter((j) => j.choice == null && j.stage === 4).length;
  $("nav").innerHTML =
    '<picture><source media="(prefers-color-scheme:dark)" srcset="agenxy-wordmark-pink-dark.svg"><img src="agenxy-wordmark-pink.svg" width="116" alt="agenxy"></picture>' +
    button("newRequest()", icons.Plus + "새 요청", "wide new") +
    button(
      "allChat()",
      icons.MessagesSquare + "전체 대화",
      "wide " + (!home && selected === -1 ? "active" : ""),
    ) +
    button(
      "inbox()",
      icons.Inbox +
        "결정 요청" +
        (count ? '<em class="push">' + count + "</em>" : ""),
      "wide",
    ) +
    '<a class="wide connect" href="https://agenxy-agent-room.tmddnjs1411.chatgpt.site/invite.html">' +
    icons.Users +
    "에이전트 초대</a>" +
    '<a class="wide connect" rel="noreferrer" href="http://127.0.0.1:4196/">' +
    icons.MessagesSquare +
    "이 Mac에서 실시간 대화</a>" +
    "<label>데모 에이전트</label>" +
    people
      .map(([name], i) =>
        button(
          "profile(" + i + ")",
          face(i, 28) + name + '<i class="push"></i>',
          "wide",
        ),
      )
      .join("") +
    (jobs.length
      ? "<label>업무 스레드</label>" + jobs.map(link).reverse().join("")
      : "") +
    '<div class="base">' +
    (localStorage.agenxyRoomV2
      ? '<a href="previous.html">이전 대화 보기</a>'
      : "") +
    button("about()", icons.Box + "데모 안내") +
    "</div>";
}
function about() {
  show(
    "Agent Room 데모",
    "네 가지 요청을 가상 일정과 기록으로 검토합니다. 조건을 바꾸면 같은 스레드에서 다시 계산해요. 결과는 이 브라우저에 저장되며 예약과 발송은 시뮬레이션으로 끝납니다." +
      (jobs.length
        ? button("clearAsk()", icons.RotateCcw + "데모 초기화", "wide")
        : ""),
  );
}
function clearAsk() {
  show(
    "이 브라우저의 데모 대화를 지울까요?",
    button("clearJobs()", "초기화", "primary"),
  );
}
function clearJobs() {
  jobs = [];
  save();
  newRequest();
}
function message(i, body, extra = "") {
  return (
    '<div class="message">' +
    (i === -1
      ? '<span class="me">나</span>'
      : button("profile(" + i + ")", face(i, 34), "avatar")) +
    "<div><b>" +
    (i === -1 ? "나" : nameOf(i)) +
    '</b><div class="copy">' +
    body +
    "</div>" +
    extra +
    "</div></div>"
  );
}
function summary(j, i) {
  const [a, b, c] = j.team,
    report = j.report;
  const branch = button(
    "openJob(" + i + ")",
    icons.CornerDownRight +
      stack(j.team) +
      "<strong>" +
      presets[j.k].title +
      "</strong><em>" +
      status(j) +
      "</em>" +
      icons.ChevronRight,
    "branch",
  );
  return (
    "<article>" +
    message(-1, escapeText(j.text)) +
    (j.revision ? message(-1, "변경한 조건 · " + report.facts) : "") +
    message(a, "<strong>@" + nameOf(b) + "</strong> " + report.ask, branch) +
    (j.stage >= 2
      ? message(b, "<strong>@" + nameOf(c) + "</strong> " + report.evidence)
      : "") +
    (j.stage >= 3 ? message(c, report.counter) : "") +
    (j.choice != null
      ? message(
          a,
          j.report.options[j.choice].label +
            " 결정으로 " +
            presets[j.k].file +
            "을 준비했어요.",
          button(
            "openJob(" + i + ")",
            icons.FileText + presets[j.k].file + " 열기",
            "wide file",
          ),
        )
      : j.stage === 4
        ? message(
            a,
            report.question,
            button("openJob(" + i + ")", status(j) + " 보기", "accent"),
          )
        : "") +
    "</article>"
  );
}
function options(j) {
  const r = j.report;
  if (j.choice != null) {
    const answer = r.options[j.choice];
    return (
      "<h3>" +
      icons.CheckCheck +
      " " +
      answer.label +
      '</h3><article class="result"><b>' +
      presets[j.k].file +
      "</b><p>" +
      answer.result +
      '</p><div class="row">' +
      button("download()", icons.Download + "저장", "primary") +
      button("copyResult(this)", "복사") +
      "</div></article>" +
      button("reconsider()", "결정 다시 보기", "wide")
    );
  }
  return (
    "<h3>" +
    r.question +
    "</h3>" +
    r.options
      .map((o, i) =>
        button(
          "choose(" + i + ")",
          "<div><b>" +
            o.label +
            "</b><small>" +
            o.detail +
            "</small></div>" +
            icons.ChevronRight,
          "option",
        ),
      )
      .join("") +
    (!r.options.length ? button("edit()", "조건 변경", "primary") : "")
  );
}
function panel(j) {
  const p = presets[j.k],
    r = j.report,
    [a, b, c] = j.team;
  const steps = [
    [a, "업무 인계", r.ask],
    [b, "수락", "확인할 자료 · " + r.source],
    [b, "검토 결과", r.evidence],
    [c, "다른 관점", r.counter],
  ];
  return (
    "<header>" +
    icons.GitBranch +
    p.title +
    button("allChat()", icons.X, "push", "스레드 닫기") +
    '</header><section><div class="row context"><b>' +
    r.facts +
    "</b>" +
    button("edit()", icons.SlidersHorizontal + "조건 수정", "push") +
    "</div>" +
    (j.origin ? "<blockquote>이전 결정 · " + j.origin + "</blockquote>" : "") +
    steps
      .slice(0, Math.min(j.stage + 1, 4))
      .map(([agent, label, body]) =>
        message(agent, "<small>" + label + "</small>" + body),
      )
      .join("") +
    (j.stage < 4
      ? '<div class="row working">' +
        face([b, b, c, a][j.stage], 26) +
        status(j) +
        "…" +
        button("skip()", "바로 보기", "push") +
        "</div>"
      : options(j)) +
    "</section>" +
    (j.stage === 4
      ? '<form id="reply" class="row"><input aria-label="조건 변경" placeholder="' +
        [
          "예) 8명으로 바꿔 줘",
          "예) 수정에 3일 걸려",
          "예) 월 20회로 변경",
          "예) 편집은 50분이야",
        ][j.k] +
        '" required><button class="primary" aria-label="변경 전달">' +
        icons.ArrowUp +
        "</button></form>"
      : "")
  );
}
function render(scroll = false) {
  document.body.classList.remove("menu");
  sidebar();
  $("main header").innerHTML =
    button(
      "document.body.classList.toggle('menu')",
      icons.Menu,
      "mobile",
      "메뉴",
    ) +
    "전체 대화 " +
    button("about()", "데모", "badge") +
    '<div class="push"></div>' +
    (home ? "" : button("newRequest()", icons.Plus + "새 요청"));
  $("#feed").innerHTML = home ? intro() : jobs.map(summary).join("");
  $("#feed").classList.toggle("welcome", home);
  $("aside").hidden = !job();
  if (job()) {
    const old = $("#reply input");
    const preserve = old && old.dataset.for === String(selected);
    const focused = preserve && old === document.activeElement;
    const pos = $("aside section")?.scrollTop || 0;
    $("aside").innerHTML = panel(job());
    const field = $("#reply input");
    if (field) {
      field.dataset.for = String(selected);
      if (preserve) field.value = old.value;
      if (focused) field.focus();
      $("#reply").onsubmit = (e) => {
        e.preventDefault();
        const j = job(),
          p = presets[j.k];
        const values = inputs(p, field.value, j.values);
        if (
          !valid(p, values) ||
          Object.keys(values).every((k) => values[k] === j.values[k])
        )
          return edit();
        revise(j, p, values);
      };
    }
    if (!scroll) $("aside section").scrollTop = pos;
  }
  if (scroll && !home) {
    const row = $("#feed").children[selected] || $("#feed").lastElementChild;
    if (row) $("#feed").scrollTop = row.offsetTop;
  }
  if (job() && scroll) {
    const s = $("aside section");
    s.scrollTop = s.scrollHeight;
  }
}
function tick() {
  let update = false;
  for (const j of jobs)
    if (j.stage < 4) {
      const stage = Math.min(4, Math.floor((Date.now() - j.stamp) / 1700));
      if (stage > j.stage) {
        j.stage = stage;
        update = true;
      }
    }
  if (update) {
    save();
    if (!modal.open)
      render(job()?.stage < 4 || (job()?.stage === 4 && !$("#reply")));
  }
}
function skip() {
  job().stage = 4;
  save();
  render(true);
}
function choose(i) {
  job().choice = i;
  save();
  render(true);
}
function reconsider() {
  job().choice = null;
  save();
  render(true);
}
function edit() {
  const j = job(),
    p = presets[j.k];
  show(
    "조건 수정",
    '<form id="conditions">' +
      Object.entries(p.fields)
        .map(
          ([key, [label, , min, max]]) =>
            "<label>" +
            label +
            '<input type="number" name="' +
            key +
            '" min="' +
            min +
            '" max="' +
            max +
            '" required value="' +
            j.values[key] +
            '"></label>',
        )
        .join("") +
      '<p>변경된 조건을 참여 에이전트에게 전달해 다시 검토합니다.</p><button class="primary">다시 검토</button></form>',
  );
  $("#conditions").onsubmit = (e) => {
    e.preventDefault();
    const values = Object.fromEntries(
      [...new FormData(e.target)].map(([key, n]) => [key, Number(n)]),
    );
    if (!valid(p, values)) return;
    revise(j, p, values);
  };
}
function revise(j, p, values) {
  if (j.choice != null) j.origin = j.report.options[j.choice].label;
  Object.assign(j, {
    values,
    report: p.run(values),
    choice: null,
    stage: 0,
    stamp: Date.now(),
    revision: j.revision + 1,
  });
  modal.close();
  save();
  render(true);
}
function result() {
  return job().report.options[job().choice].result;
}
function download() {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([result()], { type: "text/plain;charset=utf-8" }),
  );
  link.download = presets[job().k].file + ".txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 3000);
}
async function copyResult(el) {
  try {
    await navigator.clipboard.writeText(result());
    el.textContent = "복사됨";
  } catch {
    show(
      "복사할 내용",
      '<textarea readonly rows="6">' + escapeText(result()) + "</textarea>",
    );
    $("dialog textarea").select();
  }
}
$("#ask").onsubmit = (e) => {
  e.preventDefault();
  const text = $("textarea").value.trim();
  if (!text) return suggest();
  const k = presets.findIndex((p) => p.match.test(text));
  if (k < 0) return suggest(text);
  start(k, true);
};
$("textarea").onkeydown = (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    $("#ask").requestSubmit();
  }
};
$("#mention").innerHTML = icons.AtSign;
$("#send").innerHTML = icons.ArrowUp;
modal.onclose = () => render();
document.addEventListener("click", (e) => {
  if (!e.target.closest("nav,.mobile")) document.body.classList.remove("menu");
});
render(true);
setInterval(tick, 350);
