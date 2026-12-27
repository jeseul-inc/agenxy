import { useState } from 'react';
import { ICON } from '../icons';
import type { Locale } from '../i18n';
import type { CatalogPath } from './messages/catalog';
import { visual } from './messages/visuals';
import { interactions } from './messages/sections';

type Key = keyof typeof visual;
type Props = { locale: Locale };
function Sourcing({ locale }: Props) {
  const [goal, setGoal] = useState(25);
  return (
    <>
      <label className="margin-goal">
        <strong>{interactions.threshold[locale]}</strong>
        <strong className="goal-value" aria-hidden="true">{goal}%</strong>
        <input
          type="range"
          aria-label={interactions.threshold[locale]}
          min="15"
          max="35"
          value={goal}
          aria-valuetext={goal + '%'}
          onChange={(e) => setGoal(Number(e.currentTarget.value))}
        />
      </label>
      <div aria-live="polite">
        {[29, 21, 32].map((amount, i) => {
          const state = i === 2 ? 'hold' : amount >= goal ? 'order' : 'negotiate';
          return (
            <div key={i} className={'decision-meter ' + state}>
              <b>{'ABC'[i]}</b>
              <div className="decision-track" aria-hidden="true">
                <span style={{ width: amount * 2.5 + '%' }} />
                <i style={{ left: goal * 2.5 + '%' }} />
              </div>
              <strong>{amount}%</strong>
              <small>{visual[state][locale]}</small>
            </div>
          );
        })}
      </div>
      <button className="viz-reset" onClick={() => setGoal(25)}>
        <ICON.reset size={15} />
        {visual.margin[locale]}
      </button>
    </>
  );
}

function Waterfall({ locale }: Props) {
  const [include, setInclude] = useState(true);
  const profit = include ? 300 : 400;
  const series = [
    [visual.sales[locale], 1200, 0, '1,200'],
    [visual.cost[locale], 800, 400, '−800'],
    [visual.freight[locale], include ? 100 : 0, profit, include ? '−100' : '0'],
    [include ? visual.result[locale] : interactions.before[locale], profit, 0, String(profit)],
  ] as const;
  return (
    <>
      <div className="viz-heading">
        <h3>{visual.finance[locale]}</h3>
        <label>
          <input type="checkbox" checked={include} onChange={(e) => setInclude(e.currentTarget.checked)} />
          {interactions.include[locale]}
        </label>
      </div>
      <div className="waterfall">
        {series.map(([name, value, start, label], i) => (
          <div key={i}>
            <div>
              <i style={{ bottom: start / 12 + '%', height: value / 12 + '%' }}>
                <strong>{label}</strong>
              </i>
            </div>
            <span>{name}</span>
          </div>
        ))}
      </div>
      <output className="decision-sum" aria-live="polite">
        {series[3][0]}
        <b>{include ? '1,200 − 800 − 100 = 300' : '1,200 − 800 = 400'}</b>
      </output>
    </>
  );
}

function LaunchWeek({ locale }: Props) {
  const [active, setActive] = useState(0);
  const labels = ['draft', 'editor', 'owner'] as const;
  return (
    <>
      <h3>{visual.calendar[locale]}</h3>
      <div className="launch-week" role="group" aria-label={visual.calendar[locale]}>
        {labels.map((key, i) => (
          <button key={key} aria-pressed={active === i} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setActive(i); }} onClick={() => setActive(i)}>
            <b>
              {new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(
                Date.UTC(2026, 0, 5 + i * 2),
              )}
            </b>
            {visual[key][locale]}
          </button>
        ))}
      </div>
      <output key={active}>{interactions.days[active][locale]}</output>
    </>
  );
}

export function WorkflowVisual({ path, locale }: { path: CatalogPath; locale: Locale }) {
  const word = (key: Key) => visual[key][locale];
  function diagram() {
    switch (path) {
      case '/products/agents':
        return (
          <>
            <h3>{word('roles')}</h3>
            <dl className="deliverables">
              {(
                [
                  ['buy', 'quote'],
                  ['accounting', 'sheet'],
                  ['marketing', 'copy'],
                ] as const
              ).map(([job, task]) => (
                <div key={job}>
                  <dt>{word(job)}</dt>
                  <dd>{word(task)}</dd>
                </div>
              ))}
            </dl>
          </>
        );
      case '/products/knowledge':
        return (
          <div className="evidence-chain">
            {(['shirt', 'fiber', 'spec', 'ask'] as const).map((key, i) => {
              const Symbol = [ICON.commerce, ICON.tag, ICON.artifacts, ICON.chat][i];
              return (
                <div key={key}>
                  <Symbol size={26} />
                  {word(key)}
                </div>
              );
            })}
          </div>
        );
      case '/solutions/implementation':
        return (
          <dl className="deliverables">
            {(
              [
                ['subscription', 'source', 'update'],
                ['setup', 'connect', 'approval'],
              ] as const
            ).map(([title, first, second]) => (
              <div key={title}>
                <dt>{word(title)}</dt>
                <dd>{word(first)}</dd>
                <dd>{word(second)}</dd>
              </div>
            ))}
          </dl>
        );
      case '/solutions/customs':
        return (
          <>
            <div className="paper-match">
              {(
                [
                  ['invoice', 'synthetic'],
                  ['spec', 'cotton'],
                ] as const
              ).map(([doc, material]) => (
                <div key={doc}>
                  <ICON.artifacts size={21} />
                  <b>{word(doc)}</b>
                  <span>{word(material)}</span>
                </div>
              ))}
            </div>
            <div className="discrepancy">
              <ICON.explore size={22} />
              <strong>{word('conflict')}</strong>
              <span>
                {word('fiber')} · {word('ask')}
              </span>
            </div>
          </>
        );
      case '/solutions/product-sourcing':
        return <Sourcing locale={locale} />;
      case '/solutions/financial-reporting':
        return <Waterfall locale={locale} />;
      case '/solutions/sns-marketing':
        return <LaunchWeek locale={locale} />;
      default:
        return null;
    }
  }
  const content = diagram();
  return content && <div className={'decision-visual ' + path.split('/').pop()}>{content}</div>;
}
