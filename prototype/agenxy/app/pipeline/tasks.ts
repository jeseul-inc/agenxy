// 4단계(후반): Task 정의 + 역할별 충족률 → AI 직원 제안
// 사용: npx tsx --env-file=../.env.local pipeline/tasks.ts [--force-llm]
//  LLM: 규칙·이슈·접근 현황·엔티티 분포를 보고 반복 업무(Task)를 정의하고 역할(finance/sourcing)에 배정, AI 직원 소개문 작성
//  코드: Task별 충족률 = 평균(입력 데이터 충족, 접근 자동화 수준, 규칙 정의) / 규칙 승인은 별도 관문(gate)
import fs from 'fs';
import path from 'path';
import YAML from 'yaml';
import { eq, like, or } from 'drizzle-orm';
import { makeStructured, arr } from './structured';
import { db, schema } from '../db/client';

const ROOT = path.join(process.cwd(), '..');
const DATA = path.join(ROOT, 'data/hanwi-trading');
const NOW = new Date().toISOString();
const S = makeStructured(path.join(DATA, 'pipeline/tasks-llm'), { force: process.argv.includes('--force-llm') });
const ontology = YAML.parse(fs.readFileSync(path.join(ROOT, 'ontology/ontology.yaml'), 'utf8'));

const ents = db.select().from(schema.entities).all().filter((e) => e.type !== 'Task' && e.type !== 'Role');
const rules = ents.filter((e) => e.type === 'Rule');
const issues = db.select().from(schema.issues).all();
const conns = db.select().from(schema.connections).all();
const wiki = db.select().from(schema.wikiPages).all();
const countByType = ents.reduce<Record<string, number>>((m, e) => ((m[e.type] = (m[e.type] ?? 0) + 1), m), {});
const A = (e: { attrs: unknown }) => (e.attrs ?? {}) as Record<string, unknown>;
const TIER_SCORE: Record<string, number> = { mcp: 1, browser: 0.8, computer: 0.6, human: 0.3 };
const ENTITY_TYPES = Object.keys(ontology.entity_types).filter((t) => !['Task', 'Role', 'Rule'].includes(t));

type TaskOut = { slug: string; name: string; role: 'finance' | 'sourcing'; trigger: string; inputs: string[]; systems: string[]; steps: string[]; output: string; approval_required: boolean; frequency: string; automation_level: 'manual' | 'assisted' | 'automatable'; governed_by: string[]; issue_kinds: string[]; rationale: string };
type RoleOut = { role: 'finance' | 'sourcing'; title: string; pitch: string; first_week: string[]; guardrails: string[] };

