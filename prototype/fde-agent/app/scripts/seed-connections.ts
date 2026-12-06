// 가상 고객사(중국 법인)의 온보딩 접근 현황과 문서별 수집 경로를 기록한다 (멱등).
import { db, schema } from '../db/client';
import { eq } from 'drizzle-orm';

const rows = [
  { id: 'conn:mail', system: 'mail', label: '업무 메일 (중국 기업 메일)', tier: 'mcp', tierReason: 'IMAP·API 제공 여부 온보딩에서 확인 필요. 구글 메일은 중국 내 접근 곤란', owner: '이서윤', authMethod: 'api_key', scope: 'read', scopeDetail: '특정 폴더(수입·수출 서류)만', status: 'requested', humanFallback: '서류 메일을 담당자가 전용 주소로 전달' },
  { id: 'conn:accounting_sw', system: 'accounting_sw', label: '회계 소프트웨어 (중국 회계 SW)', tier: 'mcp', tierReason: '공식 API·연동 제공 여부 확인 필요', owner: '이서윤', authMethod: 'api_key', scope: 'read', scopeDetail: '전표·장부 조회', status: 'requested', humanFallback: '담당자가 장부를 엑셀로 내보내기' },
  { id: 'conn:wechat', system: 'wechat', label: '위챗 (공급사 4방 + 사내방)', tier: 'human', tierReason: '공식 MCP 없음. 개인 채팅 기록 API 미확인, 비공식 서버는 약관·계정 리스크', owner: '박도현', authMethod: 'manual', scope: 'read', scopeDetail: '대화방 5개 내보내기', status: 'verified', humanFallback: '대화 내보내기 업로드' },
  { id: 'conn:kakaotalk', system: 'kakaotalk', label: '카카오톡 (한국 바이어 3방)', tier: 'human', tierReason: '공식 연동은 대화 읽기 불가. 비공식 서버는 약관·계정 제한 리스크', owner: '박도현', authMethod: 'manual', scope: 'read', scopeDetail: '바이어 대화방 3개 내보내기', status: 'verified', humanFallback: '대화 내보내기 업로드' },
  { id: 'conn:bank_cn', system: 'bank_cn', label: '中国银行 대공계좌 (인터넷뱅킹, CNY·USD)', tier: 'browser', tierReason: 'API 없음. 로그인·U盾 인증은 사람', owner: '이서윤', authMethod: 'cert', scope: 'read', scopeDetail: '조회·거래내역 다운로드만', status: 'granted', humanFallback: '담당자가 거래내역 CSV 다운로드' },
  { id: 'conn:tax_platform', system: 'tax_platform', label: '전자세무국 (进项发票 조회·인증)', tier: 'browser', tierReason: 'API 없음. 본인 인증은 사람', owner: '이서윤', authMethod: 'session', scope: 'read', scopeDetail: '进项发票 목록, 出口退税 진행 조회', status: 'requested', humanFallback: '담당자가 목록 다운로드' },
  { id: 'conn:local_files', system: 'local_files', label: '사무실 PC 엑셀·스캔 폴더', tier: 'computer', tierReason: '로컬 파일·데스크톱 앱 (Computer Use)', owner: '刘洋', authMethod: 'session', scope: 'read', scopeDetail: '폴더 재고, 수출서류, 스캔', status: 'granted', humanFallback: '파일을 업로드' },
  { id: 'conn:forwarder', system: 'forwarder', label: '포워더 (上海远航, 报关·B/L)', tier: 'human', tierReason: '전화·메일 중심, 报关单·B/L 서류 수령', owner: '刘洋', authMethod: 'manual', scope: 'read', scopeDetail: '报关单, B/L, 선적 스케줄', status: 'verified', humanFallback: '서류를 촬영·스캔해 업로드' },
];
for (const r of rows) db.insert(schema.connections).values({ ...r, grantedAt: new Date().toISOString() }).onConflictDoNothing().run();

// 이 데모의 문서는 모두 사람이 내보내기·업로드한 것(4단계)
const bySystem: Record<string, string> = { chat: 'wechat/kakaotalk', bank: 'bank_cn', tax: 'tax_platform', fapiao: 'tax_platform', inventory: 'local_files', memo: 'local_files', ci: 'local_files', packing: 'forwarder', bl: 'forwarder', export_decl: 'forwarder' };
for (const [kind, sys] of Object.entries(bySystem))
  db.update(schema.documents).set({ sourceSystem: sys, sourceTier: 'human' }).where(eq(schema.documents.kind, kind)).run();
console.log('connections', rows.length, '건, 문서 수집 경로 기록 완료');
