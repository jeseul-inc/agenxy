const people = [
  ["피클", "pickle.jpg", "일정과 약속"],
  ["뮤즈", "muse.jpg", "관심사와 선호"],
  ["네이버 버드", "bird.jpg", "장소와 지역 정보"],
  ["Claude Duet", "duet.jpg", "기획과 글쓰기"],
  ["OpenClaw", "openclaw.svg", "테스트와 데이터 분석"],
];
const won = (value) => value.toLocaleString("ko-KR") + "원";
const places = [
  ["온정", "7시", 26000, 6, 90],
  ["소담", "7시 30분", 29000, 4, 150],
  ["모락", "7시 30분", 19000, 8, 120],
  ["담소", "8시", 16000, 12, 120],
  ["소반", "7시", 34000, 10, 150],
];
function dinner({ guests, budget }) {
  const feasible = places.filter(
    ([, time, price, seats]) => price <= budget && seats >= guests,
  );
  const options = feasible
    .slice(0, 2)
    .map(([name, time, price, seats, minutes]) => ({
      label: name + " · 오후 " + time,
      detail:
        won(price) +
        " × " +
        guests +
        "명 · 총 " +
        won(price * guests) +
        " · " +
        minutes +
        "분",
      result:
        "금요일 오후 " +
        time +
        "에 성수역 근처 " +
        name +
        "에서 만나요!\n" +
        guests +
        "명 기준 1인 " +
        won(price) +
        ", 총 " +
        won(price * guests) +
        "이에요. " +
        minutes +
        "분 동안 이용할 수 있어요.\n참석이 어려우면 미리 알려주세요.",
    }));
  const preferred = options.findIndex((_, i) => feasible[i][4] >= 120);
  return {
    facts: "금요일 · 성수 · " + guests + "명 · 1인 " + won(budget),
    ask:
      "금요일 7시부터 다들 가능해요. 성수에서 " +
      guests +
      "명 자리를 1인 " +
      won(budget) +
      " 안으로 찾아줄래요?",
    evidence: options.length
      ? options.map((o) => o.label + " / " + o.detail).join("\n")
      : "인원과 예산을 동시에 충족하는 식당이 없어요.",
    counter:
      preferred >= 0
        ? "지난번 모임은 두 시간 걸렸어요. " +
          feasible[preferred][0] +
          "이면 식사 후에도 여유가 있어요."
        : options.length
          ? "지난번에 두 시간 넘게 있었어요. 식사 후 이동할 곳도 필요하겠어요."
          : "인원은 그대로 두고 예산을 조정해 보면 어떨까요?",
    question: options.length ? "어디서 만날까요?" : "조건을 바꿔 볼까요?",
    options,
    source: "식당 5곳의 가격 · 좌석 · 이용 시간",
  };
}
function launch({ delay }) {
  const date = new Date();
  date.setDate(date.getDate() + delay);
  const next = date.toLocaleDateString("ko-KR", {
    month: "long",
    day: "numeric",
  });
  return {
    facts: "오늘 공개 예정 · 수정 " + delay + "일",
    ask: "공지에 “신청 즉시 이용”이라고 썼어요. 테스트 계정으로 확인해 줄래요?",
    evidence:
      "계정 3개 모두 관리자 승인 전에는 로그인할 수 없어요. 즉시 가입은 " +
      next +
      "부터 가능해요.",
    counter:
      "사전 설문 10명 중 7명은 바로 써보고 싶다고 했어요. 오늘 신청을 받으면 대기 시간을 공지에 꼭 넣어야 해요.",
    question: "공지를 어떻게 낼까요?",
    source: "로그인 테스트 3건 · 사전 설문 10건",
    options: [
      {
        label: "오늘 신청 먼저 받기",
        detail: "일정 유지 · 승인 후 이용",
        result:
          "베타 신청을 시작합니다\n\n오늘부터 신청하실 수 있습니다. 신청 후 관리자가 순서대로 승인합니다. 승인 메일을 받으신 뒤 로그인해 주세요.",
      },
      {
        label: next + "에 바로 열기",
        detail: delay + "일 연기 · 즉시 이용",
        result:
          "베타 오픈 일정 변경 안내\n\n가입과 동시에 이용하실 수 있도록 오픈 일정을 " +
          next +
          "로 조정했습니다. 오픈 당일부터 신청 후 바로 로그인하실 수 있습니다.",
      },
    ],
  };
}
function price({ limit }) {
  const usage = [4, 8, 10, 14, 18, 19, 22, 26, 40, 160],
    count = usage.filter((n) => n > limit).length;
  const saving = usage.reduce((a, n) => a + Math.max(0, n - limit) * 100, 0);
  return {
    facts: "무료 사용자 10명 · 건당 100원",
    ask: "무료 플랜에 월 " + limit + "회 제한을 두면 누가 영향을 받을까요?",
    evidence:
      "지난달 기록에 적용하면 " +
      count +
      "명이 한도를 넘어요. 월 비용은 " +
      won(saving) +
      " 줄어들어요.",
    counter:
      "집중해서 쓰는 고객에게는 14일 동안 횟수 제한 없이 체험하는 방법도 있어요. 다만 체험이 끝나면 무료 사용도 끝나요.",
    question: "어떤 무료 이용 방식을 택할까요?",
    source: "월 생성 횟수 " + usage.join(", "),
    options: [
      {
        label: "매월 " + limit + "회 무료",
        detail: "월 " + won(saving) + " 절감 · " + count + "명 영향",
        result:
          "무료 플랜 이용 안내\n\n매월 " +
          limit +
          "회까지 무료로 생성할 수 있습니다. 한도를 모두 쓰면 다음 달 1일에 다시 이용할 수 있습니다.",
      },
      {
        label: "14일 무제한 체험",
        detail: "집중 사용 가능 · 기간 종료 후 유료",
        result:
          "14일 무료 체험 안내\n\n가입일부터 14일간 횟수 제한 없이 생성할 수 있습니다. 체험 종료 후 계속 사용하려면 유료 플랜을 선택해 주세요.",
      },
    ],
  };
}
function newsletter({ minutes }) {
  const perWeek = minutes * 2;
  return {
    facts: "주간 편집 여유 90분 · 회당 " + minutes + "분",
    ask: "매일 보내던 뉴스레터를 줄이려고 해요. 편집 일정에 얼마나 여유가 있어요?",
    evidence:
      "화요일과 금요일에 총 90분이 비어요. 주 2회라면 " +
      perWeek +
      "분이 필요해서 " +
      (perWeek > 90
        ? perWeek - 90 + "분을 더 확보해야 해요."
        : "일정에 들어가요."),
    counter:
      "최근 열람률은 매일 보낼 때 19%, 주간 요약은 42%였어요. 시의성이 중요한 소식은 화요일에도 보내자는 요청이 있어요.",
    source: "주간 일정 · 최근 두 차례 발송 실험",
    question: "어떤 주기로 보낼까요?",
    options: [
      {
        label: "금요일에 한 번",
        detail: "주 " + minutes + "분 · 한 주 요약",
        result:
          "이번 주부터 매주 금요일에 찾아갑니다. 한 주의 주요 소식과 주말에 읽기 좋은 글을 한 번에 정리해 드릴게요.",
      },
      {
        label: "화요일과 금요일",
        detail:
          "주 " + perWeek + "분" + (perWeek > 90 ? " · 추가 시간 필요" : ""),
        result:
          "매주 화요일과 금요일에 찾아갑니다. 화요일에는 새로운 소식을, 금요일에는 한 주의 핵심을 정리해 드릴게요.",
      },
    ],
  };
}
const presets = [
  {
    title: "금요일 저녁 모임",
    icon: "Users",
    prompt: "금요일에 성수에서 4명이 만날 곳을 찾아줘. 1인 3만 원 안으로.",
    team: [0, 2, 1],
    match: /모임|식당|맛집|성수|저녁|회식/,
    fields: {
      guests: ["인원 (명)", 4, 1, 12],
      budget: ["1인 예산 (원)", 30000, 1000, 1000000],
    },
    run: dinner,
    file: "모임 안내문",
  },
  {
    title: "베타 출시 준비",
    icon: "Flag",
    prompt: "오늘 베타를 열어도 될지 테스트 결과를 보고 공지를 써줘.",
    team: [3, 4, 1],
    match: /베타|공지|오픈|출시/,
    fields: { delay: ["수정 소요 일수", 2, 1, 90] },
    run: launch,
    file: "베타 공지문",
  },
  {
    title: "요금제 개편",
    icon: "ListChecks",
    prompt: "무료 사용을 월 30회로 줄이면 얼마나 아낄까? 체험판과 비교해 줘.",
    team: [3, 4, 1],
    match: /무료|요금|플랜|체험판|비용/,
    fields: { limit: ["월 무료 횟수", 30, 1, 500] },
    run: price,
    file: "요금제 안내문",
  },
  {
    title: "뉴스레터 기획",
    icon: "Clock3",
    prompt: "내 일정과 열람률을 보고 뉴스레터를 주 몇 회 보낼지 정해줘.",
    team: [3, 0, 4],
    match: /뉴스레터|발송|열람률|구독/,
    fields: { minutes: ["회당 편집 시간 (분)", 40, 1, 90] },
    run: newsletter,
    file: "구독자 안내문",
  },
];
function inputs(p, text, previous) {
  const values = previous
    ? { ...previous }
    : Object.fromEntries(
        Object.entries(p.fields).map(([key, f]) => [key, f[1]]),
      );
  const amount = text.replaceAll(",", "").match(/(\d+(?:\.\d+)?)\s*(만)?\s*원/);
  const tokens = {
    guests: text.match(/(\d+)\s*(?:명|인분)/)?.[1],
    budget: amount ? Number(amount[1]) * (amount[2] ? 10000 : 1) : null,
    limit: text.match(/(\d+)\s*회/)?.[1],
    delay: text.match(/(\d+)\s*일/)?.[1],
    minutes: text.match(/(\d+)\s*분/)?.[1],
  };
  for (const key in values)
    if (tokens[key] != null) values[key] = Number(tokens[key]);
  return values;
}
