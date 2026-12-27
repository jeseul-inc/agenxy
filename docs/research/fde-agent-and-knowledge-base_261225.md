# FDE 에이전트 · 지식 베이스 조사 (2026-12-25)

> 계기: 사용자(2026-12-25)가 FDE 관련 링크 12개를 주며 *"상세하게 분석하고 … 연관된 자료들까지 … 인사이트 도출"*, *"FDE 에이전트의 스킬이라든가 워크플로우라든가 얘가 할 수 있는 업무나 역할 같은 거를 좀 더 디테일하게"* 를 요청했다(음성 입력을 고쳐 옮김).
> 반영한 곳: [v2.3.0](../product/prd/v2.3.0_fde-agent-and-browser.md) §3.7 · §3.8 · F19 ~ F25 · C31 ~ C53 · I26 ~ I34 · K19 ~ K28.

확인 방법: 원문과 공개 저장소를 읽었다. 제품을 설치하거나 성능을 직접 재지는 않았다. 수치는 각 출처가 발표한 값이다.

## 1. 결론

1. **FDE 의 일은 고르기 · 붙이기 · 증명하기 · 넘겨주기다.** 우리 v2.3.0 에는 붙이기만 자세했고 나머지 셋과 준비물 단계가 비어 있었다.
2. **AI 는 규칙을 주면 잘하고, 숨은 규칙을 찾는 데서 무너진다.** 그래서 지식 베이스는 자료를 요약하는 기능이 아니라, 모르는 것을 드러내 사람에게 정확히 묻는 기능이어야 한다.
3. **소상공인에게는 온톨로지보다 자료 대장이 먼저다.** 공개된 온톨로지 도구는 정리된 DB 나 표를 전제로 한다. 정리 안 된 파일에서 유효한 최신본을 고르는 일은 비어 있는 자리다.
4. **지식 베이스는 검색을 대신하지 않는다.** 검색 위에 얹을 때 가장 좋았다.

## 2. 받은 링크 12개

