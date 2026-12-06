// 1단계: 문서 1개 → LLM → 구조화 추출(JSON). 결과는 extractions/ 에 캐시(재실행 시 검증 후 건너뜀).
// 사용: npx tsx --env-file=../.env.local pipeline/extract.ts [--only <부분문자열>] [--force]
// 제공자 교체: LLM_PROVIDER=claude|qwen|kimi (기본 claude). 비기본 제공자는 extractions-<id>/ 에 저장해 비교한다.
import fs from 'fs';
import path from 'path';
import { getProvider, readB64, type Part } from './llm';
import { KIND_OF_DIR } from '../lib/kinds';

const ROOT = path.join(process.cwd(), '..');
const RAW = path.join(ROOT, 'data/hanwi-trading/raw');
const provider = getProvider();
const OUT = path.join(ROOT, 'data/hanwi-trading', provider.id === 'claude' ? 'extractions' : `extractions-${provider.id}`);
fs.mkdirSync(OUT, { recursive: true });
const ontologyYaml = fs.readFileSync(path.join(ROOT, 'ontology/ontology.yaml'), 'utf8');

const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const force = args.includes('--force');

const SYSTEM = `당신은 소규모 무역·유통 회사에 파견된 FDE(Forward Deployed Engineer) 에이전트의 "문서 추출기"입니다.
문서 1개를 읽고, 아래 온톨로지에 맞는 사실만 구조화해서 submit_extraction 도구로 제출하세요.

원칙:
- 문서에 **명시된 것만** 추출합니다. 추측·보완 금지. 불확실하면 confidence를 낮추고 note에 이유를 적습니다.
- 다른 문서와의 동일성 판단(병합)은 하지 않습니다. 문서에 적힌 이름을 name과 aliases에 **그대로** 보존합니다(한자·영문·약칭 원문 유지).
- 모든 엔티티·관계·규칙에는 evidence(문서 속 근거 문장/수치 그대로)를 붙입니다.
- 금액·수량·날짜·환율은 문서의 수치 그대로(계산해서 바꾸지 않음). 단위·통화를 attrs에 포함합니다.
- ref는 이 문서 안에서만 유효한 임시 ID입니다(예: "sup1", "inv1"). 관계는 ref로 연결합니다.
- rules: 사람이 말한 업무 규칙·관행·조건(암묵지 포함)을 문장으로 추출합니다(예: "메이지아는 납기를 약속일+3일로 잡는다"). 누가 언제 말했는지 speaker/date가 있으면 포함.
- observations: 규칙은 아니지만 나중에 문서 간 대조에 쓰일 사실(예: "인보이스 합계 CNY 92,865.00", "패킹리스트 M02 290개", "11/27이었는데 놓침")을 짧게 적습니다. 가능한 한 수치와 날짜를 포함합니다.
- 은행 거래내역·세금계산서·재고표처럼 표 형태 문서는 개별 행을 observations로 옮기지 말고, 의미 있는 엔티티(Payment, SalesInvoice 등)로 추출하되 모든 행을 빠뜨리지 않습니다.
- 이 회사(고객사)는 중국 법인 '한웨이 트레이딩(상하이) / 上海汉蔚贸易有限公司 / Shanghai Hanwi Trading Co., Ltd.'입니다. 대표 박도현(한국인), 직원 이서윤(재무·총무, 한국인), 刘洋(류양, 소싱·물류, 중국인). 중국 공급사에서 화장품을 매입(CNY, 增值税专用发票)해 한국 바이어에게 수출(USD)합니다. **자사(한웨이 트레이딩)는 Supplier/Customer 엔티티로 만들지 않습니다.** 사람은 Employee로 추출합니다.
- 화장품 특성: LOT(배치)와 유통기한은 Batch 엔티티로, 한글 라벨·표시 문구 이슈는 SKU의 claim_flags/kr_label_approved로 추출합니다. 바이어가 말한 품질 요구(예: 잔여 유통기한)는 rules로 추출합니다.
- 한국어·중국어(간·번체)·영어가 섞여 있습니다. 출력의 name은 원문 표기, summary는 한국어로 씁니다.

온톨로지(YAML):
${ontologyYaml}`;

