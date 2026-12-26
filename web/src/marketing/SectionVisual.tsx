import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import type { CatalogPath } from './messages/catalog';
import { charts, owner, lead, plans, extra, titles } from './messages/sections';
import { CHAPTER_SLUGS } from './routes';
import { useInquiry } from './Inquiry';

export function SectionVisual({ path, index }: { path: CatalogPath; index: 0 | 1 | 2 }) {
  const { locale } = useI18n();
  const chart = charts[path]?.[index];
  if (!chart) return null;
  const org = path === '/products/agents' && index === 0;
  const variant = org
    ? 'org'
    : path === '/products/office' && index === 0
      ? 'status'
      : path === '/solutions/product-sourcing' && index === 0
        ? 'sum'
        : index === 1
          ? 'flow'
          : index === 0
            ? 'compare'
            : 'outcome';
  return (
    <div className={'section-chart ' + variant}>
      {org && (
        <>
          <strong>{owner[locale]}</strong>
          <b>{lead[locale]}</b>
        </>
      )}
      <div>
        {chart[locale].split('|').map((item, i) => (
          <span key={item}>
            <i aria-hidden="true">
              {variant === 'status'
                ? ['01', '02', '03'][i]
                : variant === 'sum'
                  ? ['', '+', '='][i]
                  : variant === 'flow'
                    ? '0' + (i + 1)
                    : null}
            </i>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export function PriceTable() {
  const { locale, t } = useI18n();
  const inquire = useInquiry();
  return (
    <div className="plan-table">
      <div>
        {plans.map(([name, price, term, features], i) => (
          <section key={name.en}>
            <h2>{name[locale]}</h2>
            <strong>{price[locale]}</strong>
            <p>{term[locale]}</p>
            <ul>
              {features[locale].split('|').map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <button
              className={'btn' + (i === 1 ? ' is-primary' : '')}
              onClick={() => inquire({ source: 'pricing', section: 'pricing_table' })}
            >
              {t('landing.pricing.cta')}
            </button>
          </section>
        ))}
      </div>
      <p>{extra[locale]}</p>
    </div>
  );
}
export function ManualIndex() {
  const { locale, t } = useI18n();
  return (
    <nav className="chapter-grid" aria-label={t('dev.docs.contents')}>
      {CHAPTER_SLUGS.map((slug, i) => (
        <Link reloadDocument to={'/docs/' + slug} key={slug}>
          <b>0{i + 1}</b>
          {titles[i][locale]}
        </Link>
      ))}
    </nav>
  );
}
