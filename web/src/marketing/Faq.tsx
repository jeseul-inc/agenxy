import { questionPreview } from './questionPreview';
import { selectContent } from '../marketing/analytics';
// The questions between the landing's last section and the footer (PRD v2.1.2 §3.1 ⑤): plain page flow
// after the pinned stage. Each answer is folded under its question (the owner, 2026-12-24) in a native
// <details>: it opens without JavaScript, and the text is in the HTML for a crawler either way.
import { useI18n } from '../i18n';
import { home } from './messages/home';
import { FAQ } from './messages/faq';

export function Faq() {
  const { t, locale } = useI18n();
  return (
    <section className="landing-faq" id="faq" aria-labelledby="landing-faq-title" data-testid="landing-faq">
      <div>
        <h2 id="landing-faq-title" className="landing-title">
          {t('landing.faq.title')}
        </h2>
        <p>{home.faqLead[locale]}</p>
      </div>
      <div className="landing-faq-list">
        {FAQ[locale].map((f) => (
          <details
            {...questionPreview}
            onToggle={(e) => {
              if (e.currentTarget.open && !e.currentTarget.dataset.preview) selectContent('faq', 'faq', f.id);
            }}
            key={f.id}
            className="landing-faq-item"
          >
            <summary>
              <h3>{f.q}</h3>
            </summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
