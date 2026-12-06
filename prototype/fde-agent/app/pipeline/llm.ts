// LLM 제공자 추상화. 파이프라인은 이 인터페이스만 사용한다.
// - 프로토타입 실행: claude (구현·검증됨)
// - 실고객(중국 법인) 운영 목표: qwen / kimi (OpenAI 호환 방식 골격. 모델명·입력 지원 범위는 도입 시 검증 필요)
import fs from 'fs';
import Anthropic from '@anthropic-ai/sdk';

export type Part =
  | { type: 'text'; text: string }
  | { type: 'pdf'; base64: string }
  | { type: 'image'; base64: string; mime: 'image/png' | 'image/jpeg' };
export type ToolSpec = { name: string; description: string; schema: Record<string, unknown> };
export type Tier = 'fast' | 'strong';
export type ExtractRequest = { tier: Tier; system: string; parts: Part[]; tool: ToolSpec; maxTokens: number };
export type ExtractResponse = { input: Record<string, unknown>; usage: { input_tokens: number; output_tokens: number }; stopReason: string; model: string };

export interface LLMProvider {
  id: string;            // claude | qwen | kimi
  label: string;         // 화면 표시용
  status: 'verified' | 'unverified';
  modelFor(t: Tier): string;
  extract(req: ExtractRequest): Promise<ExtractResponse>;
}

// ---------- Claude (프로토타입 실행 기준선) ----------
function claudeProvider(): LLMProvider {
  const models: Record<Tier, string> = { fast: 'claude-haiku-5-5', strong: 'claude-sonnet-5-5' };
  return {
    id: 'claude', label: 'Claude (프로토타입 실행)', status: 'verified',
    modelFor: (t) => models[t],
    async extract(req) {
      const client = new Anthropic();
      const content: Anthropic.ContentBlockParam[] = req.parts.map((p) =>
        p.type === 'text' ? { type: 'text', text: p.text }
        : p.type === 'pdf' ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: p.base64 } }
        : { type: 'image', source: { type: 'base64', media_type: p.mime, data: p.base64 } });
      const tool: Anthropic.Tool = { name: req.tool.name, description: req.tool.description, input_schema: req.tool.schema as Anthropic.Tool['input_schema'] };
      // 긴 출력은 SDK가 비스트리밍을 거부하므로 스트리밍으로 받아 최종 메시지만 사용. 일부 모델은 도구 강제 불가 → auto + 지시문
      const res = await client.messages.stream({ model: models[req.tier], max_tokens: req.maxTokens, system: req.system, tools: [tool], tool_choice: { type: 'auto' }, messages: [{ role: 'user', content }] }).finalMessage();
      const block = res.content.find((b) => b.type === 'tool_use');
      if (!block || block.type !== 'tool_use') throw new Error(`도구 호출 없음 (stop_reason=${res.stop_reason})`);
      return { input: block.input as Record<string, unknown>, usage: res.usage, stopReason: res.stop_reason ?? '', model: models[req.tier] };
    },
  };
}

// ---------- OpenAI 호환 (Qwen·Kimi 등) — 골격, 미검증 ----------
function openAICompat(id: string, label: string, baseUrl: string, keyEnv: string, modelEnv: { fast: string; strong: string }, defaults: { fast: string; strong: string }): LLMProvider {
  const model = (t: Tier) => process.env[t === 'fast' ? modelEnv.fast : modelEnv.strong] ?? defaults[t];
  return {
    id, label, status: 'unverified', modelFor: model,
    async extract(req) {
      const key = process.env[keyEnv];
      if (!key) throw new Error(`${keyEnv} 미설정 — ${label} 사용 불가`);
      if (req.parts.some((p) => p.type === 'pdf')) throw new Error('PDF 직접 입력 미지원: 이미지/텍스트 전처리 필요');
      const content = req.parts.map((p) => p.type === 'text' ? { type: 'text', text: p.text } : { type: 'image_url', image_url: { url: `data:${(p as { mime: string }).mime};base64,${(p as { base64: string }).base64}` } });
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: model(req.tier), max_tokens: req.maxTokens,
          messages: [{ role: 'system', content: req.system }, { role: 'user', content }],
          tools: [{ type: 'function', function: { name: req.tool.name, description: req.tool.description, parameters: req.tool.schema } }],
          tool_choice: 'auto',
        }),
      });
      if (!res.ok) throw new Error(`${label} 호출 실패 ${res.status}: ${(await res.text()).slice(0, 300)}`);
      const j = await res.json();
      const call = j.choices?.[0]?.message?.tool_calls?.[0];
      if (!call) throw new Error(`도구 호출 없음 (finish_reason=${j.choices?.[0]?.finish_reason})`);
      return { input: JSON.parse(call.function.arguments), usage: { input_tokens: j.usage?.prompt_tokens ?? 0, output_tokens: j.usage?.completion_tokens ?? 0 }, stopReason: j.choices[0].finish_reason ?? '', model: model(req.tier) };
    },
  };
}

export const PROVIDERS: Record<string, () => LLMProvider> = {
  claude: claudeProvider,
  qwen: () => openAICompat('qwen', 'Qwen (알리바바 클라우드, 운영 목표)', process.env.QWEN_BASE_URL ?? 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1', 'DASHSCOPE_API_KEY', { fast: 'QWEN_MODEL_FAST', strong: 'QWEN_MODEL_STRONG' }, { fast: 'qwen-plus', strong: 'qwen-max' }),
  kimi: () => openAICompat('kimi', 'Kimi (운영 목표)', process.env.KIMI_BASE_URL ?? 'https://api.moonshot.cn/v1', 'MOONSHOT_API_KEY', { fast: 'KIMI_MODEL_FAST', strong: 'KIMI_MODEL_STRONG' }, { fast: 'kimi-k2', strong: 'kimi-k2' }),
};
export function getProvider(id = process.env.LLM_PROVIDER ?? 'claude'): LLMProvider {
  const make = PROVIDERS[id];
  if (!make) throw new Error(`알 수 없는 LLM 제공자: ${id}`);
  return make();
}
export const readB64 = (p: string) => fs.readFileSync(p).toString('base64');
