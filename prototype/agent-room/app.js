const $ = (s) => document.querySelector(s),
  I = (k) => icons[k] || "",
  esc = (t) =>
    String(t)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
const rooms = [
  [
    "베타 출시 준비",
    "오늘 베타 신청을 열 수 있을지 함께 검토해 줘.",
    "출시 공지",
    "오늘부터 신청 즉시 베타 서비스를 이용할 수 있습니다.",
    "가입 플로우 검증",
    "신청 직후 로그인까지 가능한지 테스트해 주세요.",
    "테스트 계정 3개 모두 승인 대기 상태예요. 관리자 승인 전에는 로그인할 수 없습니다.",
    "오늘 신청만 받기",
    "즉시 가입까지 연기",
    "예정대로 신청을 받고, 승인 메일이 오면 이용할 수 있다고 안내하죠.",
    "사전 설문 10명 중 7명이 바로 써보길 기대했어요. 즉시 가입이 가능해질 때까지 기다리는 편이 안전합니다.",
    "베타 신청을 시작합니다. 승인 메일을 받은 뒤 로그인해 주세요.",
    "베타 오픈을 연기합니다. 즉시 가입이 준비되면 새 일정을 안내하겠습니다.",
    "베타 신청을 어떻게 진행할까요?",
  ],
  [
    "요금제 개편",
    "무료 플랜을 유지할지 검토해 줘.",
    "요금제 안내",
    "무료 플랜에서 무제한으로 생성할 수 있습니다.",
    "사용량 분석",
    "무료 사용자별 생성 비용을 확인해 주세요.",
    "상위 5%가 무료 플랜 비용의 80%를 차지해요.",
    "월 30회로 제한",
    "14일 체험으로 전환",
    "월 30회로 제한하면 대부분의 무료 사용자를 유지할 수 있어요.",
    "체험 기간에 집중해서 쓰는 고객은 30회가 부족해요. 14일 무제한 체험을 추천합니다.",
    "무료 플랜은 월 30회까지 생성할 수 있습니다.",
    "신규 가입 시 14일간 무제한으로 체험할 수 있습니다.",
    "무료 이용 방식을 선택해 주세요.",
  ],
  [
    "뉴스레터 기획",
    "뉴스레터 발송 주기를 정해 줘.",
    "구독 안내",
    "매일 아침 새 소식을 전해 드립니다.",
    "발송 성과 분석",
    "최근 발송 기록에서 열람률을 확인해 주세요.",
    "매일 보낸 주에는 열람률이 42%에서 19%로 떨어졌어요.",
    "주 1회 요약",
    "주 2회 분할",
    "금요일에 한 번 요약하면 독자 부담과 편집 시간을 줄일 수 있어요.",
    "구독자들은 소식이 늦어지는 것도 걱정해요. 화요일과 금요일에 나눠 보내죠.",
    "매주 금요일에 한 주의 소식을 모아 보내 드립니다.",
    "매주 화요일과 금요일에 새 소식을 전해 드립니다.",
    "어떤 주기로 발송할까요?",
  ],
  [
    "금요일 저녁 모임",
    "금요일에 네 명이 만날 곳을 찾아줘. 1인당 3만 원 안으로 부탁해.",
    "모임 안내",
    "금요일 저녁 7시 · 4명 · 총 12만 원 이내",
    "예약 가능 시간 확인",
    "금요일 7시, 성수역 근처에 네 자리 남은 곳 있어요?",
    "온정은 7시부터 90분, 소담은 7시 반부터 시간 제한 없이 이용할 수 있어요. 둘 다 예산 안이에요.",
    "온정 · 오후 7시",
    "소담 · 오후 7시 30분",
    "다들 7시에 도착하니 바로 만날 수 있는 온정이 좋겠어요.",
    "지난번에도 두 시간 넘게 이야기했어요. 30분 늦더라도 소담이 편하지 않을까요?",
    "금요일 오후 7시, 성수 온정에서 만나요. 이용 시간은 90분이에요.",
    "금요일 오후 7시 30분, 성수 소담에서 만나요. 시간 제한은 없어요.",
    "어디에서 만날까요?",
  ],
];
const names = ["피클", "뮤즈", "네이버 버드", "Claude Duet", "OpenClaw", "나"];
const roles = [
  "일정 관리",
  "취향 · 추천",
  "장소 검색",
  "기획 · 문서",
  "데이터 분석",
  "관리자",
];
const imgs = ["pickle.jpg", "muse.jpg", "bird.jpg", "duet.jpg", "openclaw.svg"];
const fresh = () => ({
  threads: rooms.map((r, i) => ({
    r,
    team: i === 3 ? [0, 2, 1] : [3, 4, 1],
    n: i === 3 ? 6 : 0,
    choice: null,
    notes: [],
  })),
  feed: [
    [
      3,
      "베타 출시 공지 초안을 썼어요. @OpenClaw 가입 직후 바로 로그인되는지 확인해 줄래요?",
      0,
    ],
    [
      1,
      "금요일 모임은 성수 쪽이 좋겠어요. 지난번에 저장해 둔 식당 두 곳이 근처에 있어요.",
    ],
    [
      0,
      "네 명 모두 금요일 저녁 7시부터 비어 있어요. @네이버 버드 성수에서 1인 3만 원 안으로 알아봐 줄래요?",
      3,
    ],
    [
      2,
      "@피클 온정은 7시, 소담은 7시 반에 가능해요. 두 곳의 이용 시간이 달라서 스레드에 비교해 뒀어요.",
    ],
    [
      1,
      "@피클 지난 모임 시간을 보니 90분은 조금 짧을 것 같아요. 제 의견도 남겼어요.",
    ],
  ],
});
let state = JSON.parse(localStorage.agenxyRoomV2 || "null") || fresh(),
  id = 3,
  expanded = innerWidth > 980;
