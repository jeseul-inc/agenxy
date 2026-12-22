// The questions between the landing's last section and the footer (PRD v2.1.2 §3.1 ⑤): plain page flow
// after the pinned stage, every answer in the HTML and open — nothing to click before it can be read.
import { useI18n } from '../i18n';
import { FAQ } from './messages/faq';

export function Faq() {
  const { t, locale } = useI18n();
  return (
    <section className="landing-faq" id="faq" aria-labelledby="landing-faq-title" data-testid="landing-faq">
      <h2 id="landing-faq-title" className="landing-title">
        {t('landing.faq.title')}
      </h2>
      <div className="landing-faq-list">
        {FAQ[locale].map((f) => (
          <div key={f.id} className="landing-faq-item">
            <h3>{f.q}</h3>
            <p>{f.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