async function main() {
  const system = `당신은 FDE agent의 "업무 설계자"입니다. 고객사의 지식 베이스(규칙)·발견된 이슈·접근 현황을 보고, AI 직원이 맡을 반복 업무(Task)를 정의하고 역할에 배정합니다.
고객사: 한웨이 트레이딩(상하이) — 중국 법인(한국인 대표 + 직원 2), 중국 화장품 매입(CNY) → 한국 바이어 수출(USD).
역할: finance(재무 AI) / sourcing(소싱·물류 AI). 사람 직원: 이서윤(재무·총무), 刘洋(소싱·물류), 대표 박도현.
원칙:
- Task는 회사에서 실제로 반복되는 업무 단위(주/월/건별). 6~10개. 너무 잘게 쪼개지 않는다.
- inputs: 필요한 엔티티 타입(아래 목록에서). systems: 데이터를 가져오는 연결 ID(아래 목록에서).
- steps: 4~6단계, AI가 하는 일 중심. output: 산출물(초안·알림·대조표 등). 돈이 나가거나 외부에 보내는 일은 approval_required=true.
- governed_by: 이 업무가 따라야 할 규칙 엔티티 ID(rule:…). issue_kinds: 이 업무가 처리·예방하는 이슈 종류.
- automation_level: manual | assisted(초안+사람 승인) | automatable(규칙 승인 후 자동).
- rationale: 이번 문서·이슈에서 이 업무가 필요하다고 본 근거 한 줄.
- roles: 역할별 AI 직원 소개 — title(예: "재무 AI · 수출입 정산 담당"), pitch(대표에게 보여 줄 2문장), first_week(첫 주에 할 일 3개, 이번에 발견된 이슈와 연결), guardrails(하지 않는 것·승인 규칙 3개).`;
  const user = `## 엔티티 타입별 수
${ENTITY_TYPES.map((t) => `${t}: ${countByType[t] ?? 0}`).join('\n')}

## 연결(접근 현황)
${conns.map((c) => `${c.id} | ${c.label} | 단계 ${c.tier} | 상태 ${c.status}`).join('\n')}

## 규칙 (지식 베이스, 모두 승인 전)
${rules.map((r) => `${r.id} | ${A(r).owner_role} | ${A(r).severity} | ${A(r).statement}`).join('\n')}

## 발견된 이슈 (3단계)
${issues.map((i) => `${i.kind} | ${i.severity} | ${i.title}`).join('\n')}`;
  const schemaDef = {
    type: 'object', required: ['tasks', 'roles'],
    properties: {
      tasks: { type: 'array', items: { type: 'object', required: ['slug', 'name', 'role', 'trigger', 'inputs', 'systems', 'steps', 'output', 'approval_required', 'frequency', 'automation_level', 'governed_by', 'issue_kinds', 'rationale'], properties: {
        slug: { type: 'string' }, name: { type: 'string' }, role: { type: 'string', enum: ['finance', 'sourcing'] }, trigger: { type: 'string' },
        inputs: { type: 'array', items: { type: 'string' } }, systems: { type: 'array', items: { type: 'string' } }, steps: { type: 'array', items: { type: 'string' } },
        output: { type: 'string' }, approval_required: { type: 'boolean' }, frequency: { type: 'string' }, automation_level: { type: 'string', enum: ['manual', 'assisted', 'automatable'] },
        governed_by: { type: 'array', items: { type: 'string' } }, issue_kinds: { type: 'array', items: { type: 'string' } }, rationale: { type: 'string' } } } },
      roles: { type: 'array', items: { type: 'object', required: ['role', 'title', 'pitch', 'first_week', 'guardrails'], properties: {
        role: { type: 'string', enum: ['finance', 'sourcing'] }, title: { type: 'string' }, pitch: { type: 'string' }, first_week: { type: 'array', items: { type: 'string' } }, guardrails: { type: 'array', items: { type: 'string' } } } } },
    },
  };
  const o = await S.call<{ tasks: unknown; roles: unknown }>('tasks', system, user, schemaDef);
  const tasks = arr<TaskOut>(o.tasks);
  const roles = arr<RoleOut>(o.roles);
  const ruleIds = new Set(rules.map((r) => r.id));
  const approvedRule = (id: string) => wiki.find((w) => w.id === A(rules.find((r) => r.id === id) ?? { attrs: {} }).wiki_page_id)?.status === 'approved';

  // ---------------- 충족률 (코드)
  const scored = tasks.map((t) => {
    const slug = t.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    const inputs = t.inputs.filter((x) => ENTITY_TYPES.includes(x));
    const missingInputs = inputs.filter((x) => !(countByType[x] > 0));
    const dataScore = inputs.length ? (inputs.length - missingInputs.length) / inputs.length : 0;
    const sys = t.systems.map((s) => conns.find((c) => c.id === s)).filter(Boolean) as typeof conns;
    const accessScore = sys.length ? sys.reduce((s, c) => s + (TIER_SCORE[c.tier] ?? 0) * (c.status === 'requested' ? 0.5 : 1), 0) / sys.length : 0;
    const gov = t.governed_by.filter((r) => ruleIds.has(r));
    const ruleScore = gov.length ? 1 : 0.5;
    const coverage = Math.round(((dataScore + accessScore + ruleScore) / 3) * 100) / 100;
    const openIssues = issues.filter((i) => t.issue_kinds.includes(i.kind) && i.status !== 'resolved');
    const gaps = [
      ...missingInputs.map((x) => `데이터 없음: ${x}`),
      ...sys.filter((c) => c.tier === 'human').map((c) => `사람이 업로드: ${c.label}`),
      ...sys.filter((c) => c.status === 'requested').map((c) => `권한 대기: ${c.label}`),
      ...(gov.length ? [] : ['관련 규칙 미정의']),
    ];
    return { ...t, slug, inputs, governed_by: gov, coverage, components: { data: Math.round(dataScore * 100) / 100, access: Math.round(accessScore * 100) / 100, rules: ruleScore },
      gaps, rules_approved: gov.filter(approvedRule).length, open_issues: openIssues.map((i) => i.id), ready: coverage >= 0.7 };
  });
  const roleSummary = (['finance', 'sourcing'] as const).map((r) => {
    const ts = scored.filter((t) => t.role === r);
    const info = roles.find((x) => x.role === r);
    return { role: r, label: ontology.roles[r]?.label ?? r, ...info, tasks: ts.length, ready: ts.filter((t) => t.ready).length,
      coverage: ts.length ? Math.round((ts.reduce((s, t) => s + t.coverage, 0) / ts.length) * 100) / 100 : 0,
      rules: [...new Set(ts.flatMap((t) => t.governed_by))].length, rules_approved: [...new Set(ts.flatMap((t) => t.governed_by))].filter(approvedRule).length,
      open_issues: [...new Set(ts.flatMap((t) => t.open_issues))].length, gaps: [...new Set(ts.flatMap((t) => t.gaps))] };
  });

  // ---------------- 기록
  db.transaction((tx) => {
    tx.delete(schema.relations).where(or(like(schema.relations.fromId, 'task:%'))).run();
    tx.delete(schema.entities).where(or(eq(schema.entities.type, 'Task'), eq(schema.entities.type, 'Role'))).run();
    for (const r of roleSummary) tx.insert(schema.entities).values({ id: `role:${r.role}`, type: 'Role', name: r.label, status: 'approved', confidence: 1, createdAt: NOW, attrs: { name: r.label, title: r.title, coverage: r.coverage } }).run();
    for (const t of scored) {
      const id = `task:${t.slug}`;
      tx.insert(schema.entities).values({ id, type: 'Task', name: t.name, status: 'needs_review', confidence: t.coverage, createdAt: NOW,
        attrs: { trigger: t.trigger, inputs: t.inputs, systems: t.systems, steps: t.steps, output: t.output, approval_required: t.approval_required, frequency: t.frequency, automation_level: t.automation_level, coverage: t.coverage, components: t.components, gaps: t.gaps, rationale: t.rationale } }).run();
      tx.insert(schema.relations).values({ fromId: id, type: 'performed_by', toId: `role:${t.role}`, status: 'needs_review', sourceRef: 'stage4:tasks' }).run();
      for (const r of t.governed_by) tx.insert(schema.relations).values({ fromId: id, type: 'governed_by', toId: r, status: 'needs_review', sourceRef: 'stage4:tasks' }).onConflictDoNothing().run();
    }
  });
  fs.writeFileSync(path.join(DATA, 'pipeline/tasks.json'), JSON.stringify({ stage: 4, run_at: NOW, llm: S.logs, roles: roleSummary, tasks: scored }, null, 2));
  for (const t of scored) console.log(`${t.role.padEnd(8)} ${String(t.coverage).padEnd(5)} ${t.ready ? '처리가능' : '보완필요'} ${t.name}`);
  for (const r of roleSummary) console.log(`${r.label}: Task ${r.tasks} · 처리 가능 ${r.ready} · 평균 충족률 ${r.coverage}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
