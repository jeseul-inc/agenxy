// A strip that offers the page in the reader's own language (PRD v2.1.2 S2). The address decides the
// language and nobody is moved on their own — a crawler would then see one language only. The strip
// speaks the language it offers: the one chosen on this device before, else the browser's.
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { rememberedLocale, rememberLocale, translate, useI18n, type Locale } from '../i18n';
import { ICON } from '../icons';
import { isPrivatePath, localePath } from './routes';

/** The browser's languages, in order → the first this site has. */
export function browserLocale(languages: readonly string[]): Locale | null {
  for (const tag of languages) {
    const lang = tag.toLowerCase().split('-')[0];
    if (lang === 'ko' || lang === 'en') return lang;
    if (lang === 'zh') return 'zh-CN';
  }
  return null;
}

export function LocaleHint() {
  const { locale } = useI18n();
  const { pathname } = useLocation();
  const [offer, setOffer] = useState<Locale | null>(() => rememberedLocale() ?? browserLocale(navigator.languages ?? []));
  if (!offer || offer === locale || isPrivatePath(pathname)) return null;
  return (
    <aside className="locale-hint" lang={offer} data-testid="locale-hint">
      <span>{translate(offer, 'locale.hint')}</span>
      <a href={localePath(pathname, offer)} hrefLang={offer} onClick={() => rememberLocale(offer)}>
        {translate(offer, 'locale.hint.go')}
      </a>
      <button
        type="button"
        aria-label={translate(offer, 'locale.hint.close')}
        onClick={() => {
          // closing it says this language is fine — not asked again on this device
          rememberLocale(locale);
          setOffer(null);
        }}
      >
        <ICON.close size={16} aria-hidden="true" />
      </button>
    </aside>
  );
}