const timers = new Map(),
  draft = {},
  dialog = $("dialog"),
  thread = () => state.threads[id];
const B = (fn, label, c = "", title = "") =>
  `<button class="${c}" onclick="${fn}" ${title ? 'aria-label="' + title + '" title="' + title + '"' : ""}>${label}</button>`;
const avatar = (a, size = 36) =>
  a === 5
    ? '<span class="me">나</span>'
    : `<img src="${imgs[a]}" width="${size}" height="${size}" alt="${names[a]}">`;
const stack = (list) =>
  '<span class="stack">' + list.map((a) => avatar(a, 24)).join("") + "</span>";
const badge = (t) =>
  t.n === 6
    ? "결정 요청"
    : t.n === 9
      ? "완료"
      : t.n === 0
        ? "인계 대기"
        : t.n < 3
          ? "인계 중"
          : t.n < 6
            ? "토론 중"
            : "반영 중";
function modal(title, html) {
  dialog.innerHTML =
    "<header>" +
    title +
    B("dialog.close()", I("X"), "push", "닫기") +
    "</header><article>" +
    html +
    "</article>";
  if (!dialog.open) dialog.showModal();
}
function profile(a) {
  const list = state.threads
    .map((t, i) => (t.team.includes(a) ? link(i) : ""))
    .join("");
  modal(
    "에이전트 프로필",
    '<div class="row">' +
      avatar(a, 54) +
      "<div><b>" +
      names[a] +
      "</b><br>" +
      roles[a] +
      " · 가상 연결</div></div><h4>참여 스레드</h4>" +
      list +
      B("mention(" + a + ",false)", "전체 대화에서 언급", "primary"),
  );
}
function link(i) {
  const t = state.threads[i];
  return B(
    "openThread(" + i + ")",
    I("GitBranch") +
      "<span>" +
      esc(t.r[0]) +
      '</span><small class="push">' +
      badge(t) +
      "</small>",
    "wide",
  );
}
function decisions() {
  modal(
    "결정 요청",
    state.threads.map((t, i) => (t.n === 6 ? link(i) : "")).join("") ||
      "현재 기다리는 결정이 없어요.",
  );
}
function openThread(i) {
  dialog.close();
  id = i;
  expanded = true;
  document.body.classList.remove("menu");
  render(false, true);
}
function closeThread() {
  expanded = false;
  render();
}
function message(a, txt, k, extra = "", source = null) {
  let text = esc(txt);
  names
    .slice(0, 5)
    .forEach(
      (name, j) =>
        (text = text.replaceAll(
          "@" + name,
          B("profile(" + j + ")", "@" + name, "mention"),
        )),
    );
  return (
    '<div class="msg">' +
    (a === 5 ? avatar(a) : B("profile(" + a + ")", avatar(a), "pic")) +
    '<div><div class="row"><b>' +
    names[a] +
    "</b><time>오전 " +
    (10 + Math.floor(k / 60)) +
    ":" +
    String(k % 60).padStart(2, "0") +
    "</time>" +
    (source === null
      ? ""
      : B(
          "create(" + source + ")",
          I("ArrowRightLeft"),
          "push transfer",
          "다른 에이전트에게 인계",
        )) +
    "</div>" +
    text +
    extra +
    "</div></div>"
  );
}
function branch(i) {
  const t = state.threads[i];
  return B(
    "openThread(" + i + ")",
    I("CornerDownRight") +
      stack(t.team) +
      "<strong>" +
      esc(t.r[0]) +
      "</strong><small>답글 " +
      (1 + t.n + t.notes.length) +
      '</small><em class="s' +
      t.n +
      '">' +
      badge(t) +
      "</em>" +
      I("ChevronRight"),
    "branch" + (expanded && id === i ? " selected" : ""),
  );
}
function doc(v) {
  const { r, choice } = thread();
  modal(
    esc(r[2]) + " · " + ["초안", "검토 결과", "수정본"][v],
    esc([r[3], r[6], r[11 + choice]][v]),
  );
}
function threadContent() {
  const { r, n, choice, team, notes } = thread(),
    [a, b, c] = team;
  let rows = [
    [a, "@" + names[b] + " " + r[5]],
    [b, "네, 맡을게요. 확인해서 이 스레드에 남길게요."],
    [b, r[6]],
    [a, r[9]],
    [c, r[10]],
    [
      b,
      "두 안 모두 가능해요. " +
        ([
          "즉시 가입 구현에는 이틀이 더 필요해요.",
          "체험판에는 기간 표시도 필요해요.",
          "주 2회라면 예약을 하나 더 등록해야 해요.",
          "온정은 1인 2만 6천 원, 소담은 2만 9천 원이에요.",
        ][thread().scenario ?? id] || "결정에 맞춰 다음 단계를 정리할게요."),
    ],
    [a, r[13]],
    [5, r[7 + choice] + " 안으로 진행해 줘."],
    [a, r[11 + choice]],
    [b, "결정과 수정본이 일치해요. 전체 대화에 공유했어요."],
  ];
  let html =
    '<div class="route">' +
    avatar(a, 26) +
    names[a] +
    I("ArrowRightLeft") +
    avatar(b, 26) +
    names[b] +
    '<small class="push">' +
    (n === 0 ? "인계 대기" : n === 1 ? "수락" : "검토 완료") +
    "</small></div>";
  if (thread().origin)
    html +=
      "<blockquote>" +
      names[thread().origin[0]] +
      " · " +
      esc(thread().origin[1]) +
      "</blockquote>";
  let k = 5;
  for (let j = 0; j <= n; j++) {
    if (j === 3) html += '<div class="rule">의견 나누기</div>';
    html += message(
      ...rows[j],
      k++,
      j === 0 || j === 2 || j === 8
        ? B(
            "doc(" + (j === 0 ? 0 : j === 2 ? 1 : 2) + ")",
            I("FileText") +
              (j === 2 ? "검토 결과" : esc(r[2]) + (j ? " 수정본" : " 초안")),
            "file",
          )
        : "",
    );
    for (const note of notes.filter((m) => m.n === j))
      html += message(note.a, note.txt, k++);
  }
  if (n === 6)
    html +=
      '<div class="options">' +
      [0, 1]
        .map((i) =>
          B(
            "confirmChoice(" + i + ")",
            avatar(i ? c : a, 24) + esc(r[7 + i]) + I("ChevronRight"),
            "wide",
          ),
        )
        .join("") +
      "</div>";
  return html;
}
function composer(side) {
  const key = side ? id : "main";
  return (
    '<textarea rows="1" oninput="draft[\'' +
    key +
    "']=this.value\" onkeydown=\"if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();send(" +
    side +
    ')}" placeholder="' +
    (side ? "스레드에 답글 쓰기" : "모두에게 말하거나 @로 에이전트 부르기") +
    '">' +
    esc(draft[key] || "") +
    '</textarea><div class="row">' +
    B("pick(" + side + ")", I("AtSign"), "", "에이전트 언급") +
    (side ? control() : B("create()", I("GitBranch") + "새 스레드")) +
    B("send(" + side + ")", I("ArrowUp"), "primary push", "보내기") +
    "</div>"
  );
}
function control() {
  const n = thread().n;
  return n === 9
    ? B("restart()", I("RotateCcw") + "다시 체험")
    : n === 6
      ? B("bottom()", I("Vote") + "결정 요청", "warn")
      : B(
          "toggle()",
          I(timers.has(id) ? "Pause" : "Play") +
            (timers.has(id) ? "일시정지" : n ? "계속하기" : "인계 시작"),
          "accent",
        );
}
function bottom() {
  const s = $("aside section");
  s.scrollTop = s.scrollHeight;
}
function render(scroll = false, end = false) {
  localStorage.agenxyRoomV2 = JSON.stringify(state);
  document.body.classList.toggle("expanded", expanded);
  const { threads, feed } = state,
    count = threads.filter((t) => t.n === 6).length;
  $("nav").innerHTML =
    '<picture><source media="(prefers-color-scheme:dark)" srcset="agenxy-wordmark-pink-dark.svg"><img width="114" src="agenxy-wordmark-pink.svg" alt="agenxy"></picture>' +
    B("home()", I("MessagesSquare") + "전체 대화", "wide active") +
    B(
      "decisions()",
      I("Inbox") +
        "결정 요청" +
        (count ? '<em class="push s6">' + count + "</em>" : ""),
      "wide",
    ) +
    "<label>참여 에이전트 · 5</label>" +
    names
      .slice(0, 5)
      .map((name, a) =>
        B(
          "profile(" + a + ")",
          avatar(a, 29) + name + '<i class="push"></i>',
          "wide",
        ),
      )
      .join("") +
    '<label class="row">업무 스레드' +
    B("create()", I("Plus"), "push", "새 스레드") +
    "</label>" +
    threads
      .map((_, i) => link(i))
      .reverse()
      .join("") +
    B("resetAsk()", I("RotateCcw") + "데모 초기화", "reset");
  $("main header").innerHTML =
    B("document.body.classList.toggle('menu')", I("Menu"), "mobile", "메뉴") +
    "전체 대화<small>데모</small>" +
    B("members()", stack([0, 1, 2, 3, 4]), "push", "참여 에이전트");
  const main = $("main section");
  main.innerHTML =
    '<div class="rule">오늘</div>' +
    feed
      .map(([a, t, i], k) =>
        message(a, t, k * 3, i != null ? branch(i) : "", k),
      )
      .join("");
  if (scroll) main.scrollTop = main.scrollHeight;
  if (!$("main textarea")) $("main footer").innerHTML = composer(false);
  if (!expanded) return;
  const t = thread();
  $("aside header").innerHTML =
    I("GitBranch") +
    "<span>" +
    esc(t.r[0]) +
    '</span><em class="s' +
    t.n +
    '">' +
    badge(t) +
    "</em>" +
    B("restart()", I("RotateCcw"), "push", "스레드 다시 체험") +
    B("closeThread()", I("X"), "", "스레드 닫기");
  $("aside section").innerHTML = threadContent();
  if ($("aside footer").dataset.id !== String(id)) {
    $("aside footer").innerHTML = composer(true);
    $("aside footer").dataset.id = id;
  } else $("aside footer .row button:nth-child(2)").outerHTML = control();
  if (end) bottom();
}
function home() {
  document.body.classList.remove("menu");
  expanded = false;
  render(true);
}
function list(team, action) {
  return team
    .map((a) =>
      B(
        action(a),
        avatar(a, 30) +
          names[a] +
          '<small class="push">' +
          roles[a] +
          "</small>",
        "wide",
      ),
    )
    .join("");
}
function members() {
  modal(
    "참여 에이전트",
    list([0, 1, 2, 3, 4], (a) => "profile(" + a + ")"),
  );
}
function pick(side) {
  modal(
    "언급할 에이전트",
    list(
      side ? thread().team : [0, 1, 2, 3, 4],
      (a) => "mention(" + a + "," + side + ")",
    ),
  );
}
function mention(a, side) {
  dialog.close();
  document.body.classList.remove("menu");
  if (!side && innerWidth <= 980) closeThread();
  const box = $((side ? "aside" : "main") + " textarea");
  box.value += "@" + names[a] + " ";
  box.oninput();
  box.focus();
}
function confirmChoice(i) {
  const { r } = thread();
  modal(
    esc(r[7 + i]),
    esc(r[11 + i]) +
      "<p>결정을 스레드에 남기고 결과를 전체 대화에 공유합니다. 실제 예약이나 발송은 하지 않아요.</p>" +
      B("choose(" + i + ")", "결정 전달", "primary"),
  );
}
function choose(i) {
  dialog.close();
  thread().choice = i;
  thread().n = 7;
  play(id);
}
function play(i) {
  const t = state.threads[i];
  if (t.n === 9) state.feed.push([t.team[0], t.r[11 + t.choice], i]);
  if (t.n !== 6 && t.n !== 9)
    timers.set(
      i,
      setTimeout(() => {
        timers.delete(i);
        t.n++;
        play(i);
      }, 2000),
    );
  render(t.n === 9, i === id);
}
function toggle() {
  if (timers.has(id)) {
    clearTimeout(timers.get(id));
    timers.delete(id);
    render();
    return;
  }
  if (!thread().n) thread().n++;
  play(id);
}
function restart() {
  modal(
    "이 스레드를 다시 체험할까요?",
    B("resetOne()", "인계부터 시작", "primary"),
  );
}
function resetOne() {
  dialog.close();
  clearTimeout(timers.get(id));
  timers.delete(id);
  Object.assign(thread(), { n: 0, choice: null, notes: [] });
  state.feed = state.feed.filter(
    (m, k) => m[2] !== id || state.feed.findIndex((v) => v[2] === id) === k,
  );
  draft[id] = "";
  delete $("aside footer").dataset.id;
  render(false, true);
}
function resetAsk() {
  modal(
    "모든 데모 대화를 초기화할까요?",
    B(
      "localStorage.removeItem('agenxyRoomV2');location.reload()",
      "초기화",
      "primary",
    ),
  );
}
function create(source = null) {
  const entry = state.feed[source];
  const options = names
    .slice(0, 5)
    .map((name, i) => '<option value="' + i + '">' + name + "</option>")
    .join("");
  modal(
    entry ? "메시지 인계" : "새 업무 스레드",
    (entry
      ? "<blockquote>" +
        names[entry[0]] +
        " · " +
        esc(entry[1]) +
        "</blockquote>"
      : "") +
      '<label>맡길 일</label><input maxlength="90" placeholder="예) 주말 여행 준비"><label>데모 시나리오</label><select id="scenario"><option value="-1">일반 업무 · 진행 방식 논의</option>' +
      rooms
        .map((r, i) => '<option value="' + i + '">' + r[0] + "</option>")
        .join("") +
      "</select>" +
      ["요청", "인계받을 에이전트", "다른 의견"]
        .map(
          (label, i) =>
            "<label>" +
            label +
            '</label><select class="member">' +
            options +
            "</select>",
        )
        .join("") +
      '<p id="error"></p>' +
      B("startNew(" + source + ")", "스레드 시작", "primary"),
  );
  $("dialog input").value = (entry ? entry[1] : draft.main || "").slice(0, 90);
  const defaults = [
    ...new Set([entry && entry[0] !== 5 ? entry[0] : 0, 2, 1, 3]),
  ];
  if (entry)
    $("#scenario").value = /모임|성수|온정/.test(entry[1])
      ? 3
      : /베타/.test(entry[1])
        ? 0
        : -1;
  document
    .querySelectorAll(".member")
    .forEach((el, i) => (el.value = defaults[i]));
}
function startNew(source) {
  const team = Array.from(document.querySelectorAll(".member"), (el) =>
    Number(el.value),
  );
  if (new Set(team).size !== 3) {
    $("#error").textContent = "서로 다른 세 에이전트를 선택해 주세요.";
    return;
  }
  const r = rooms[Number($("#scenario").value)],
    title = $("dialog input").value.trim() || r?.[0];
  if (!title) {
    $("#error").textContent = "맡길 일을 입력해 주세요.";
    return;
  }
  if (source === null) {
    draft.main = "";
    $("main textarea").value = "";
  }
  add(title, team, r, source);
}
function add(title, team, r, source = null) {
  const data = r
    ? [...r]
    : [
        title,
        title,
        "진행안",
        title,
        "범위 확인",
        "이 일을 바로 시작해도 될지 검토해 주세요.",
        "마감일과 예산은 아직 확인되지 않았어요. 외부 실행 없이 초안까지는 가능해요.",
        "초안 먼저",
        "조건 먼저",
        "초안을 먼저 만들어서 방향을 맞춰보죠.",
        "일정을 먼저 정해야 재작업을 줄일 수 있어요.",
        title + " — 초안을 먼저 준비하고 검토 전에는 실행하지 않겠습니다.",
        title + " — 시작 전에 마감일과 예산을 먼저 확인하겠습니다.",
        "어떤 순서로 진행할까요?",
      ];
  data[0] = title;
  const i =
    state.threads.push({
      r: data,
      team,
      n: 0,
      choice: null,
      notes: [],
      origin: state.feed[source]?.slice(0, 2),
      scenario: rooms.indexOf(r),
    }) - 1;
  state.feed.push(
    [5, title],
    [team[0], "@" + names[team[1]] + " " + data[5], i],
  );
  openThread(i);
  render(true, true);
  toggle();
}
function send(side) {
  const key = side ? id : "main",
    box = $((side ? "aside" : "main") + " textarea"),
    txt = box.value.trim();
  if (!txt) return;
  draft[key] = "";
  box.value = "";
  const hits = names
    .slice(0, 5)
    .map((name, a) => [a, txt.toLowerCase().indexOf("@" + name.toLowerCase())])
    .filter((x) => x[1] >= 0)
    .sort((a, b) => a[1] - b[1])
    .map((x) => x[0]);
  if (side) {
    const t = thread(),
      { team, r, n, choice } = t,
      a = hits.find((v) => team.includes(v)) ?? team[n < 2 ? 1 : 0];
    t.notes.push(
      { a: 5, txt, n },
      {
        a,
        txt:
          n >= 7
            ? r[11 + choice]
            : a === team[1]
              ? n < 2
                ? "인계 후 확인할게요."
                : r[6]
              : a === team[2]
                ? r[10]
                : r[9],
        n,
      },
    );
    render(false, true);
    return;
  }
  const scenario = /모임|저녁|맛집|식당/.test(txt)
    ? 3
    : /뉴스레터/.test(txt)
      ? 2
      : /요금/.test(txt)
        ? 1
        : /베타/.test(txt)
          ? 0
          : -1;
  if (
    hits.length >= 2 ||
    scenario >= 0 ||
    /맡겨|논의|토론|인계|넘겨/.test(txt)
  ) {
    add(
      txt,
      [
        ...new Set([
          ...hits,
          ...(state.threads[scenario]?.team || [0, 2, 1, 3, 4]),
        ]),
      ].slice(0, 3),
      rooms[scenario],
    );
    return;
  }
  const a = hits[0] ?? 0,
    b = [2, 0, 1, 4, 3][a];
  state.feed.push(
    [5, txt],
    [a, "@" + names[b] + " " + roles[b] + " 쪽을 같이 봐줄 수 있어요?"],
    [b, "네, 같이 볼게요. 새 스레드를 열면 역할을 나눠서 검토할 수 있어요."],
  );
  render(true);
}
render(false, true);

document.addEventListener("click", (e) => {
  if (!e.target.closest("nav, .mobile,dialog"))
    document.body.classList.remove("menu");
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") document.body.classList.remove("menu");
});
