// `/terms` on the marketing site — the terms of use (2026-12-05). Laid out like the privacy policy
// (Policy.tsx: same top bar, panel, contents and compact footer); the text is messages/terms.ts —
// Korean is authoritative, en · zh-CN say so at the top. Draft pending legal review — tracked in
// docs/operations/website-deployment.md, never shown on the page.
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { SITE } from './messages/site';
import { termsFor } from './messages/terms';
import { Block } from './Policy';
import { SitePage } from './SiteHeader';

const anchor = (id: string) => `terms-${id}`;

export function Terms() {
  const { t, locale } = useI18n();
  const terms = termsFor(locale);
  return (
    <SitePage className="site-policy-page">
      <main className="site-policy">
        <article className="panel" lang={locale} data-testid="site-terms">
          <h1>{t('terms.title')}</h1>
          <p className="site-policy-meta">{t('policy.effective', { date: SITE.termsEffective })}</p>
          {locale !== 'ko' && <p className="site-policy-prevails">{t('terms.prevails')}</p>}
          <p className="site-policy-intro">{terms.intro}</p>
          <nav className="site-policy-toc" aria-label={t('policy.contents')}>
            <ol>
              {terms.articles.map((a) => (
                <li key={a.id}>
                  <a href={`#${anchor(a.id)}`}>{a.title}</a>
                </li>
              ))}
            </ol>
          </nav>
          {terms.articles.map((a) => (
            <section key={a.id} id={anchor(a.id)} aria-labelledby={`${anchor(a.id)}-title`}>
              <h2 id={`${anchor(a.id)}-title`}>{a.title}</h2>
              {a.blocks.map((b, i) => (
                <Block key={i} block={b} />
              ))}
            </section>
          ))}
          <p className="site-policy-closing">{terms.closing}</p>
          <div className="site-policy-foot">
            <Link reloadDocument to="/">{t('policy.back')}</Link>
          </div>
        </article>
      </main>
    </SitePage>
  );
}
