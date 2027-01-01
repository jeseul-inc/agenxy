const methodBase = {
  title: '연구 방법 선택',
  context: 'Agenxy R&D 팀은 제품 기획 에이전트에 실험용 Decision Lab을 추가하려 한다.',
  problem: '기획 결과에서 근거 누락과 제약 위반이 발생하는 지점을 분리해 관찰하기 어렵다.',
  objective: '5일 안에 동일 입력으로 재현 가능한 비교 실험을 만든다.',
  constraints: '투입 | <= | 5 | 인일',
  evidence: [
    '리포 검토 · PM 출력에는 근거 참조가 있으나 의사결정 그래프 계약이 없다.',
    '실험 설계 메모 · 합성 입력과 고장 주입으로 참조 검사를 재현할 수 있다.',
  ].join('\n'),
};

export const cases = [
  {
    id: 'methods', ...methodBase, label: '연구 방법 선택', type: '명시적 제약',
    options: [
      ['structured', '구조화 상태 + 규칙 검사', '참조 무결성 검사', 4, 5, 4],
      ['narrative', '자연어 기획 + 수동 검토', '전문가 검토', 2, 2, 5],
      ['jev', 'Jev 연동 실험', '특화 모델 연동', 7, 3, 2],
    ],
    pick: 'structured',
  },
  {
    id: 'sparse', label: '수요 근거 부족', type: '불확실성',
    title: '재고 알림 출시 판단',
    context: '가상 재고 관리 SaaS가 다중 매장 재고 알림을 검토한다.',
    problem: '기능 요청 한 건만으로 지불 의향이나 사용 빈도를 알 수 없다.',
    objective: '개발을 약속하기 전에 다음 검증 활동을 선택한다.',
    constraints: '투입 | <= | 4 | 인일',
    evidence: '지원 기록 · 가상 고객 한 곳이 재고 알림을 요청했다.',
    options: [
      ['interviews', '점주 인터뷰', '문제 탐색', 2, 4, 4],
      ['prototype', '수동 알림 시범 운영', '행동 실험', 4, 5, 3],
      ['launch', '기능 출시', '정식 개발', 9, 2, 1],
    ],
    pick: null,
  },
  {
    id: 'conflicts', label: '상충 제약과 잘못된 참조', type: '오류 주입',
    title: '온보딩 일정 충돌',
    context: '가상 예약 제품의 온보딩 개편에 운영팀과 영업팀의 요구가 동시에 들어왔다.',
    problem: '출시 시점에 대해 두 부서가 상충하는 요구를 전달했다.',
    objective: '실행 가능한 온보딩 계획 또는 조정 필요 여부를 정한다.',
    constraints: '출시 | <= | 10 | 일\n출시 | >= | 14 | 일',
    evidence: '운영팀 메모 · 교육은 요청일 기준 14일 뒤에 끝난다.\n영업팀 메모 · 행사 안내에는 10일 이내 출시로 적혀 있다.',
    options: [
      ['early', '행사 전 전체 출시', '일괄 전환', 8, 3, 4],
      ['late', '교육 후 전체 출시', '교육 우선', 14, 4, 2],
      ['staged', '파일럿 후 정식 출시', '단계적 전환', 16, 5, 3],
    ],
    pick: 'early',
  },
  {
    id: 'creative', label: '대안 발산', type: '창의 탐색',
    title: '복귀 사용자 활성화',
    context: '가상 글쓰기 앱은 외부 광고나 경품을 사용할 수 없다.',
    problem: '휴면 사용자가 빈 문서를 보고 다시 떠난다.',
    objective: '재방문 첫 세션에서 글쓰기를 시작하도록 돕는 접근법을 비교한다.',
    constraints: '투입 | <= | 6 | 인일\n광고와 경품 사용 금지',
    evidence: '합성 세션 로그 · 이탈 세션 20개 중 12개가 빈 문서 화면에서 끝났다.',
    options: [
      ['resume', '기존 초안 다시 열기', '작업 재개', 3, 4, 5],
      ['prompt', '첫 문장 제시', '빈 화면 대체', 5, 4, 3],
      ['remix', '내 글로 새 글 시작', '개인 콘텐츠 재사용', 6, 5, 2],
    ],
    pick: 'resume',
  },
  {
    id: 'prior', label: '반증 전', type: '증거 갱신', feedbackGroup: 'reminder',
    title: '예약 알림 발송 방식', context: '가상 클래스 예약 서비스가 노쇼를 줄이려 한다.',
    problem: '예약 노쇼가 늘었고 현재 발송 시간의 효과가 불명확하다.',
    objective: '새로운 알림 운영 방식을 결정한다.', constraints: '투입 | <= | 5 | 인일',
    evidence: '합성 인터뷰 · 인터뷰 참가자 8명 중 6명이 하루 전 알림을 선호했다.',
    options: [
      ['day-before', '하루 전 알림', '일괄 알림', 2, 4, 5],
      ['adaptive', '사용자 선택형 알림', '개인화', 5, 3, 2],
      ['control-test', '대조군 포함 재실험', '추가 검증', 4, 3, 4],
    ],
    pick: 'day-before',
  },
];
const prior = cases.at(-1);
cases.push({
  ...prior, id: 'updated', label: '반증 후',
  evidence: prior.evidence + '\n합성 무작위 실험 · 하루 전 알림군의 노쇼는 120건 중 24건, 대조군은 120건 중 14건이었다.',
  options: [
    ['day-before', '하루 전 알림', '일괄 알림', 2, 1, 5],
    ['adaptive', '사용자 선택형 알림', '개인화', 5, 3, 2],
    ['control-test', '대조군 포함 재실험', '추가 검증', 4, 5, 4],
  ],
  pick: 'control-test',
});

export const inputFields = ['title', 'context', 'problem', 'objective', 'constraints', 'evidence'];
export const arms = {
  narrative: '일반 LLM · 자연어',
  pm: 'Agenxy PM · 프롬프트 대조군',
  structured: 'LLM · 구조화',
  verified: 'LLM · 구조화 + 규칙 적용',
};
