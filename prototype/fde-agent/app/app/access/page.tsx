import { getConnections, TIER_LABEL } from '@/lib/data';
import { Badge, Card, PageHeader, Stat, td, th, tierTone, type Tone } from '@/components/ui';

export const dynamic = 'force-dynamic';

const STATUS: Record<string, { label: string; tone: Tone }> = {
  requested: { label: '요청됨', tone: 'amber' }, granted: { label: '승인됨', tone: 'blue' }, verified: { label: '검증됨', tone: 'green' },
  blocked: { label: '차단', tone: 'red' }, revoked: { label: '회수', tone: 'gray' },
};
const ORDER = ['mcp', 'browser', 'computer', 'human'];
const DESC: Record<string, string> = {
  mcp: '공식 MCP·CLI·API가 있으면 계정을 연결', browser: '연동이 없으면 브라우저를 띄워 직접 조작',
  computer: '로컬 앱·파일을 열고 캡처해 조작', human: '위 단계가 막히면 담당자가 직접 수행',
};

export default function Access() {
  const conns = getConnections();
  const n = (t: string) => conns.filter((c) => c.tier === t).length;
  return (
    <>
      <PageHeader title="접근 현황" sub="온보딩에서 받은 계정·권한과 연동 방식. 지식 베이스 구축 전에 확정합니다 (기본 읽기 전용, 자격증명은 vault 참조만 저장)." />
      {/* 연동 사다리 */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {ORDER.map((t, i) => <Stat key={t} label={`${i + 1}단계 · ${TIER_LABEL[t]}`} value={n(t)} sub={DESC[t]} tone={tierTone(t)} />)}
      </div>
      <Card title="연결 목록" right={`${conns.length}개 시스템 · 읽기 전용 ${conns.filter((c) => c.scope === 'read').length}`} pad={false}>
        <table className="w-full text-[12px]">
          <thead><tr><th className={th}>시스템</th><th className={th}>연동 단계</th><th className={th}>권한 범위</th><th className={th}>단계 사유</th><th className={th}>막히면</th><th className={th}>상태</th></tr></thead>
          <tbody>
            {ORDER.flatMap((t) => conns.filter((c) => c.tier === t)).map((c) => (
              <tr key={c.id} className="hover:bg-[var(--hover)]">
                <td className={td}><div className="font-medium">{c.label}</div><div className="text-[11px] text-[var(--muted)]">소유자 {c.owner} · {c.authMethod}</div></td>
                <td className={td}><Badge tone={tierTone(c.tier)}>{TIER_LABEL[c.tier]}</Badge></td>
                <td className={td}><div>{c.scope === 'read' ? '읽기 전용' : '읽기·쓰기'}</div><div className="text-[11px] text-[var(--muted)]">{c.scopeDetail}</div></td>
                <td className={`${td} text-[var(--fg-2)]`}>{c.tierReason}</td>
                <td className={`${td} text-[var(--muted)]`}>{c.humanFallback}</td>
                <td className={td}><Badge tone={STATUS[c.status]?.tone}>{STATUS[c.status]?.label ?? c.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
