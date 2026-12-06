// 서버 전용 데이터 접근: DB + 파이프라인 산출물(extractions/*.json)
import fs from 'fs';
import path from 'path';
import { db, schema } from '@/db/client';
import { KIND_LABEL as KL } from './kinds';
import { ko, koDeep, koMd } from './ko';

export const DATA_DIR = path.join(process.cwd(), '..', 'data', 'hanwi-trading');
export const RAW_DIR = path.join(DATA_DIR, 'raw');
const EXTRACT_DIR = path.join(DATA_DIR, 'extractions');

export type Ent = { ref: string; type: string; name: string; aliases?: string[]; attrs?: Record<string, unknown>; evidence?: string; confidence?: number; note?: string };
export type Rel = { from_ref: string; type: string; to_ref: string; evidence?: string };
export type RuleC = { statement: string; scope: string; severity: string; evidence?: string; speaker?: string; date?: string };
export type Obs = { kind: string; text: string; evidence?: string };
export type Extraction = {
  doc_id: string; path: string; kind: string; provider?: string; model: string; attempt?: number; ms: number; extracted_at: string;
  usage: { input_tokens: number; output_tokens: number };
  result: { summary: string; entities: Ent[]; relations: Rel[]; rules: RuleC[]; observations: Obs[] };
};

export const KIND_LABEL = KL;
export const TIER_LABEL: Record<string, string> = { mcp: 'MCP·CLI·API', browser: '브라우저 제어', computer: 'Computer Use', human: '사람' };

function readExtraction(file: string): Extraction | null {
  // 추출 결과의 이름·근거는 원문 표기 그대로 두고, 요약·규칙·관찰 문장만 한글화
  try { return koDeep(JSON.parse(fs.readFileSync(path.join(EXTRACT_DIR, file), 'utf8')), ['name', 'scope_as_written']); } catch { return null; }
}
export function getExtractions(): Extraction[] {
  if (!fs.existsSync(EXTRACT_DIR)) return [];
  return fs.readdirSync(EXTRACT_DIR).filter((f) => f.endsWith('.json')).map(readExtraction).filter((x): x is Extraction => !!x);
}
export function getExtraction(rel: string): Extraction | null {
  return readExtraction(rel.replace(/\//g, '__') + '.json');
}

export function getDocuments() {
  const ex = new Map(getExtractions().map((e) => [e.path, e]));
  return db.select().from(schema.documents).all()
    .map((d) => ({ ...d, extraction: ex.get(d.path) ?? null }))
    .sort((a, b) => a.kind.localeCompare(b.kind) || a.path.localeCompare(b.path));
}
export function getConnections() { return koDeep(db.select().from(schema.connections).all()); }

function exists(rel: string) { return fs.existsSync(path.join(DATA_DIR, rel)); }

// LLM 구조: 프로토타입 실행 모델과 운영 목표 모델을 구분해서 표시한다 (결과를 목표 모델이 만든 것처럼 표기하지 않는다)
export const LLM_TARGET = 'Qwen · Kimi (알리바바 클라우드)';

export function getOverview() {
  const docs = getDocuments();
  const exs = getExtractions();
  const sum = (f: (e: Extraction) => number) => exs.reduce((s, e) => s + f(e), 0);
  const entityByType: Record<string, number> = {};
  for (const e of exs) for (const x of e.result.entities) entityByType[x.type] = (entityByType[x.type] ?? 0) + 1;
  const rules = exs.flatMap((e) => e.result.rules.map((r) => ({ ...r, doc: e.path, kind: e.kind })));
  const issues = koDeep(db.select().from(schema.issues).all());
  const wiki = db.select().from(schema.wikiPages).all();
  const merge = getMerge();
  const taskCount = db.select().from(schema.entities).all().filter((e) => e.type === 'Task').length;
  const questions = getQuestions();
  const stages = [
    { n: 1, name: '문서별 추출', method: 'LLM', done: exs.length === docs.length && docs.length > 0, detail: `${exs.length}/${docs.length} 문서` },
    { n: 2, name: '엔티티 병합', method: '코드 + LLM', done: !!merge, detail: merge ? `${merge.entities.before} → ${merge.entities.after} 엔티티` : '대기' },
    { n: 3, name: '교차 검증', method: '주로 코드', done: issues.length > 0, detail: issues.length ? `이슈 ${issues.length}건` : '대기' },
    { n: 4, name: '위키·Task', method: 'LLM + 코드', done: wiki.length > 0 && taskCount > 0, detail: wiki.length ? `위키 ${wiki.length}쪽 · ${taskCount ? `Task ${taskCount}` : 'Task 대기'}` : '대기' },
    { n: 5, name: '정답지 채점', method: '코드', done: exists('pipeline/score.json'), detail: exists('pipeline/score.json') ? '완료' : '대기' },
  ];
  const providers = [...new Set(exs.map((e) => e.provider ?? 'claude'))];
  const models = [...new Set(exs.map((e) => e.model))];
  return {
    providers, models, docs, stages, rules, entityByType, issues, wikiCount: wiki.length, merge, questions,
    totals: {
      entities: sum((e) => e.result.entities.length), relations: sum((e) => e.result.relations.length),
      rules: sum((e) => e.result.rules.length), observations: sum((e) => e.result.observations.length),
      inTok: sum((e) => e.usage.input_tokens), outTok: sum((e) => e.usage.output_tokens),
    },
  };
}

// 2단계 병합 결과 (pipeline/merge.ts가 기록)
export type MergeSummary = {
  run_at: string; provider: string; llm: { group: string; model: string; cached: boolean; ms: number }[];
  entities: { before: number; after: number; by_type: Record<string, { before: number; after: number }> };
  methods: Record<string, number>; status: Record<string, number>;
  relations: { before: number; after: number; flipped: number; dropped_invalid: number; dropped_dangling: number; dropped_same_as: number; by_type: Record<string, { before: number; after: number }> };
  questions: { id: string; kind: string; audience: string; prompt: string }[];
  unresolved: { doc: string; ref: string; type: string; name: string; reason: string }[];
  clusters: { id: string; type: string; name: string; method: string; confidence: number; status: string; forms: string[]; members: { doc: string; ref: string; name: string }[] }[];
};
export function getMerge(): MergeSummary | null {
  try { return koDeep(JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'pipeline/merge.json'), 'utf8'))); } catch { return null; }
}
export function getQuestions() { return koDeep(db.select().from(schema.questions).all()); }
export function getEntities() { return koDeep(db.select().from(schema.entities).all()); }
export function getRelations() { return db.select().from(schema.relations).all(); }