const TOOL: { name: string; description: string; input_schema: Record<string, unknown> } = {
  name: 'submit_extraction',
  description: '문서에서 추출한 구조화 결과를 제출한다.',
  input_schema: {
    type: 'object',
    required: ['summary', 'entities', 'relations', 'rules', 'observations'],
    properties: {
      summary: { type: 'string', description: '문서가 무엇인지 한 줄(한국어)' },
      entities: {
        type: 'array',
        items: {
          type: 'object',
          required: ['ref', 'type', 'name', 'attrs', 'evidence', 'confidence'],
          properties: {
            ref: { type: 'string' },
            type: { type: 'string', description: '온톨로지 entity_types 중 하나' },
            name: { type: 'string', description: '문서에 적힌 그대로의 이름/번호' },
            aliases: { type: 'array', items: { type: 'string' } },
            attrs: { type: 'object', description: '온톨로지 attrs에 해당하는 값. 모르면 생략' },
            evidence: { type: 'string' },
            confidence: { type: 'number' },
            note: { type: 'string' },
          },
        },
      },
      relations: {
        type: 'array',
        items: {
          type: 'object',
          required: ['from_ref', 'type', 'to_ref', 'evidence'],
          properties: { from_ref: { type: 'string' }, type: { type: 'string' }, to_ref: { type: 'string' }, evidence: { type: 'string' } },
        },
      },
      rules: {
        type: 'array',
        items: {
          type: 'object',
          required: ['statement', 'scope', 'severity', 'evidence'],
          properties: {
            statement: { type: 'string' },
            scope: { type: 'string', description: '적용 대상(예: 메이지아, 대성유통, 치항 전자제품, 환율, 전사)' },
            severity: { type: 'string', enum: ['info', 'warn', 'block'] },
            evidence: { type: 'string' },
            speaker: { type: 'string' },
            date: { type: 'string' },
          },
        },
      },
      observations: {
        type: 'array',
        items: { type: 'object', required: ['kind', 'text', 'evidence'], properties: { kind: { type: 'string' }, text: { type: 'string' }, evidence: { type: 'string' } } },
      },
    },
  },
};

type Doc = { id: string; rel: string; abs: string; kind: string };
function listDocs(): Doc[] {
  const docs: Doc[] = [];
  for (const dir of fs.readdirSync(RAW)) {
    if (dir.startsWith('.') || !fs.statSync(path.join(RAW, dir)).isDirectory()) continue;
    for (const f of fs.readdirSync(path.join(RAW, dir))) {
      if (f.startsWith('.')) continue;
      docs.push({ id: `doc:${dir}/${f}`, rel: `${dir}/${f}`, abs: path.join(RAW, dir, f), kind: KIND_OF_DIR[dir] ?? 'other' });
    }
  }
  return docs;
}

function partsFor(d: Doc): Part[] {
  const ext = path.extname(d.abs);
  const intro = `문서 종류: ${d.kind}\n파일: ${d.rel}\n이 문서를 추출하고, 반드시 submit_extraction 도구를 호출해 결과를 제출하세요(텍스트 답변 금지).`;
  if (ext === '.pdf') return [{ type: 'pdf', base64: readB64(d.abs) }, { type: 'text', text: intro }];
  if (ext === '.png') return [{ type: 'image', base64: readB64(d.abs), mime: 'image/png' }, { type: 'text', text: intro + '\n(손글씨 메모 이미지입니다. 읽은 내용 전체를 근거로 삼으세요.)' }];
  return [{ type: 'text', text: `${intro}\n\n<document>\n${fs.readFileSync(d.abs, 'utf8').replace(/^\uFEFF/, '')}\n</document>` }];
}

