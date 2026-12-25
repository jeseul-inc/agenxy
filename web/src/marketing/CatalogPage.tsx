import { scenarios, preview } from './messages/scenarios';
import { selectContent } from './analytics';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { catalog, type CatalogPath } from './messages/catalog';
import { SitePage } from './SiteHeader';
import { useInquiry } from './Inquiry';
import office from '../../../assets/office/frames/style-light.png';
import evening from '../../../assets/office/frames/style-evening.png';

export function CatalogPage({ path }: { path: CatalogPath }) {
  const { locale, t } = useI18n();
  const inquire = useInquiry();
  const [name, summary, detail] = catalog[path][locale];
  const example = scenarios[path];
  const related = example.next;
  const showOffice = path === '/products/office' || path === '/manual';
  return (
    <SitePage>
      <main className="catalog-page" key={path}>
        <nav className="catalog-trail">
          <Link reloadDocument to="/">
            agenxy
          </Link>{' '}
          / <span aria-current="page">{name}</span>
        </nav>
        <div className="catalog-intro">
          <article>
            <h1>{name}</h1>
            <p className="catalog-summary">{summary}</p>
            <p>{detail}</p>
          </article>
          {showOffice && (
            <figure>
              <picture>
                <source media="(prefers-color-scheme: dark)" srcSet={evening} />
                <img width="640" height="480" src={office} alt={catalog['/products/office'][locale][0]} />
              </picture>
              <figcaption>{preview[locale]}</figcaption>
            </figure>
          )}
        </div>
        <section className="catalog-example">
          <h2>{example.heading[locale]}</h2>
          <ol>
            {example.rows.map((row, index) => {
              const [title, body] = row[locale].split(' | ');
              return (
                <li key={index}>
                  <strong>{title}</strong>
                  <p>{body}</p>
                </li>
              );
            })}
          </ol>
        </section>
        <details
          className="catalog-question"
          onToggle={(e) => {
            if (e.currentTarget.open) selectContent('faq', 'faq', path.split('/').pop()!.replaceAll('-', '_') + '_scope');
          }}
        >
          <summary>{example.question[locale]}</summary>
          <p>{example.answer[locale]}</p>
        </details>
        <div className="landing-ctas">
          {path === '/open-source' ? (
            <a href="https://github.com/jeseul-inc/agenxy" className="btn is-primary">
              GitHub
            </a>
          ) : (
            <button
              className="btn is-primary"
              onClick={() =>
                inquire({
                  source: path === '/pricing' ? 'pricing' : 'landing_start',
                  section: path === '/pricing' ? 'pricing_table' : 'detail',
                })
              }
            >
              {path === '/pricing' ? t('landing.pricing.cta') : t('landing.cta.demo')}
            </button>
          )}
          <Link reloadDocument className="btn" to={related}>
            {related === '/docs/getting-started' ? t('dev.docs') : catalog[related][locale][0]}
          </Link>
        </div>
      </main>
    </SitePage>
  );
}
