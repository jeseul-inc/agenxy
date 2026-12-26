import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { ICON } from '../icons';
import type { CatalogPath } from './messages/catalog';
import { charts, owner, lead, plans, extra, titles, interactions } from './messages/sections';
import { CHAPTER_SLUGS } from './routes';
import { useInquiry } from './Inquiry';

const roles = [ICON.commerce, ICON.report, ICON.draft];
function Organization({ items }: { items: string[] }) {
  const { locale } = useI18n();
  const [active, setActive] = useState(0);
  return (
    <div className="section-chart org">
      <strong>
        <ICON.owner size={20} />
        {owner[locale]}
      </strong>
      <b>
        <ICON.org size={20} />
        {lead[locale]}
      </b>
      <svg viewBox="0 0 600 66" preserveAspectRatio="none" aria-hidden="true">
        {items.map((item, i) => (
          <path
            key={item}
            className={active === i ? 'selected' : ''}
            d={`M300 0 C300 36 ${100 + i * 200} 22 ${100 + i * 200} 66`}
          />
        ))}
      </svg>
      <div role="group" aria-label={interactions.role[locale]}>
        {items.map((item, i) => {
          const Symbol = roles[i];
          return (
            <button
              key={item}
              aria-pressed={active === i}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setActive(i);
              }}
              onClick={() => setActive(i)}
            >
              <Symbol size={26} />
              <span>{item}</span>
            </button>
          );
        })}
      </div>
      <small>{interactions.role[locale]}</small>
      <output aria-live="polite" key={active}>
        {interactions.assignments[active][locale]}
      </output>
    </div>
  );
}

const connections: Partial<Record<CatalogPath, number>> = {
  '/products/knowledge': 0,
  '/solutions/customs': 0,
  '/solutions/sns-marketing': 1,
};
const signals: Partial<Record<CatalogPath, typeof roles>> = {
  '/products/office': [ICON.system, ICON.office, ICON.locked],
  '/products/agents': roles,
  '/products/knowledge': [ICON.commerce, ICON.tag, ICON.artifacts],
  '/solutions/customs': [ICON.commerce, ICON.today, ICON.explore],
  '/solutions/implementation': [ICON.explore, ICON.workflows, ICON.done],
  '/solutions/product-sourcing': [ICON.subscription, ICON.logistics, ICON.report],
  '/solutions/financial-reporting': [ICON.code, ICON.logistics, ICON.report],
  '/solutions/sns-marketing': [ICON.calendar, ICON.draft, ICON.schedule],
  '/pricing': [ICON.report, ICON.artifacts, ICON.connections, ICON.owner],
};

export function SectionVisual({ path, index }: { path: CatalogPath; index: 0 | 1 | 2 }) {
  const { locale } = useI18n();
  const chart = charts[path]?.[index];
  if (!chart) return null;
  const items = chart[locale].split('|');
  if (path === '/products/agents' && index === 0) return <Organization items={items} />;
  if (path === '/products/office' && index === 0)
    return (
      <div className="section-chart operations">
        {items.map((item, i) => {
          const Symbol = [ICON.done, ICON.report, ICON.schedule][i];
          return (
            <div key={item}>
              <div>
                <svg viewBox="0 0 80 80" aria-hidden="true">
                  <circle cx="40" cy="40" r="34" />
                  <circle cx="40" cy="40" r="34" pathLength="100" strokeDasharray={['100 0', '56 44', '1 6'][i]} />
                </svg>
                <Symbol size={24} />
              </div>
              {item}
            </div>
          );
        })}
      </div>
    );
  if (connections[path] === index) {
    const split = path === '/solutions/sns-marketing';
    const Symbol = split ? ICON.draft : path === '/solutions/customs' ? ICON.explore : ICON.connections;
    const inputs = split ? items.slice(1) : items.slice(0, 2);
    return (
      <div className={'section-chart junction' + (split ? ' split' : '')}>
        <div>
          {inputs.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
        <svg viewBox="0 0 160 120" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 22 C70 22 38 60 100 60 H160" />
          <path d="M0 98 C70 98 38 60 100 60" />
        </svg>
        <strong>
          <Symbol size={24} />
          {split ? items[0] : items[2]}
        </strong>
      </div>
    );
  }
  if (index === 0 && path === '/solutions/product-sourcing')
    return (
      <div className="section-chart formula">
        {items.map((item, i) => {
          const Symbol = [ICON.commerce, ICON.logistics, ICON.report][i];
          return (
            <div key={item}>
              <Symbol size={29} />
              {item}
            </div>
          );
        })}
      </div>
    );
  const timeline =
    index === 1 ||
    (index === 2 && ['/products/office', '/solutions/implementation', '/solutions/customs'].includes(path));
  if (timeline)
    return (
      <div className="section-chart route-line">
        {items.map((item, i) => {
          const Symbol =
            (path === '/products/office' && index === 1
              ? [ICON.ask, ICON.draft, ICON.check]
              : index === 2 && path !== '/products/office'
                ? [ICON.artifacts, ICON.person, ICON.done]
                : signals[path])?.[i] ?? ICON.check;
          return (
            <div key={item}>
              <b>
                <Symbol size={21} />
              </b>
              {item}
            </div>
          );
        })}
      </div>
    );
  return (
    <div className="section-chart register">
      {items.map((item, i) => {
        const [label, value] = item.split(' · ');
        return (
          <div key={item}>
            <i>{String(i + 1).padStart(2, '0')}</i>
            <strong>{label}</strong>
            {value && (
              <>
                <em />
                <span>{value}</span>
              </>
            )}
          </div>
        );
      })}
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
            <button
              className={'btn' + (i === 1 ? ' is-primary' : '')}
              onClick={() => inquire({ source: 'pricing', section: 'pricing_table' })}
            >
              {t('landing.pricing.cta')}
            </button>
            {features.map(([heading, ...items]) => (
              <div key={heading.en}>
                <h3>{heading[locale]}</h3>
                <ul>
                  {items.map((item) => (
                    <li key={item.en}>{item[locale]}</li>
                  ))}
                </ul>
              </div>
            ))}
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