// 모델이 배열 필드를 JSON 문자열로 주거나 누락하는 경우를 복구한다. 복구 불가면 예외.
function normalize(input: Record<string, unknown>) {
  const out: Record<string, unknown> = { summary: typeof input.summary === 'string' ? input.summary : '' };
  for (const k of ['entities', 'relations', 'rules', 'observations']) {
    let v = input[k];
    if (typeof v === 'string') { try { v = JSON.parse(v); } catch { throw new Error(`${k} 파싱 실패(문자열)`); } }
    if (v === undefined) throw new Error(`${k} 누락`);
    if (!Array.isArray(v)) throw new Error(`${k}가 배열이 아님`);
    out[k] = v;
  }
  return out;
}

async function callModel(d: Doc, tier: 'fast' | 'strong') {
  const res = await provider.extract({
    tier, system: SYSTEM, parts: partsFor(d), maxTokens: d.kind === 'bank' || d.kind === 'tax' ? 32000 : 16000,
    tool: { name: TOOL.name, description: TOOL.description ?? '', schema: TOOL.input_schema as Record<string, unknown> },
  });
  if (res.stopReason === 'max_tokens' || res.stopReason === 'length') throw new Error('출력 토큰 한도 초과(잘림)');
  return { res, result: normalize(res.input) };
}

async function extractOne(d: Doc) {
  const outFile = path.join(OUT, d.rel.replace(/\//g, '__') + '.json');
  if (!force && fs.existsSync(outFile)) {
    // 캐시도 검증: 형식이 깨진 결과(이전 실행의 잔재)는 다시 추출한다
    try { normalize(JSON.parse(fs.readFileSync(outFile, 'utf8')).result); return { d, skipped: true as const }; }
    catch { console.warn(`  ↻ ${d.rel} 캐시가 유효하지 않아 재추출`); }
  }
  const strong = d.kind === 'chat' || d.kind === 'memo';
  // 1차 시도 → 실패 시 강한 모델로 승급 재시도
  const attempts: ('fast' | 'strong')[] = strong ? ['strong', 'strong'] : ['fast', 'strong'];
  const t0 = Date.now();
  let lastErr: Error | null = null;
  for (const [i, tier] of attempts.entries()) {
    try {
      const { res, result } = await callModel(d, tier);
      const record = { doc_id: d.id, path: d.rel, kind: d.kind, provider: provider.id, model: res.model, attempt: i + 1, stop_reason: res.stopReason, usage: res.usage, ms: Date.now() - t0, extracted_at: new Date().toISOString(), result };
      fs.writeFileSync(outFile, JSON.stringify(record, null, 2));
      return { d, skipped: false as const, record };
    } catch (e) { lastErr = e as Error; console.warn(`  ↻ ${d.rel} 시도 ${i + 1} 실패(${provider.modelFor(tier)}): ${lastErr.message}`); }
  }
  throw lastErr!;
}

async function main() {
  let docs = listDocs();
  if (only) docs = docs.filter((d) => d.rel.includes(only));
  console.log(`제공자 ${provider.label} · 대상 문서 ${docs.length}개${force ? ' (--force)' : ''}`);
  const queue = [...docs];
  let inTok = 0, outTok = 0, failed = 0;
  const worker = async () => {
    for (let d = queue.shift(); d; d = queue.shift()) {
      try {
        const r = await extractOne(d);
        if (r.skipped) { console.log(`- 건너뜀(캐시) ${d.rel}`); continue; }
        const x = r.record.result as { entities: unknown[]; relations: unknown[]; rules: unknown[]; observations: unknown[] };
        inTok += r.record.usage.input_tokens; outTok += r.record.usage.output_tokens;
        console.log(`✓ ${d.rel} [${r.record.model}] 엔티티 ${x.entities.length} 관계 ${x.relations.length} 규칙 ${x.rules.length} 관찰 ${x.observations.length} (${(r.record.ms / 1000).toFixed(1)}s)`);
      } catch (e) { failed++; console.error(`✗ ${d.rel}: ${(e as Error).message}`); }
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  console.log(`끝. 입력 토큰 ${inTok.toLocaleString()} / 출력 토큰 ${outTok.toLocaleString()} / 실패 ${failed}`);
}
main();
