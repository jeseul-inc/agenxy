// 고객사(테넌트) 목록. 상단바에서 전환하며, 선택은 쿠키(tenant)에 저장한다.
// 지금은 파이프라인 데이터가 있는 회사가 hanwi-trading 하나뿐이다. 나머지는 구축 전 상태로 표시한다.
export type Tenant = {
  id: string; name: string; nameLocal?: string; industry: string;
  stage: 'live' | 'onboarding'; // live: 지식 베이스 구축 데이터 있음 / onboarding: 온보딩·문서 수집 단계
  docs?: number;
};
export const TENANTS: Tenant[] = [
  { id: 'hanwi-trading', name: '한웨이 트레이딩(상하이)', nameLocal: '上海汉蔚贸易有限公司', industry: '중국 화장품 소싱 → 한국 수출', stage: 'live', docs: 42 },
  { id: 'hanul-trading', name: '한울트레이딩', nameLocal: 'Hanul Trading Co., Ltd.', industry: '생활용품 수입·유통 (중국 소싱 → 국내 판매)', stage: 'onboarding' },
];
export const DEFAULT_TENANT = TENANTS[0].id;
export const TENANT_COOKIE = 'tenant';
export const getTenant = (id?: string | null) => TENANTS.find((t) => t.id === id) ?? TENANTS[0];
