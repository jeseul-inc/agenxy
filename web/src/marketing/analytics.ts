import { PUBLIC_PATHS, splitLocale } from './routes';
import { analyticsLabels } from './messages/catalog';
import type { OpenRequest } from './Inquiry';

function page(path: string) {
  const [, group, slug] = path.split('/');
  const page_type = !group ? 'home' : group === 'products' ? 'product' : group === 'solutions' ? 'solution'
    : ['terms', 'privacy'].includes(group) ? 'legal' : ['pricing', 'company'].includes(group) ? group : 'developer';
  return { page_type, page_id: (group === 'docs' && slug ? 'docs_' + slug : slug || group || 'home').replaceAll('-', '_') };
}

function send(event: 'select_content' | 'click_nav' | 'click_cta' | 'generate_lead', section: string, fields: Record<string,string>) {
  const { locale, path } = splitLocale(window.location.pathname);
  if (!PUBLIC_PATHS.includes(path)) return;
  const { gtag } = window as Window & { gtag?: (...args: unknown[]) => void };
  try {
    gtag?.('event', event, { ...page(path), locale, section, label: analyticsLabels[event], ...fields });
  } catch {
    // Analytics must never interrupt a visitor's inquiry.
  }
}

export function selectContent(section: string, content_type: string, content_id: string, group = section) {
  send('select_content', section, { content_type, content_id, ui_content_group: group });
}

export function inquiryEvent(request: OpenRequest, success = false) {
  const section = request.section ?? ({site_header:'gnb', landing_hero:'hero', pricing:'pricing_table',
    landing_start:'final_cta', demo_login:'login', demo_app:'demo'})[request.source];
  const group = section === 'pricing_table' ? 'pricing_plans' : section;
  const offer: Record<string, string> = request.section === 'pricing_table' ? {
    offer_id: 'implementation_3m', offer_category: 'implementation', offer_audience: 'business',
    offer_billing: 'project', offer_variant: 'three_months',
  } : {};
  const cta_id = 'request_consultation';
  if (success) send('generate_lead', 'modal', { form_name:'inquiry', lead_type:'consultation_demo',
    cta_id, cta_section:section, cta_content:group, ...offer });
  else send('click_cta', section, { cta_id, cta_type:'consultation', ui_content_group:group, ...offer });
}

export function observeNavigation() {
  function capture({ target }: MouseEvent) {
    if (!(target instanceof Element)) return;
    if (target.closest('[data-testid="header-login"]')) {
      send('click_cta', 'gnb', { label:analyticsLabels.login, cta_id:'open_login', cta_type:'login', ui_content_group:'account' });
      return;
    }
    const a = target.closest('a');
    if (!a || !a.href || a.getAttribute('href')?.startsWith('#')) return;
    const url = new URL(a.href);
    const section = a.closest('header') ? 'gnb' : a.closest('footer') ? 'footer' : 'detail';
    if (url.origin === 'https://github.com' && /^\/jeseul-inc\/agenxy(\/|$)/.test(url.pathname)) {
      send('click_nav', section, { nav_type:'github', link_url:'https://github.com/jeseul-inc/agenxy' });
    } else if (url.origin === location.origin) {
      const { path } = splitLocale(url.pathname);
      if (path !== '/docs' && !PUBLIC_PATHS.includes(path)) return;
      const group = a.closest<HTMLElement>('[data-group]')?.dataset.group;
      selectContent(section, 'menu', page(path).page_id, group ? group + '_menu' : section);
    }
  }
  document.addEventListener('click', capture, true);
  return () => document.removeEventListener('click', capture, true);
}
