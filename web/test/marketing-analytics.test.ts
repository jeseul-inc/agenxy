import { afterEach, expect, it, vi } from 'vitest';
import { inquiryEvent, selectContent } from '../src/marketing/analytics';
import { fillTemplate } from '../src/marketing/seo/head';
import { marketingGtm } from '../vite.config';

afterEach(() => {
  vi.unstubAllGlobals();
  history.replaceState(null, '', '/');
});

it('retains CTA attribution on success without the URL query or form fields', () => {
  const send = vi.fn();
  vi.stubGlobal('gtag', send);
  history.replaceState(null, '', '/en/pricing?name=private');
  inquiryEvent({ source:'pricing', section:'pricing_table' });
  inquiryEvent({ source:'pricing', section:'pricing_table' }, true);
  expect(send.mock.calls.map(call => call[1])).toEqual(['click_cta', 'generate_lead']);
  expect(send.mock.calls[1][2]).toMatchObject({ page_id:'pricing', locale:'en', section:'modal', cta_section:'pricing_table', offer_id:'implementation_3m' });
  expect(JSON.stringify(send.mock.calls)).not.toContain('private');
});

it('keeps the container and behavior events off private pages', () => {
  const send = vi.fn();
  vi.stubGlobal('gtag', send);
  history.replaceState(null, '', '/login');
  selectContent('faq', 'faq', 'test');
  expect(send).not.toHaveBeenCalled();
  const template = '<html lang="ko"><head>' + marketingGtm() + '<title>agenxy</title></head><div id="root"></div></html>';
  expect(fillTemplate(template, { locale:'ko', head:'<meta name="robots" content="noindex" />' })).not.toContain('googletagmanager');
});
