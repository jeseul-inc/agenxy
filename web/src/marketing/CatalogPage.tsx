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
  const related = path === '/pricing' ? '/solutions/implementation'
    : path.startsWith('/products/') ? '/solutions/product-sourcing' : '/products/office';
  const showOffice = path === '/products/office' || path === '/manual';
  return (
    <SitePage>
      <main className="catalog-page" key={path}>
        <article>
          <h1>{name}</h1>
          <p className="catalog-summary">{summary}</p>
          <p>{detail}</p>
          <div className="landing-ctas">
            {path === '/open-source' ? (
              <a href="https://github.com/jeseul-inc/agenxy" className="btn is-primary">GitHub</a>
            ) : (
              <button className="btn is-primary" onClick={() => inquire({
                source: path === '/pricing' ? 'pricing' : 'landing_start',
                section: path === '/pricing' ? 'pricing_table' : 'detail',
              })}>{path === '/pricing' ? t('landing.pricing.cta') : t('landing.cta.demo')}</button>
            )}
            <Link reloadDocument className="btn" to={related}>{catalog[related][locale][0]}</Link>
          </div>
        </article>
        {showOffice && (
          <picture>
            <source media="(prefers-color-scheme: dark)" srcSet={evening} />
            <img width="640" height="480" src={office} alt={catalog['/products/office'][locale][0]} />
          </picture>
        )}
      </main>
    </SitePage>
  );
}
