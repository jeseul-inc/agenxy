'use client';
import { usePathname } from 'next/navigation';
import TenantSwitcher from '@/components/TenantSwitcher';
import type { Tenant } from '@/lib/tenants';

const TITLES: [string, string][] = [['/documents', '문서·추출'], ['/access', '접근 현황'], ['/entities', '엔티티·병합'], ['/wiki', '조직 지식 베이스'], ['/graph', '온톨로지 그래프'], ['/issues', '이슈·교차 검증'], ['/questions', '사람에게 질문'], ['/process', '업무 프로세스 맵'], ['/agents', 'AI 직원 제안'], ['/approvals', '승인 큐'], ['/run', 'FDE 진행 재생'], ['/', '구축 현황']];

export default function TopBar({ runModel, target, tenant }: { runModel: string; target: string; tenant: Tenant }) {
  const path = usePathname();
  const title = TITLES.find(([p]) => (p === '/' ? path === '/' : path.startsWith(p)))?.[1] ?? '';
  return (
    <header className="sticky top-0 z-20 h-11 flex items-center gap-3 border-b border-[var(--line)] bg-[var(--chrome)] px-3">
      <div className="flex items-center gap-2 w-[200px]">
        <span className="grid place-items-center size-6 rounded-[3px] bg-[var(--accent)] text-[12px] font-bold text-white">a</span>
        <span className="font-semibold tracking-tight">agenxy</span>
        <span className="text-[11px] text-[var(--muted)]">FDE</span>
      </div>
      <nav className="flex items-center gap-1.5 text-[12px] text-[var(--muted)]">
        <TenantSwitcher current={tenant} />
        <span>/</span>
        <span className="text-[var(--fg)]">{title}</span>
      </nav>
      <div className="ml-auto flex items-center gap-2 text-[11px]">
        <span className="hidden lg:inline-flex h-6 w-56 items-center rounded-[3px] border border-[var(--line)] bg-[#11151a] px-2 text-[var(--muted)]">검색 (엔티티·문서·규칙)<span className="ml-auto mono text-[10px]">⌘K</span></span>
        <span className="inline-flex h-6 items-center gap-1.5 rounded-[3px] border border-[#2d5b9a] bg-[#1c3456] px-2 text-[#8abbff]" title="이 화면의 결과를 실제로 만든 모델">프로토타입 실행 · {runModel}</span>
        <span className="inline-flex h-6 items-center gap-1.5 rounded-[3px] border border-[#5a4a91] bg-[#33294f] px-2 text-[#bdadff]" title="실고객 운영 목표 모델 (미검증)">운영 목표 · {target}</span>
      </div>
    </header>
  );
}
