// The landing's questions (PRD v2.1.2 §3.1 ⑤ — draft copy, for the owner to check): a question as
// people type it and a short answer that stands on its own, so a search or AI answer can quote it.
// The page, its FAQPage data and llms.txt all read this list. Every fact is stated elsewhere already:
// the price and the three months = the landing's pricing · where data is kept and which AI providers =
// the manual, chapter 1.1 · models by region = decision 45.
import type { Locale } from '../../i18n';

export interface Faq {
  id: 'what' | 'who' | 'data' | 'models' | 'start' | 'price' | 'china';
  q: string;
  a: string;
}

export const FAQ: Record<Locale, Faq[]> = {
  ko: [
    { id: 'what', q: 'agenxy는 무엇인가요?', a: 'agenxy는 주식회사 제슬이 만든 소규모 비즈니스용 AX 솔루션이에요. 회사에 맞춘 AI 에이전트 팀이 매일 하는 일을 나눠 처리하고, 중요한 결정은 대표가 승인해요.' },
    { id: 'who', q: '어떤 회사에 맞나요?', a: '물류 · 커머스 · IT 서비스처럼 적은 인력으로 반복 업무가 많은 소규모 회사에 맞아요. 재무 관리, 상품 소싱, SNS 마케팅 중 한 가지부터 맡길 수 있어요.' },
    { id: 'data', q: '회사 데이터는 어디에 저장되나요?', a: '회사 명의의 서버에 저장돼요. 업무 내용은 회사가 직접 연결한 AI 제공사로만 나가요.' },
    { id: 'models', q: '어떤 AI 모델을 쓰나요?', a: 'Claude와 OpenAI 등 회사 명의로 연결한 계정의 모델을 써요. 쓸 수 있는 모델은 계정을 가진 법인의 나라와 서버 지역에 따라 달라요.' },
    { id: 'start', q: '구축은 어떻게 진행되나요?', a: '현재 도입 상담과 프로토타입 제작 또는 개념 검증(PoC)은 무료예요. 구축 단계에서는 업무 컨설팅, 회사 서버 설정, 첫 업무 연결과 실무 AI 교육을 진행해요. 구축 후 3개월 동안 유지보수도 제공해요.' },
    { id: 'price', q: '가격은 얼마인가요?', a: '3개월 구축 기준 600만원부터이고 VAT는 별도예요. 전문 지식 베이스 구독은 월 30만 원부터예요. AI와 서버 사용료는 회사가 제공사에 직접, 쓴 만큼 내요.' },
    { id: 'china', q: '중국에서도 쓸 수 있나요?', a: '네. 화면은 한국어 · 영어 · 중국어 간체로 볼 수 있어요. 중국 법인은 그 지역에서 쓸 수 있는 AI 모델로 연결해요.' },
  ],
  en: [
    { id: 'what', q: 'What is agenxy?', a: 'agenxy is an AI transformation (AX) solution for small businesses, made by Jeseul. An AI agent team built around your company splits up the everyday work, and you approve the important decisions.' },
    { id: 'who', q: 'What kind of company is it for?', a: 'Small companies with few people and a lot of repeated work, such as logistics, commerce and IT services. You can start with one area: finance, product sourcing or social media marketing.' },
    { id: 'data', q: 'Where is our company data stored?', a: 'On a server in your company’s name. Work content goes out only to the AI providers your company connects itself.' },
    { id: 'models', q: 'Which AI models does it use?', a: 'Models from the accounts your company connects, such as Claude and OpenAI. Which ones you can use depends on the country of the company that holds the account and on the server’s region.' },
    { id: 'start', q: 'How does setup work?', a: 'Consultation and a prototype or proof of concept (PoC) are currently free. Implementation includes consulting, server setup, the first workflow, hands-on AI training and three months of maintenance after delivery.' },
    { id: 'price', q: 'How much does it cost?', a: 'From ₩6,000,000 plus VAT for a 3-month setup. Industry knowledge base subscriptions start at ₩300,000 per month. Your company pays AI and server usage directly to the providers, as you go.' },
    { id: 'china', q: 'Can we use it in China?', a: 'Yes. The screens are in Korean, English and Simplified Chinese. A company in China connects AI models that are available in its region.' },
  ],
  'zh-CN': [
    { id: 'what', q: 'agenxy 是什么？', a: 'agenxy 是 Jeseul 为小企业打造的 AX（AI 转型）解决方案。按你公司情况组建的 AI 代理团队分工处理每天的工作，重要的决定由你审批。' },
    { id: 'who', q: '适合什么样的公司？', a: '适合人手少、重复工作多的小公司，例如物流、电商和 IT 服务。可以先从财务管理、商品采购、社交媒体营销中的一项开始。' },
    { id: 'data', q: '公司数据存放在哪里？', a: '存放在你公司名义的服务器上。工作内容只会发送给你公司自己连接的 AI 服务商。' },
    { id: 'models', q: '使用哪些 AI 模型？', a: '使用你公司名义连接的账户所提供的模型，例如 Claude 和 OpenAI。可用的模型取决于持有账户的法人所在国家和服务器所在地区。' },
    { id: 'start', q: '搭建流程是怎样的？', a: '目前免费提供咨询与原型或概念验证 (PoC)。搭建包括业务咨询、服务器配置、首个流程接入、员工 AI 培训和交付后三个月维护。' },
    { id: 'price', q: '价格是多少？', a: '以3个月搭建计，600万韩元起，不含增值税。行业知识库订阅每月30万韩元起。AI 与服务器费用由你公司直接付给服务商，用多少付多少。' },
    { id: 'china', q: '在中国也能使用吗？', a: '可以。界面提供韩语、英语和简体中文。中国的公司连接当地可用的 AI 模型。' },
  ],
};
