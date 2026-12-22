// The 404 page (PRD v2.1.2 §3.1 ②): an address this site does not have is answered with a real 404 and
// this page, in the address's language — not with the landing.
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { SitePage } from './SiteHeader';

export function NotFound() {
  const { t } = useI18n();
  return (
    <SitePage className="site-auth-page">
      <main className="auth-page site-auth">
        <div className="auth-card" data-testid="site-not-found">
          <h1>{t('notFound.title')}</h1>
          <p>{t('notFound.body')}</p>
          <Link className="btn is-primary is-block" to="/">
            {t('notFound.home')}
          </Link>
        </div>
      </main>
    </SitePage>
  );
}
