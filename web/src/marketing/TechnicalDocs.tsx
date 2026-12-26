import { useI18n } from '../i18n';
import { SitePage } from './SiteHeader';
import { steps } from './messages/sections';
import { PAGE_WORDS } from './messages/seo';

export function TechnicalDocs() {
  const { locale, t } = useI18n();
  return (
    <SitePage className="dev-page-frame">
      <div className="dev-page">
        <aside className="dev-side">
          <p className="dev-side-title">Python · v2</p>
          <nav aria-label={t('dev.docs.contents')}>
            <ol className="dev-toc">
              {steps.map(([title], i) => (
                <li key={title.en}>
                  <a href={'#step-' + i}>
                    {i + 1}. {title[locale]}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
        <main className="dev-main">
          <article className="panel dev-doc technical">
            <h1>{t('dev.docs')}</h1>
            <p>{PAGE_WORDS[locale]['/developers'].description}</p>
            <a href="https://github.com/jeseul-inc/agenxy/tree/main/python">GitHub python/README.md</a>
            {steps.map(([title, body, code], i) => (
              <section key={title.en} id={'step-' + i}>
                <h2>{title[locale]}</h2>
                <p>{body[locale]}</p>
                <pre dir="ltr">
                  <code>{code}</code>
                </pre>
              </section>
            ))}
          </article>
        </main>
      </div>
    </SitePage>
  );
}