// 4단계 위키 (pipeline/wiki.ts가 기록)
export type Citation = { n: number; doc: string; quote: string; via?: string };
export type WikiFM = { id: string; type: string; title: string; entities: string[]; owner_role: string; sources: string[]; confidence: number; status: string; updated_at: string; summary?: string; severity?: string; statement?: string; citations: Citation[] };
export function getWikiPages() {
  return db.select().from(schema.wikiPages).all().map((p) => {
    const fm = koDeep(p.frontmatter) as unknown as WikiFM;
    return { ...p, title: ko(p.title), body: koMd(p.body), frontmatter: fm as unknown as Record<string, unknown>, fm, slug: p.id.replace(/^wiki:/, '') };
  });
}
export type WikiPage = ReturnType<typeof getWikiPages>[number];

// 3단계 이슈 + 근거
export function getIssues() {
  const ev = db.select().from(schema.provenance).all().filter((p) => p.targetKind === 'issue');
  const qs = db.select().from(schema.questions).all();
  return koDeep(db.select().from(schema.issues).all()).map((i) => ({
    ...i, evidence: ev.filter((p) => p.targetId === i.id).map((p) => ({ doc: p.documentId.slice(4), quote: p.quote ?? '' })),
    questions: qs.filter((q) => q.issueId === i.id),
  }));
}
export type IssueRow = ReturnType<typeof getIssues>[number];
const readJson = <T,>(rel: string): T | null => { try { return JSON.parse(fs.readFileSync(path.join(DATA_DIR, rel), 'utf8')); } catch { return null; } };
export type TaskRow = { slug: string; name: string; role: 'finance' | 'sourcing'; trigger: string; inputs: string[]; systems: string[]; steps: string[]; output: string; approval_required: boolean; frequency: string; automation_level: string; governed_by: string[]; issue_kinds: string[]; rationale: string; coverage: number; components: { data: number; access: number; rules: number }; gaps: string[]; rules_approved: number; open_issues: string[]; ready: boolean };
export type RoleRow = { role: 'finance' | 'sourcing'; label: string; title?: string; pitch?: string; first_week?: string[]; guardrails?: string[]; tasks: number; ready: number; coverage: number; rules: number; rules_approved: number; open_issues: number; gaps: string[] };
export const getTasks = () => koDeep(readJson<{ run_at: string; roles: RoleRow[]; tasks: TaskRow[] }>('pipeline/tasks.json'));
export const getScore = () => readJson<Record<string, unknown>>('pipeline/score.json');
export function getApprovals() { return koDeep(db.select().from(schema.approvals).all(), ['side']); }
export function getRunEvents() { return koDeep(db.select().from(schema.runEvents).all()); }
// 규칙 승인 상태를 반영한 역할 요약 (승인은 화면에서 바뀌므로 매번 계산)
export function liveRoleStats(roles: RoleRow[], tasks: TaskRow[]) {
  const approvedRules = new Set(db.select().from(schema.entities).all().filter((e) => e.type === 'Rule' && e.status === 'approved').map((e) => e.id));
  return roles.map((r) => {
    const ts = tasks.filter((t) => t.role === r.role).map((t) => ({ ...t, approved: t.governed_by.filter((g) => approvedRules.has(g)).length, live: t.ready && t.governed_by.length > 0 && t.governed_by.every((g) => approvedRules.has(g)) }));
    const rules = [...new Set(ts.flatMap((t) => t.governed_by))];
    return { ...r, taskRows: ts, rulesApproved: rules.filter((g) => approvedRules.has(g)).length, rulesTotal: rules.length, live: ts.filter((t) => t.live).length };
  });
}
