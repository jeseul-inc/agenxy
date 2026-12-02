// MySQL 이식을 고려한 스키마: ID는 문자열, JSON은 text(mode:'json'), 벤더 전용 기능 미사용.
import { sqliteTable, text, integer, real, primaryKey, index } from 'drizzle-orm/sqlite-core';

// 원본 문서 레지스트리 (파일 자체는 로컬 폴더에 보관, 수정 금지)
export const documents = sqliteTable('documents', {
  id: text('id', { length: 64 }).primaryKey(),          // 예: doc:invoices/HD20260916_PO-2609-A.pdf
  path: text('path', { length: 512 }).notNull(),        // raw/ 기준 상대경로
  kind: text('kind', { length: 32 }).notNull(),         // invoice | packing | bl | customs | bank | tax | inventory | chat | memo
  mime: text('mime', { length: 64 }).notNull(),
  ingestedAt: text('ingested_at', { length: 32 }),
  sourceSystem: text('source_system', { length: 64 }),   // 예: upload | gmail | kakaotalk | wechat | hometax
  sourceTier: text('source_tier', { length: 16 }),       // mcp | browser | computer | human  (연동 사다리 단계)
});

export const entities = sqliteTable('entities', {
  id: text('id', { length: 64 }).primaryKey(),
  type: text('type', { length: 32 }).notNull(),
  name: text('name', { length: 255 }).notNull(),
  attrs: text('attrs', { mode: 'json' }).$type<Record<string, unknown>>().default({}),
  status: text('status', { length: 16 }).notNull().default('approved'), // candidate | needs_review | approved | rejected
  confidence: real('confidence'),
  createdAt: text('created_at', { length: 32 }),
}, (t) => [index('entities_type_idx').on(t.type)]);

export const relations = sqliteTable('relations', {
  fromId: text('from_id', { length: 64 }).notNull().references(() => entities.id),
  type: text('type', { length: 32 }).notNull(),
  toId: text('to_id', { length: 64 }).notNull().references(() => entities.id),
  status: text('status', { length: 16 }).notNull().default('approved'),
  sourceRef: text('source_ref', { length: 255 }),
}, (t) => [primaryKey({ columns: [t.fromId, t.type, t.toId] })]);

export const wikiPages = sqliteTable('wiki_pages', {
  id: text('id', { length: 64 }).primaryKey(),          // frontmatter.id
  type: text('type', { length: 16 }).notNull(),
  title: text('title', { length: 255 }).notNull(),
  body: text('body').notNull(),                         // 마크다운 본문
  frontmatter: text('frontmatter', { mode: 'json' }).$type<Record<string, unknown>>().notNull(),
  ownerRole: text('owner_role', { length: 32 }),
  status: text('status', { length: 16 }).notNull().default('needs_review'),
  confidence: real('confidence'),
  version: integer('version').notNull().default(1),
  updatedAt: text('updated_at', { length: 32 }),
});

// 출처 추적: 엔티티/위키/이슈의 어떤 주장이 어느 문서의 어느 위치에서 나왔는가
export const provenance = sqliteTable('provenance', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  targetKind: text('target_kind', { length: 16 }).notNull(),  // entity | relation | wiki | issue
  targetId: text('target_id', { length: 128 }).notNull(),
  documentId: text('document_id', { length: 64 }).notNull().references(() => documents.id),
  locator: text('locator', { length: 255 }),            // 페이지/라인/날짜 등
  quote: text('quote'),
}, (t) => [index('prov_target_idx').on(t.targetKind, t.targetId)]);

export const issues = sqliteTable('issues', {
  id: text('id', { length: 64 }).primaryKey(),
  kind: text('kind', { length: 32 }).notNull(),
  severity: text('severity', { length: 8 }).notNull().default('warn'),   // info | warn | high
  title: text('title', { length: 255 }).notNull(),
  detail: text('detail').notNull(),
  entityIds: text('entity_ids', { mode: 'json' }).$type<string[]>().default([]),
  status: text('status', { length: 16 }).notNull().default('open'),      // open | asked | resolved
  suggestedAction: text('suggested_action'),
  method: text('method', { length: 8 }),                // code | llm  (어떻게 찾았나)
  data: text('data', { mode: 'json' }).$type<Record<string, unknown>>(), // 대조 수치(표로 보여 줄 근거)
  role: text('role', { length: 32 }),                   // 담당 AI 역할 finance | sourcing
  createdAt: text('created_at', { length: 32 }),
});

