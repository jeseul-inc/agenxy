// The marketing site's footer (2026-11-14; 2026-12-05 — user: "푸터 높이를 좀 더 확보해서 로고 아래에 정보
// 이동하고, 회사명, 다음 줄 대표명, 주소(주소라는 텍스트는 제거하고 주소만), 다음줄 개인정보처리방침, 컨택트메일,
// 그리고 © 2026 주식회사 제슬는 제거"; the same day: "개인정보처리방침 앞에 이용약관도 넣고 … 푸터에서 로고 제거"):
// three lines, no logo —
//   주식회사 제슬
//   대표 정승원 · 사업자등록번호 157-87-03658 · 서울 강남구 …   (registration no. 2026-12-20)
//   이용약관 · 개인정보처리방침 · contact@…
// Under the landing's last section and under every other page (SiteHeader.tsx SitePage) — the same
// footer, left-aligned, everywhere (2026-12-05). Who and which address: messages/site.ts.
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { SITE } from './messages/site';

export function SiteFooter({ className = '' }: { className?: string }) {
  const { t, locale } = useI18n();
  return (
    <footer className={`site-footer ${className}`.trim()} aria-label={t('footer.label')} data-testid="site-footer">
      <div className="site-footer-info">
        <p className="site-footer-company">
          {/* 2026-12-05 (user: "푸터에서 회사명 텍스트 클릭하면 회사 페이지로") */}
          <Link to={SITE.companyPath}>{SITE.company[locale]}</Link>
        </p>
        <p className="site-footer-line">
          <span>{t('footer.owner', { name: SITE.owner[locale] })}</span>
          <span>{t('footer.registration', { no: SITE.registrationNo })}</span>
          <span>{SITE.address[locale]}</span>
        </p>
        <p className="site-footer-line">
          <Link to={SITE.termsPath}>{t('footer.terms')}</Link>
          <Link to={SITE.policyPath}>{t('footer.policy')}</Link>
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </p>
      </div>
    </footer>
  );
}
