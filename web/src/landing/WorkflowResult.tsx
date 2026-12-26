import { useI18n } from '../i18n';
import { home } from '../marketing/messages/home';
import { visual } from '../marketing/messages/visuals';
import type { WorkflowId } from './sections';

// Small previews of the worked examples on the corresponding solution pages.
export function WorkflowResult({ id }: { id: WorkflowId }) {
  const { locale, t } = useI18n();
  const title = { finance: home.budget, sourcing: home.margin, sns: home.release }[id];
  return (
    <figure className={'workflow-result result-' + id} key={id}>
      <figcaption>
        {t('landing.preview.example')} · {title[locale]}
      </figcaption>
      {id === 'finance' && (
        <div className="result-finance-row">
          <svg viewBox="0 0 170 68" fill="none" aria-hidden="true">
            <path d="M12 4H64M64 44H108M108 49H156" stroke="currentColor" strokeDasharray="2 3" />
            <path d="M18 4V64M64 4V44M108 44V49" stroke="currentColor" strokeWidth="19" />
            <path d="M152 49V64" stroke="var(--accent)" strokeWidth="19" />
          </svg>
          <div>
            <small>{visual.finance[locale]}</small>
            <b>1,200 − 800 − 100 = 300</b>
          </div>
        </div>
      )}
      {id === 'sourcing' && (
        <div className="result-quotes">
          <b>25%</b>
          {[29, 21, 32].map((amount, i) => (
            <div key={amount}>
              <strong>{'ABC'[i]}</strong>
              <i>
                <span style={{ width: amount * 2.5 + '%' }} />
              </i>
              <strong>{amount}%</strong>
              <small>{[visual.order, visual.negotiate, visual.hold][i][locale]}</small>
            </div>
          ))}
        </div>
      )}
      {id === 'sns' && (
        <div className="result-timeline">
          {[visual.draft, visual.editor, visual.owner].map((item, i) => (
            <div key={item.en}>
              <b>
                {new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(
                  Date.UTC(2026, 0, 5 + i * 2),
                )}
              </b>
              <span>{item[locale]}</span>
            </div>
          ))}
        </div>
      )}
    </figure>
  );
}
