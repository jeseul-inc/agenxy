import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import { Card } from "@/components/ui";
import { LLM_TARGET } from "@/lib/data";
import { getTenant, TENANT_COOKIE } from "@/lib/tenants";

export const metadata: Metadata = { title: "agenxy · FDE 대시보드", description: "조직 지식 베이스 구축 진행 현황" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const tenant = getTenant((await cookies()).get(TENANT_COOKIE)?.value);
  return (
    <html lang="ko" className="dark">
      <body className="min-h-screen">
        <TopBar runModel="Claude" target={LLM_TARGET} tenant={tenant} />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 min-w-0 px-6 py-5">
            {tenant.stage === "live" ? children : (
              <div className="max-w-[720px]">
                <h1 className="text-[18px] font-semibold tracking-tight">{tenant.name}</h1>
                <p className="text-[12px] text-[var(--muted)] mt-0.5 mb-4">{tenant.nameLocal} · {tenant.industry}</p>
                <Card title="지식 베이스 구축 전">
                  <p className="text-[13px] text-[var(--fg-2)] leading-relaxed">이 고객사는 아직 온보딩 단계입니다. 접근 권한을 받고 문서를 수집한 뒤 FDE agent가 추출 → 병합 → 교차 검증 → 위키 순서로 지식 베이스를 만듭니다.</p>
                  <ol className="mt-3 space-y-1.5 text-[12px]">
                    {["계정·권한 받기 (읽기 전용 우선)", "문서 수집 (메일·드라이브·대화 내보내기·스캔)", "문서별 추출", "엔티티 병합", "교차 검증", "위키·Task 구성"].map((s, i) => (
                      <li key={s} className="flex items-center gap-2.5">
                        <span className="grid place-items-center size-5 rounded-full border border-[var(--line)] text-[10px] text-[var(--muted)]">{i + 1}</span>
                        <span className="text-[var(--muted)]">{s}</span>
                      </li>
                    ))}
                  </ol>
                </Card>
              </div>
            )}
          </main>
        </div>
      </body>
    </html>
  );
}