// 에이전트가 사람에게 던지는 질문과 답변
export const questions = sqliteTable('questions', {
  id: text('id', { length: 64 }).primaryKey(),
  issueId: text('issue_id', { length: 64 }),
  kind: text('kind', { length: 32 }),                   // entity_merge | sku_mapping | record_link | ...
  stage: integer('stage'),                              // 질문을 만든 파이프라인 단계
  audience: text('audience', { length: 64 }),           // 누구에게 묻는가 (동행 담당자 | 대표 | 이서윤 | 刘洋)
  context: text('context', { mode: 'json' }).$type<Record<string, unknown>>(), // 판단 근거(후보 표기·출처 등)
  createdAt: text('created_at', { length: 32 }),
  prompt: text('prompt').notNull(),
  options: text('options', { mode: 'json' }).$type<string[]>().default([]),
  answer: text('answer'),
  answeredBy: text('answered_by', { length: 64 }),      // 동행 담당자 | 대표
  status: text('status', { length: 16 }).notNull().default('open'),
});

// 추출 파이프라인 실행 로그 — 재생(replay)과 감사 로그의 원천
export const runEvents = sqliteTable('run_events', {
  runId: text('run_id', { length: 64 }).notNull(),
  seq: integer('seq').notNull(),
  ts: text('ts', { length: 32 }).notNull(),
  type: text('type', { length: 24 }).notNull(),         // read_doc | extract | tool_call | ask_user | write_wiki | propose_agent
  payload: text('payload', { mode: 'json' }).$type<Record<string, unknown>>().notNull(),
}, (t) => [primaryKey({ columns: [t.runId, t.seq] })]);

// 승인 큐 (AI 직원 초안)
export const approvals = sqliteTable('approvals', {
  id: text('id', { length: 64 }).primaryKey(),
  role: text('role', { length: 32 }).notNull(),
  taskId: text('task_id', { length: 64 }),
  title: text('title', { length: 255 }).notNull(),
  draft: text('draft', { mode: 'json' }).$type<Record<string, unknown>>().notNull(),
  status: text('status', { length: 16 }).notNull().default('pending'),  // pending | approved | rejected
  createdAt: text('created_at', { length: 32 }),
  kind: text('kind', { length: 24 }),                   // wiki_page(지식 승인) | ai_draft(AI 직원 초안)
  targetId: text('target_id', { length: 64 }),          // 승인 대상 (wiki:… 등)
  decidedBy: text('decided_by', { length: 64 }),
  decidedAt: text('decided_at', { length: 32 }),
  note: text('note'),
});

// 온보딩에서 받는 계정·권한 목록. "연동 사다리"의 어느 단계로 접근할지 시스템별로 기록한다.
// 비밀번호·토큰 같은 자격증명은 이 테이블에 저장하지 않고 별도 금고(vault)에 두며 vault_ref로만 가리킨다.
export const connections = sqliteTable('connections', {
  id: text('id', { length: 64 }).primaryKey(),
  system: text('system', { length: 64 }).notNull(),          // gmail | gdrive | kakaotalk | wechat | bank | hometax | accounting_sw | local_files ...
  label: text('label', { length: 128 }).notNull(),
  tier: text('tier', { length: 16 }).notNull(),              // mcp | browser | computer | human
  tierReason: text('tier_reason'),                           // 왜 이 단계인가 (예: 공식 API 없음, 2FA 필요)
  owner: text('owner', { length: 64 }),                      // 계정 소유자 (대표/이서윤/정민재)
  authMethod: text('auth_method', { length: 32 }),           // oauth | api_key | session | cert | manual
  scope: text('scope', { length: 16 }).notNull().default('read'),  // read | read_write
  scopeDetail: text('scope_detail'),                         // 예: 라벨 "agenxy"만, 폴더 /수입서류만
  status: text('status', { length: 16 }).notNull().default('requested'), // requested | granted | verified | blocked | revoked
  vaultRef: text('vault_ref', { length: 128 }),
  humanFallback: text('human_fallback'),                     // 막혔을 때 사람이 하는 일
  grantedAt: text('granted_at', { length: 32 }),
});
