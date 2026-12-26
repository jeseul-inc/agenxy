import type { Locale } from '../i18n';
import type { CatalogPath } from './messages/catalog';
import { visual } from './messages/visuals';

export function WorkflowVisual({ path, locale }: { path: CatalogPath; locale: Locale }) {
  type Key = keyof typeof visual;
  const word = (key: Key) => visual[key][locale];
  const panels = (rows: Key[][]) => (
    <div className="decision-panels">
      {rows.map(([title, ...lines]) => (
        <div key={title}>
          <strong>{word(title)}</strong>
          {lines.map((k) => (
            <span key={k}>{word(k)}</span>
          ))}
        </div>
      ))}
    </div>
  );
  const chain = (keys: Key[]) => (
    <div className="decision-chain">
      {keys.map((k) => (
        <span key={k}>{word(k)}</span>
      ))}
    </div>
  );
  const meter = (name: string, amount: number, max: number, caption: string, threshold = false) => (
    <div key={name} className="decision-meter">
      <b>{name}</b>
      <div className="decision-track">
        <span style={{ width: (Math.abs(amount) * 100) / max + '%' }} />
        {threshold && <i style={{ left: (25 * 100) / max + '%' }} />}
      </div>
      <strong>
        {amount.toLocaleString('en-US')}
        {threshold ? '%' : ''}
      </strong>
      <small>{caption}</small>
    </div>
  );
  function diagram() {
    switch (path) {
      case '/products/agents':
        return (
          <>
            <h3>{word('roles')}</h3>
            {panels([
              ['buy', 'quote'],
              ['accounting', 'sheet'],
              ['marketing', 'copy'],
            ])}
          </>
        );
      case '/products/knowledge':
        return chain(['shirt', 'fiber', 'spec', 'ask']);
      case '/solutions/implementation':
        return panels([
          ['subscription', 'source', 'update'],
          ['setup', 'connect', 'approval'],
        ]);
      case '/solutions/customs':
        return (
          <>
            {panels([
              ['invoice', 'synthetic'],
              ['spec', 'cotton'],
            ])}
            <strong className="decision-alert">{word('conflict')}</strong>
            {chain(['fiber', 'ask'])}
          </>
        );
      case '/solutions/product-sourcing':
        return (
          <>
            <h3>{word('margin')}</h3>
            {meter('A', 29, 40, word('order'), true)}
            {meter('B', 21, 40, word('negotiate'), true)}
            {meter('C', 32, 40, word('hold'), true)}
          </>
        );
      case '/solutions/financial-reporting':
        return (
          <>
            <h3>{word('finance')}</h3>
            {meter(word('sales'), 1200, 1200, '')}
            {meter(word('cost'), -800, 1200, '')}
            {meter(word('freight'), -100, 1200, '')}
            <div className="decision-sum">
              {word('result')}
              <b>1,200 − 800 − 100 = 300</b>
            </div>
          </>
        );
      case '/solutions/sns-marketing':
        return (
          <>
            <h3>{word('calendar')}</h3>
            <div className="decision-week">
              {(['draft', 'editor', 'owner'] as const).map((key, i) => (
                <div key={key}>
                  <b>
                    {new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(Date.UTC(2026, 0, 5 + i * 2))}
                  </b>
                  <strong>{word(key)}</strong>
                </div>
              ))}
            </div>
          </>
        );
      default:
        return null;
    }
  }
  const content = diagram();
  return content && <div className={'decision-visual ' + path.split('/').pop()}>{content}</div>;
}
