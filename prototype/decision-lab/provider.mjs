export function openRouter(key, model) {
  return {
    settings: {
      provider: 'openrouter', model, temperature: 0, max_tokens: 3500,
      response_format: { type: 'json_object' },
      providerPreferences: { require_parameters: true, allow_fallbacks: false, data_collection: 'deny' },
    },
    async generate(messages) {
      const { provider, providerPreferences, ...settings } = this.settings;
      try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...settings, provider: providerPreferences, messages }),
          signal: AbortSignal.timeout(70_000),
        });
        if (!response.ok) {
          await response.body?.cancel();
          return { error: 'OpenRouter HTTP ' + response.status };
        }
        const data = await response.json();
        const choice = data.choices?.[0];
        const numeric = value => Number.isFinite(value) ? value : null;
        const metadata = {
          model: data.model ?? null,
          routedProvider: data.provider ?? null,
          responseId: data.id ?? null,
          finishReason: choice?.finish_reason ?? null,
          inputTokens: numeric(data.usage?.prompt_tokens),
          outputTokens: numeric(data.usage?.completion_tokens),
          totalTokens: numeric(data.usage?.total_tokens),
          costUsd: numeric(data.usage?.cost),
        };
        const raw = choice?.message?.content;
        if (choice?.finish_reason === 'length' || typeof raw !== 'string' || !raw.trim()) {
          return { ...metadata, error: '모델이 완전한 응답을 반환하지 않았습니다.', raw };
        }
        return { ...metadata, raw };
      } catch (error) {
        return { error: error.name === 'TimeoutError' ? 'OpenRouter 요청 시간 초과' : 'OpenRouter 연결 또는 응답 처리 실패' };
      }
    },
  };
}

export function recordedResponses({ model, provenance, outputs, cohort }) {
  if (typeof model !== 'string' || !model.trim() || model.length > 200 ||
      typeof provenance !== 'string' || !provenance.trim() || provenance.length > 1000) {
    throw new Error('작성 모델과 응답 작성 방법을 기록하세요.');
  }
  if (!outputs || typeof outputs !== 'object' || Array.isArray(outputs)) {
    throw new Error('응답은 비교군 이름으로 묶인 JSON 객체로 입력하세요.');
  }
  return {
    settings: { provider: 'manual', model: model.trim() },
    cohort,
    provenance: provenance.trim(),
    async generate(_messages, arm) {
      const output = Object.hasOwn(outputs, arm) ? outputs[arm] : null;
      return output ? { model: model.trim(), raw: JSON.stringify(output) } : { model: model.trim(), error: '작성 응답 누락' };
    },
  };
}