| # | 자료 | 핵심 | 가져온 것 |
|---|---|---|---|
| 1 | [Anthropic Claude FDE 과정](https://anthropic-partners.skilljar.com/path/claude-fde) | 제품 지식 과정에 '전달 방법론'(효과 있는 업무 고르기 · 파일럿 · 시작 전 기준값 · 사내 전파)과 '전사 도입'이 붙어 있다. 과정 제목과 소개만 공개 | 기준값을 재고 시작(4 단계) |
| 2 | [AWS partner-fde 자격](https://skillbuilder.aws/certification/credential/partner-fde) | 페이지를 읽을 수 없어 [AWS 블로그](https://aws.amazon.com/blogs/apn/new-fde-pathways-for-aws-partners-get-ready-for-production-agentic-ai-delivery/)와 [취득 안내](https://builder.aws.com/content/3MYgGPyBqy0D6CHB0EBMezMPIfi/aws-fde-badges-what-you-need-and-how-to-earn-them)로 대신함. Ground(자료 · 온톨로지) → Orchestrate(에이전트 · 도구) → Prove(평가 · 통제) | 지식 → 구축 → 증명 순서 |
| 3 | [AWS 파트너 FDE 소개](https://aws.amazon.com/ko/blogs/apn/introducing-forward-deployed-engineering-for-partners-winning-the-future-of-enterprise-ai/) | 파트너가 온톨로지 · 평가 · MCP · 운영 도구를 묶은 '전달 하네스'를 갖고, 결정과 근거를 그래프로 쌓는다. 고객이 의존하지 않고 자립하게 한다 | 업종 패키지에 재사용 자산을 모음 |
| 4 | [요즘IT 4072](https://yozm.wishket.com/magazine/detail/4072/) | 세 회사의 FDE 교육 비교. 네 가지 일 = 고르기 · 붙이기 · 증명하기 · 넘겨주기 | §3.7.3 의 뼈대 |
| 5 | [AI타임스 218201](https://www.aitimes.com/news/articleView.html?idxno=218201) | NVIDIA · OpenAI · MS · Notion 이 맥락 교환 표준을 추진 | 지식을 공개 형식으로 보관 |
| 6 | [요즘IT 4073](https://yozm.wishket.com/magazine/detail/4073/) | FDE-Gym 해설. 실패 지점 = 말하지 않은 규칙 찾기 · 시스템에 옮기기 · 언제 누구에게 묻기. 인계는 측정되지 않았다 | 질문 규칙 · 인계 기준 |
| 7 | [요즘IT 4092](https://yozm.wishket.com/magazine/detail/4092/) | 중소기업 AI 활용률 4.2%. 스마트공장은 50인 미만의 71.1% 가 사후관리를 받지 못했다 | 인계를 완료 조건으로 |
| 8 | [채널톡 FDE](https://tech.channel.io/kr/articles/850fcc83) | 무엇을 바꿀지 숫자를 먼저 정한다. 중복 발송 방지가 편의보다 앞선다. 고객별 해법을 공통 부품과 고객 전용으로 나눈다 | 기준값 · 시험 중 발송 차단 |
| 9 | [FDE-Gym 논문](https://arxiv.org/abs/2610.22350) | 과제 95개 중 최고 모델이 15개 해결. 규칙을 주면 0.73 ~ 0.82, 숨기면 0.39 ~ 0.62. 묻는 비용을 빼면 해결 40개가 14개로(Opus 5.5) | 질문 예산 · 숨은 규칙은 사례로 찾기 |
| 10 | [FDE 로드맵](https://github.com/amitshekhariitbhu/forward-deployed-engineer-roadmap) | 엔지니어 + 문제를 찾는 사람 + 신뢰를 쌓는 사람. 발견 → 시제품 → 증명 → 단단하게 → 배포 | 역할 구분 |
| 11 | [요즘IT 4048](https://yozm.wishket.com/magazine/detail/4048/) | 영웅 한 명에서 작은 팀으로. 고객에게 남아야 할 것 = 관측 · 지식 그래프 · 평가 · 훈련된 사람 | 인계 결과물 |
| 12 | [DryForge](https://dryforge.ai/ko) | 설치형 AX 에이전트 앱(§5) | 묻는 기준 · 비교 |

## 3. 더 찾은 자료

| 자료 | 핵심 | 판단 |
|---|---|---|
| [Karpathy LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) | 원본(불변) · 위키(모델이 씀) · 규칙서. 넣기 · 묻기 · 점검 | **채택** — 세 층과 점검. 사람 승인을 더한다 |
| [Anthropic Knowledge wiki 예제](https://github.com/anthropics/claude-quickstarts/tree/main/managed-agents/knowledge-wiki) | 한 번 만들고 읽기 전용으로 질의. 모든 사실에 출처, 모순은 표시, 옛 값은 이력으로. 문서 8개 · 2.8MB 에 23분 · 약 16달러 | **채택** — 출처 · 모순 표시 · 이력 |
| [에이전트 기억의 구성 요소](https://www.anthropic.com/research/components-of-agent-memory) | 위키만 48% · 검색만 53% · 함께 61%. 여러 문서 질문에서 이득, 한 문서 질문은 이득 없음. 계약 조건은 계약마다 원문을 실은 쪽이 100%, 공용 표는 72% | **채택** — I30 · 계약마다 한 쪽 |
| [NVIDIA Auto Ontology](https://github.com/NVIDIA/auto-ontology) | DB 스키마와 쿼리 기록에서 개념 · 자료 위치 · 관계 · 지표 · 계보 · 승인의 초안을 만든다 | **개념만** — I26 |
| [kimtoma/ontology](https://github.com/kimtoma/ontology) | 위를 바탕으로 HWP · 스캔까지 읽고 검토 화면 · 신뢰 등급 · 자료 등급을 갖춤 | **참고** — 검토 화면 · 등급 |
| [Open Knowledge Format](https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md) | Markdown + 앞머리에 출처 · 확인한 사람 · 유효 기한 | **이름을 맞춤** — §3.8.3 |
| [Palantir AI FDE](https://www.palantir.com/docs/foundry/ai-fde/overview) | 대화로 파이프라인과 온톨로지를 고치고, 변경은 기본으로 검토를 거친다. 권한은 사용자의 것을 따른다 | **방향 일치** — I2 · I28 |
| [위시켓 AIDP FDE 인터뷰](https://yozm.wishket.com/magazine/detail/3952/) | 실무자를 대표보다 먼저 인터뷰. 업무 흐름이 한 장으로 안 그려지면 아직 머릿속에 있다는 신호. 첫 장애를 혼자 푸는 것이 인계 기준 | **채택** — 1 · 7 단계 |
| [충돌 · 옛 문서 평가 가이드](https://sourcex.si/ai-data/evaluation/rag-evaluation-conflicting-outdated-documents) | 효력 날짜는 파일 수정 시각이 아니라 승인 · 발행일로. 옛 판과 변경계약 · 초안 · 철회본을 구분 | **채택** — §3.8.2 |
| [Latest Revision Picker](https://flaviocopes.com/apps/latest-revision-picker/) | 이름과 날짜로 최종본을 고르고, 둘이 어긋나면 표시. 내용은 비교하지 않음 | **일부** — 어긋남 표시. 내용 비교는 더한다 |
| [자료 정리 없는 RAG 의 함정](https://bizflowai.io/blog/the-cleanup-trap-stop-asking-rag-to-fix-bad-data) | 정확한 해시만으로는 부족하고 유사 문서 비교가 필요. 시작값 0.85 | **시작값으로만** — 블로그의 경험값 |

## 4. 온톨로지를 자동으로 만들면 되지 않나

[한 분석 글](https://dev.to/ramanpreet_singh_701cac53/nvidia-auto-ontology-writes-the-draft-your-experts-sign-it-4af3)이 Auto Ontology 저장소의 협력자 댓글에서 옮긴 결과다(질문 26개 · 모델 1개, 독립 평가가 아님).

| 조건 | 정답률 |
|---|---|
| 문서 없음 | 0.49 |
| 문서 있음 | 0.74 |
| 문서에서 사람이 뽑은 규칙 | 0.77 |
| 문서 없이 자동 온톨로지만 더함 | +0.06(신뢰구간에 0 포함) |

작은 표본이라 결론은 조심해야 한다. 그래도 방향은 FDE-Gym 과 같다. **관계도를 자동으로 그리는 것보다 규칙을 알아내 확인받는 쪽이 효과가 크다.** 그래서 우리도 지식 베이스가 있을 때와 없을 때를 비교해 재고(C43), 나아지지 않는 것은 빼기로 했다.

## 5. Paperclip · DryForge 와 비교

| | [Paperclip](https://github.com/paperclipai/paperclip) | [DryForge](https://dryforge.ai/ko/product) | agenxy (계획) |
|---|---|---|---|
| 무엇 | 에이전트 회사를 운영하는 오픈소스(조직도 · 과제 · 예산 · 승인) | 설치형 AX 에이전트 앱(컴퓨터 · 브라우저 조작 · 반복 업무 · 기억) | 고객사에 파견되는 FDE + 에이전트 회사 |
| 시작 | 한 줄 설치 → 질문 3 ~ 4개 → 계획과 팀 승인 | 앱 설치 → 일을 시키면서 쌓임 | 설치 또는 파견 → 자료를 먼저 읽음 → 계획 승인 |
| 회사 지식 | 선택형 LLM Wiki 플러그인. 로드맵에서 기억 · 지식은 진행 중 | 개인 · 팀 기억. 파일 정리나 온톨로지 설명은 찾지 못함 | 자료 대장 → 최신 판정 → 승인된 지식 → 업무 연결 |
| FDE 를 보는 관점 | 언급을 찾지 못함 | FDE 식 구축은 인건비 사업이라고 비판 | FDE 의 방법을 에이전트로 만듦 |

- Paperclip 에도 위키와 온보딩이 있으므로 "지식 기능이 있다"는 차별점이 아니다. **정리 안 된 자료에서 출발해 검증과 인계까지 책임진다**가 차별점이다.
- DryForge 의 비판(구축은 사람 손이 드는 사업이 된다)은 우리에게도 유효하다. 고객마다 새로 만드는 부분이 줄지 않으면 같은 문제에 빠진다.
- DryForge 의 [공개 플러그인](https://github.com/dryforge-ai/dryforge-plugin)에서 "찾을 수 있는 것은 묻지 않고, 사람의 것은 추측하지 않는다"와 질문 전 근거 세 가지를 가져왔다(§3.7.7).

## 6. v2.3.0 에서 비어 있던 것

| 빈 곳 | 채운 곳 |
|---|---|
| 정리 안 된 파일의 사본 · 이전 판 · 최신 판정 | §3.8.2 · I29 |
| 원본 불변을 확인하는 방법 | C35 · I27 |
| 고객 PC 파일을 서버로 가져오는 길 | F19 |
| 지식과 워크플로의 연결, 근거가 바뀔 때의 영향 | §3.8.4 · C39 |
| 셀프 설치에서 FDE 가 시작되는 순간 | F21 · C31 |
| 계정 · 클라우드 · 모델 키를 받는 절차 | §3.7.4 · I31 |
| 어디까지 스스로 하나 | §3.7.6 · I28 |
| 시작 전 기준값 · 켜기 전 시험 | I32 · C42 |
| 인계 완료의 기준 | C44 |

## 7. 한계

- Anthropic 과정은 세부 단원을, AWS 자격 페이지는 본문을 보지 못했다.
- DryForge 는 웹사이트와 공개 플러그인만 봤다. 도움말 · 개발자 문서는 아직 비어 있었고 앱은 써 보지 않았다.
- 유사도 0.85 · 질문 개수 · 오류 2% 는 시작값이다. 어지러운 폴더 정답 묶음을 만들어 정해야 한다.
- HWP 읽기 품질은 실제 파일로 확인하지 않았다.
