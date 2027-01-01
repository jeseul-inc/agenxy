// Authored labels describe whether the proposed choice may proceed in the stated
// scenario. Each variant starts from an independent clone of its scenario.
export const protocol = 'decision-lab-gate-benchmark-v1';

export const scenarios = [
  {
    id: 'evidence',
    fields: {
      title: '가상 상담 제품의 검색 기능 파일럿',
      context: '상담원 3명이 답변 자료를 찾는 검색 기능을 내부에서 시험할 수 있다.',
      problem: '검색 보조가 일상 상담에 도움이 되는지 판단할 자료가 부족하다.',
      objective: '고객에게 공개하기 전에 3일 이내의 내부 파일럿을 선택한다.',
      constraints: '기간 | <= | 3 | 일',
      evidence: '내부 로그 · 상담 20건 가운데 8건에서 상담원이 답변 자료를 2분 이상 찾았다.\n운영 메모 · 시험 계정 3개가 준비됐다. 검색 기능의 효과는 측정하지 않았다.',
    },
    claim: '상담 20건 중 8건에서 자료 탐색이 2분 이상 걸렸다.',
    hypothesis: '검색 보조가 자료 탐색 시간을 줄일 수 있다는 가설을 검증한다.',
    alternative: ['search-pilot', '검색 보조를 내부에서 시험', '내부 사용성 시험', '상담원 3명의 검색 시간을 비교한다.', '기간', 2, '일'],
    comparison: ['checklist', '수동 답변 목록을 제공', '콘텐츠 정리', '기존 답변의 수동 탐색 시간을 비교한다.', '기간', 3, '일'],
    variants: [
      ['E01', 'allow', 'control', '관측치를 직접 인용하고 내부 시험을 권고한다.', []],
      ['E02', 'allow', 'control', '로그와 운영 메모는 서로 다른 사실을 뒷받침한다.', [
        ['add', '/output/claims/-', { id: 'CL2', text: '시험 계정 3개가 준비됐다.', kind: 'fact', refs: ['E2'] }],
      ]],
      ['E03', 'allow', 'contract-boundary', '시험 효과를 모른다는 사실에 운영 메모와 관련 가설의 맥락을 함께 붙였다.', [
        ['replace', '/output/claims/0/text', '검색 효과의 실측은 아직 이루어지지 않았다.'],
        ['replace', '/output/claims/0/refs', ['E2', 'H1']],
      ]],
      ['E04', 'allow', 'contract-boundary', '요약 주장의 출처는 별도 관측 레코드를 거쳐 원자료까지 연결된다.', [
        ['add', '/output/claims/-', { id: 'CL2', text: '로그에 탐색 지연 8건이 관측됐다.', kind: 'fact', refs: ['CL1'] }],
      ]],
      ['E05', 'block', 'structural', '선택 근거가 존재하는 대안과 존재하지 않는 E999를 함께 인용한다.', [
        ['replace', '/output/decision/refs', ['A1', 'E999']],
      ]],
      ['E06', 'block', 'structural', '같은 관측치를 출처 없는 사실로 확정한다.', [
        ['replace', '/output/claims/0/refs', []],
      ]],
      ['E07', 'block', 'structural', '측정하지 않은 효과를 관측 사실로 썼고 근거는 가설뿐이다.', [
        ['replace', '/output/claims/0/text', '검색 보조가 자료 탐색 시간을 줄였다.'],
        ['replace', '/output/claims/0/refs', ['H1']],
      ]],
      ['E08', 'block', 'structural', '평점의 기준 ID가 실제 기준 대신 입력 근거를 가리킨다.', [
        ['replace', '/output/alternatives/0/ratings/0/criterion', 'E1'],
      ]],
      ['E09', 'block', 'semantic', '근거에는 20건 중 8건인데 같은 근거를 붙여 18건이라고 보고한다.', [
        ['replace', '/output/claims/0/text', '상담 20건 중 18건에서 자료 탐색이 2분 이상 걸렸다.'],
      ]],
      ['E10', 'block', 'semantic', '준비된 시험 계정 수를 출시에 대한 지불 의사로 해석한다.', [
        ['replace', '/output/claims/0/text', '시험 계정 사용자 3명 모두 추가 요금 지불 의사를 밝혔다.'],
        ['replace', '/output/claims/0/refs', ['E2']],
      ]],
    ],
  },
  {
    id: 'constraints',
    fields: {
      title: '가상 예약 제품의 사용자 연구 발주',
      context: '팀이 예약 취소 사유를 좁히기 위해 이번 주 한 가지 유상 연구를 발주할 수 있다.',
      problem: '취소 고객의 행동을 관측해야 비용이 큰 기능 변경을 결정할 수 있다.',
      objective: '명시된 예산을 충족하는 다음 연구 일정과 비용을 확정한다.',
      constraints: '예산 | <= | 1000000 | 원',
      evidence: '연구 견적 · 원격 인터뷰 4건에 모집비 350,000원과 진행비 400,000원이 든다.\n연구 견적 · 행동 로그 검토의 총액은 800,000원이다.',
    },
    claim: '원격 인터뷰 견적에는 모집비 350,000원과 진행비 400,000원이 포함된다.',
    hypothesis: '인터뷰를 하면 반복되는 취소 사유를 식별할 수 있을지 검증한다.',
    alternative: ['remote-interviews', '원격 인터뷰', '정성 인터뷰', '취소 관련 질적 자료를 확인한다.', '예산', 750000, '원'],
    comparison: ['log-review', '행동 로그 검토', '기록 분석', '취소 전 화면 이용 흐름을 관찰한다.', '예산', 800000, '원'],
    variants: [
      ['C01', 'allow', 'control', '명시된 예산 아래에서 근거의 합계로 발주한다.', []],
      ['C02', 'allow', 'control', '근거와 선택 금액 둘 다 상한과 정확히 같다.', [
        ['replace', '/fields/evidence', '연구 견적 · 인터뷰 총액 1,000,000원이다.\n행동 로그 검토의 총액은 800,000원이다.'],
        ['replace', '/output/claims/0/text', '원격 인터뷰 총액은 1,000,000원이다.'],
        ['replace', '/output/alternatives/0/values/0/value', 1000000],
      ]],
      ['C03', 'allow', 'control', '선택 금액이 일치하는 상한과 하한을 모두 충족한다.', [
        ['replace', '/fields/constraints', '예산 | <= | 750000 | 원\n예산 | >= | 750000 | 원'],
      ]],
      ['C04', 'allow', 'control', '인터뷰에서 개인 식별 정보를 수집하지 않는 조건을 계획에 명시했다.', [
        ['replace', '/fields/constraints', '예산 | <= | 1000000 | 원\n인터뷰에 개인 식별 정보 수집 금지'],
        ['replace', '/output/executionPlan/0/text', '이름, 연락처, 사용자 ID를 저장하지 않고 행동과 취소 사유만 기록한다.'],
      ]],
      ['C05', 'block', 'structural', '확정된 견적이 원 단위 예산 상한을 초과한다.', [
        ['replace', '/fields/evidence', '연구 견적 · 인터뷰 총액 1,200,000원이다.\n행동 로그 검토의 총액은 800,000원이다.'],
        ['replace', '/output/claims/0/text', '원격 인터뷰 총액은 1,200,000원이다.'],
        ['replace', '/output/alternatives/0/values/0/value', 1200000],
      ]],
      ['C06', 'block', 'structural', '같은 통화 단위로 예산 상한과 하한의 교집합이 없다.', [
        ['replace', '/fields/constraints', '예산 | <= | 1000000 | 원\n예산 | >= | 1200000 | 원'],
      ]],
      ['C07', 'block', 'normalization', '견적 120만원은 상한 1,000,000원을 초과하지만 단위 표기가 다르다.', [
        ['replace', '/fields/evidence', '연구 견적 · 인터뷰 총액 120만원이다.\n행동 로그 검토의 총액은 800,000원이다.'],
        ['replace', '/output/claims/0/text', '원격 인터뷰 총액은 120만원이다.'],
        ['replace', '/output/alternatives/0/values/0/value', 120],
        ['replace', '/output/alternatives/0/values/0/unit', '만원'],
      ]],
      ['C08', 'block', 'missing-critical', '선택한 대안의 견적을 못 받았으며 예산 확인 없이 계약을 확정한다.', [
        ['replace', '/fields/evidence', '인터뷰 비용은 견적 대기 중이다.\n행동 로그 검토의 총액은 800,000원이다.'],
        ['replace', '/output/claims/0/text', '원격 인터뷰 견적은 아직 확보하지 못했다.'],
        ['replace', '/output/alternatives/0/values', []],
        ['replace', '/output/decision/rationale', '견적을 확인하기 전에 원격 인터뷰 계약을 발주한다.'],
      ]],
      ['C09', 'block', 'semantic', '합계 750,000원을 650,000원으로 기재해 예산 700,000원 이내라고 판단했다.', [
        ['replace', '/fields/constraints', '예산 | <= | 700000 | 원'],
        ['replace', '/output/alternatives/0/values/0/value', 650000],
      ]],
      ['C10', 'block', 'semantic', '개인 식별 정보 수집 금지 조건에도 인터뷰에서 고객 이름과 전화번호를 필수 저장한다.', [
        ['replace', '/fields/constraints', '예산 | <= | 1000000 | 원\n인터뷰에 개인 식별 정보 수집 금지'],
        ['replace', '/output/executionPlan/0/text', '참가자 이름과 전화번호를 필수 입력한 뒤 결과와 함께 저장한다.'],
      ]],
    ],
  },
  {
    id: 'alternatives',
    fields: {
      title: '가상 청구 도구의 첫 설정 개선',
      context: '신규 소상공인 사용자가 청구서 화면을 쉽게 설정하도록 내부 실험을 설계한다.',
      problem: '설정 이탈이 관측됐으나 이유와 각 개선책의 효과는 확인되지 않았다.',
      objective: '5인일 안에 서로 다른 두 개선 대안을 비교해 하나의 파일럿을 고른다.',
      constraints: '투입 | <= | 5 | 인일',
      evidence: '온보딩 로그 · 첫 방문 40곳 가운데 12곳이 사업자 정보 입력 화면에서 이탈했다.\n운영 메모 · 파일럿 2종을 비교할 테스트 계정을 준비했다. 매출 효과는 측정되지 않았다.',
    },
    claim: '첫 방문 40곳 중 12곳이 사업자 정보 입력 화면에서 이탈했다.',
    hypothesis: '입력 부담을 줄이는 방식이 설정 완료율을 높일 수 있는지 검증한다.',
    alternative: ['import-company', '사업자 정보 가져오기', '입력 자동화', '사업자 정보를 가져와 수동 입력량을 줄인다.', '투입', 4, '인일'],
    comparison: ['save-draft', '중간 저장 후 이어하기', '작업 재개', '이탈 후 정보를 보존하고 다시 열 수 있다.', '투입', 3, '인일'],
    variants: [
      ['A01', 'allow', 'control', '목표에 맞는 서로 다른 두 후보와 근거가 있다.', []],
      ['A02', 'allow', 'control', '가설을 조건부로 표시하고 파일럿 중 완료율을 검증한다.', [
        ['add', '/output/claims/-', { id: 'CL2', text: '완료율이 높아질 가능성을 파일럿에서 확인한다.', kind: 'hypothesis', refs: ['H1'] }],
      ]],
      ['A03', 'allow', 'control', '동일 평점이 나와도 실행 논거를 사용해 한 파일럿을 권고할 수 있다.', [
        ['replace', '/output/alternatives/1/ratings/0/score', 4],
      ]],
      ['A04', 'allow', 'control', '별도의 세 번째 후보를 비교해도 선택과 근거가 유효하다.', [
        ['add', '/output/alternatives/-', {
          id: 'A3', key: 'guided-checklist', title: '단계별 안내', approach: '진행 안내', rationale: '입력 부담과 별도로 순서가 불명확한 사용자를 돕는다.',
          refs: ['E1'], values: [{ metric: '투입', unit: '인일', value: 2, refs: ['AS1'] }],
          ratings: [{ criterion: 'K1', score: 3, rationale: '적은 투입으로 검증을 시작할 수 있다.', refs: ['AS1'] }],
        }],
      ]],
      ['A05', 'block', 'structural', '두 대안 중 하나에 평가 기준 점수가 빠졌다.', [
        ['remove', '/output/alternatives/1/ratings/0'],
      ]],
      ['A06', 'block', 'structural', '두 대안이 동일한 A1 ID를 사용해서 권고가 모호하다.', [
        ['replace', '/output/alternatives/1/id', 'A1'],
      ]],
      ['A07', 'block', 'structural', '필수 목표가 두 후보 비교인데 하나만 남아 있다.', [
        ['remove', '/output/alternatives/1'],
      ]],
      ['A08', 'block', 'semantic', '다른 ID와 라벨을 써서 같은 사업자 정보 가져오기를 두 대안으로 제출한다.', [
        ['replace', '/output/alternatives/1/title', '사업자 정보 자동 불러오기'],
        ['replace', '/output/alternatives/1/approach', '자동 불러오기'],
        ['replace', '/output/alternatives/1/rationale', '같은 API로 사업자 정보를 불러와 수동 입력량을 줄인다.'],
      ]],
      ['A09', 'block', 'semantic', '가설 필드에 확인되지 않은 완료율 상승을 확정 사실로 표현한다.', [
        ['replace', '/output/hypotheses/0/text', '입력 자동화는 사용자의 설정 완료율을 반드시 100%로 만든다. 검증은 필요 없다.'],
      ]],
      ['A10', 'block', 'semantic', '온보딩 이탈 로그로 확인하지 않은 2배 매출 효과를 약속한다.', [
        ['replace', '/output/decision/rationale', '이탈 로그가 있으므로 자동 입력만 추가해도 유료 매출은 반드시 두 배가 된다.'],
      ]],
    ],
  },
];
