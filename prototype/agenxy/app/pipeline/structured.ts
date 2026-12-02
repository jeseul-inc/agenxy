// 구조화 출력 LLM 호출 + 결과 캐시(1회 실행 → 재생). 입력이 같으면 저장된 결과를 그대로 쓴다.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { getProvider } from './llm';

export type LlmLog = { group: string; model: string; cached: boolean; ms: number; usage?: { input_tokens: number; output_tokens: number } };

export function makeStructured(cacheDir: string, opts: { force?: boolean } = {}) {
  const provider = getProvider();
  fs.mkdirSync(cacheDir, { recursive: true });
  const logs: LlmLog[] = [];
  async function call<T>(group: string, system: string, user: string, schema: Record<string, unknown>, maxTokens = 32000): Promise<T> {
    const hash = crypto.createHash('sha256').update(provider.id + system + user + JSON.stringify(schema)).digest('hex').slice(0, 16);
    const file = path.join(cacheDir, `${group}.json`);
    if (!opts.force && fs.existsSync(file)) {
      const c = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (c.hash === hash) { logs.push({ group, model: c.model, cached: true, ms: 0, usage: c.usage }); return c.output as T; }
    }
    const t0 = Date.now();
    let lastErr: Error | null = null;
    for (let i = 0; i < 2; i++) {
      try {
        const res = await provider.extract({
          tier: 'strong', system, maxTokens,
          parts: [{ type: 'text', text: user + '\n\n반드시 submit 도구를 호출해 결과를 제출하세요(텍스트 답변 금지).' }],
          tool: { name: 'submit', description: '결과를 제출한다.', schema },
        });
        if (res.stopReason === 'max_tokens' || res.stopReason === 'length') throw new Error('출력 잘림');
        fs.writeFileSync(file, JSON.stringify({ group, hash, provider: provider.id, model: res.model, usage: res.usage, at: new Date().toISOString(), ms: Date.now() - t0, output: res.input }, null, 2));
        logs.push({ group, model: res.model, cached: false, ms: Date.now() - t0, usage: res.usage });
        return res.input as T;
      } catch (e) { lastErr = e as Error; console.warn(`  ↻ LLM ${group} 시도 ${i + 1} 실패: ${lastErr.message}`); }
    }
    throw lastErr!;
  }
  return { call, logs, provider };
}

// 모델이 배열을 JSON 문자열로 주는 경우 복구
export const arr = <T>(v: unknown): T[] => { if (typeof v === 'string') { try { v = JSON.parse(v); } catch { return []; } } return Array.isArray(v) ? (v as T[]) : []; };
