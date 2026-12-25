// The marketing site's footer (2026-11-14; 2026-12-05 — user: "푸터 높이를 좀 더 확보해서 로고 아래에 정보
// 이동하고, 회사명, 다음 줄 대표명, 주소(주소라는 텍스트는 제거하고 주소만), 다음줄 개인정보처리방침, 컨택트메일,
// 그리고 © 2026 주식회사 제슬는 제거"; the same day: "개인정보처리방침 앞에 이용약관도 넣고 … 푸터에서 로고 제거"):
// three lines, no logo —
//   주식회사 제슬                                                              [GitHub]
//   대표 정승원 · 사업자등록번호 157-87-03658 · 서울 강남구 …   (registration no. 2026-12-20)
//   이용약관 · 개인정보처리방침 · contact@…
// The channel icons on the right (2026-12-20 — GitHub now, SNS later: SITE.socials).
// Under the landing's last section and under every other page (SiteHeader.tsx SitePage) — the same
// footer, left-aligned, everywhere (2026-12-05). Who and which address: messages/site.ts.
import type { ComponentType } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { SITE } from './messages/site';

/** GitHub's mark (Octicons mark-github, MIT) — lucide has no brand icons. */
function GithubMark() {
  return (
    <svg viewBox="0 0 16 16" width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
    </svg>
  );
}

const MARKS: Record<(typeof SITE.socials)[number]['id'], { mark: ComponentType; name: string }> = {
  github: { mark: GithubMark, name: 'GitHub' },
};

export function SiteFooter({ className = '' }: { className?: string }) {
  const { t, locale } = useI18n();
  return (
    <footer className={`site-footer ${className}`.trim()} aria-label={t('footer.label')} data-testid="site-footer">
      <div className="site-footer-info">
        <p className="site-footer-company">
          {/* 2026-12-05 (user: "푸터에서 회사명 텍스트 클릭하면 회사 페이지로") */}
          <Link reloadDocument to={SITE.companyPath}>{SITE.company[locale]}</Link>
        </p>
        <p className="site-footer-line">
          <span>{t('footer.owner', { name: SITE.owner[locale] })}</span>
          <span>{t('footer.registration', { no: SITE.registrationNo })}</span>
          <span>{SITE.address[locale]}</span>
        </p>
        <p className="site-footer-line">
          <Link reloadDocument to={SITE.termsPath}>{t('footer.terms')}</Link>
          <Link reloadDocument to={SITE.policyPath}>{t('footer.policy')}</Link>
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </p>
      </div>
      <ul className="site-footer-social" aria-label={t('footer.social')}>
        {SITE.socials.map(({ id, href }) => {
          const { mark: Mark, name } = MARKS[id];
          return (
            <li key={id}>
              <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} · ${t('family.newTab')}`} data-social={id}>
                <Mark />
              </a>
            </li>
          );
        })}
      </ul>
    </footer>
  );
}
