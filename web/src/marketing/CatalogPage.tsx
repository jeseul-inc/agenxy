import { headings } from './messages/visuals';
import { WorkflowVisual } from './WorkflowVisual';
import { stories, labels } from './messages/stories';
import { ManualIndex, PriceTable, SectionVisual } from './SectionVisual';
import { platforms } from './messages/sections';
import { scenarios } from './messages/scenarios';
import { questionPreview } from './questionPreview';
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
  const [name, summary] = catalog[path][locale];
  const example = scenarios[path];
  const related = example.next;
  const showOffice = path === '/products/office';
  const [audience, problem, approach, value, check] = stories[path][locale];
  const [who, measure, next] = labels[locale];
  const [why, how, results] = headings[path].map((title) => title[locale]);
  const visual = <WorkflowVisual path={path} locale={locale} />;
  const pricing = path === '/pricing';
  return (
    <SitePage>
      <main className="catalog-page" key={path}>
        <nav className="catalog-trail">
          <Link reloadDocument to="/">
            agenxy
          </Link>{' '}
          / <span aria-current="page">{name}</span>
        </nav>
        <div className={'catalog-intro' + (showOffice ? ' office-hero' : pricing ? ' pricing-hero' : '')}>
          <article>
            <h1>{name}</h1>
            {!pricing && <p className="catalog-summary">{summary}</p>}
            {showOffice && (
              <ul className="platforms">
                {platforms.map((p) => (
                  <li key={p.en}>{p[locale]}</li>
                ))}
              </ul>
            )}
            {!pricing && (
              <p className="catalog-audience">
                <b>{who}</b>
                {audience}
              </p>
            )}
          </article>
          {showOffice && (
            <figure>
              <picture>
                <source media="(prefers-color-scheme: dark)" srcSet={evening} />
                <img width="1600" height="1360" src={office} alt={catalog['/products/office'][locale][0]} />
              </picture>
            </figure>
          )}
        </div>
        {pricing && <PriceTable />}
        {path === '/manual' && <ManualIndex />}
        <section className="story-section">
          <div>
            <h2>{why}</h2>
            {pricing && <p className="catalog-audience">{audience}</p>}
          </div>
          <div>
            <p>{problem}</p>
            <SectionVisual path={path} index={0} />
          </div>
        </section>
        <section className="story-section">
          <h2>{how}</h2>
          <div>
            <p>{approach}</p>
            <SectionVisual path={path} index={1} />
          </div>
        </section>
        <section className="catalog-example">
          <h2>{example.heading[locale]}</h2>
          {visual}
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
        <section className="story-section">
          <h2>{results}</h2>
          <div>
            <p>{value}</p>
            <SectionVisual path={path} index={2} />
            <p className="catalog-check">
              <strong>{measure}</strong>
              {check}
            </p>
          </div>
        </section>
        <details
          {...questionPreview}
          className="catalog-question"
          onToggle={(e) => {
            if (e.currentTarget.open && !e.currentTarget.dataset.preview)
              selectContent('faq', 'faq', path.split('/').pop()!.replaceAll('-', '_') + '_scope');
          }}
        >
          <summary>{example.question[locale]}</summary>
          <p>{example.answer[locale]}</p>
        </details>
        <section className="catalog-next">
          <h2>{next}</h2>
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
              {related === '/docs/getting-started' ? catalog['/manual'][locale][0] : catalog[related][locale][0]}
            </Link>
          </div>
        </section>
      </main>
    </SitePage>
  );
}
