// The marketing site's pages (decision 62, PRD §3.6): the login router (a plain form: company code
// + ID → POST /api/login/route, no password, the code remembered), its neutral /login/help, the
// demo login (one company registration number + ID + password form posted to the site’s own
// server, ?u= prefill) and the request modal it opens (requests, source, the company registration
// number, the demo-usage consent, validation, submission,
// success and error states), the privacy placeholder, and the marketing build's entry.
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SITE } from '../src/marketing/messages/site';
import { marketingMessages } from '../src/marketing/messages';
import { MemoryRouter } from 'react-router-dom';
import { I18nProvider, type Locale } from '../src/i18n';
import { MarketingApp } from '../src/marketing/MarketingApp';
import { resetSiteConfig } from '../src/marketing/siteApi';

// the 3D chunk is not loaded in jsdom
vi.mock('../src/landing/MascotCanvas', () => ({ default: () => null }));

type Call = { url: string; body: Record<string, unknown> | null };

/** The marketing Worker, faked: config, form token and requests. */
function stubSite(opts: { inquiry?: (b: Record<string, unknown>) => Response } = {}) {
  const calls: Call[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : null;
      calls.push({ url, body });
      if (url === '/api/config') return new Response(JSON.stringify({ consent_version: 'v1', turnstile: { enabled: false, site_key: '' } }));
      if (url === '/api/form-token') return new Response(JSON.stringify({ token: '123.abc' }));
      if (url === '/api/inquiry') return opts.inquiry?.(body!) ?? new Response(JSON.stringify({ ok: true }));
      return new Response('{}', { status: 404 });
    }),
  );
  return calls;
}

function site(path: string, locale: Locale = 'ko') {
  return render(
    <I18nProvider locale={locale}>
      <MemoryRouter initialEntries={[path]}>
        <MarketingApp />
      </MemoryRouter>
    </I18nProvider>,
  );
}

beforeEach(() => {
  resetSiteConfig();
  localStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('the login router (/login)', () => {
  it('a plain form posting the company code alone to /api/login/route (2026-12-22) — works without JS, no ID, no password', () => {
    stubSite();
    site('/login');
    const form = screen.getByTestId('router-form') as HTMLFormElement;
    expect(form.getAttribute('method')).toBe('post');
    expect(form.getAttribute('action')).toBe('/api/login/route');
    expect((screen.getByLabelText(/회사 코드/) as HTMLInputElement).name).toBe('code');
    expect([...form.querySelectorAll('input')].map((i) => i.name)).toEqual(['code']);
    expect(screen.getByText('사무실을 만들 때 받은 회사 코드예요.')).toBeTruthy();
    expect(screen.getByText('회사 코드를 모르세요? 사무실을 만든 담당자에게 물어봐 주세요.')).toBeTruthy();
    expect(form.querySelector('input[type="password"]')).toBeNull();
    expect(screen.getByRole('button', { name: '다음' })).toBeTruthy();
  });

  it('remembers the company code on this device (local storage, not a cookie)', () => {
    stubSite();
    site('/login');
    fireEvent.change(screen.getByLabelText(/회사 코드/), { target: { value: ' MOA ' } });
    const form = screen.getByTestId('router-form') as HTMLFormElement;
    form.addEventListener('submit', (e) => e.preventDefault()); // jsdom cannot navigate
    fireEvent.submit(form);
    expect(localStorage.getItem('solosquad.companyCode')).toBe('moa');
    cleanup();
    site('/login');
    expect((screen.getByLabelText(/회사 코드/) as HTMLInputElement).value).toBe('moa');
  });

  it('/login/help: the one neutral page — says nothing does not exist, back to the form, the demo login', () => {
    stubSite();
    site('/login/help');
    const page = screen.getByTestId('router-help');
    expect(within(page).getByRole('heading', { name: '회사 서버 주소를 확인해 주세요' })).toBeTruthy();
    expect(page.textContent).not.toMatch(/없는|존재|등록되지|not found|does not exist|unknown/i);
    expect(within(page).getByRole('link', { name: '다시 입력하기' }).getAttribute('href')).toBe('/login');
    expect(within(page).getByRole('link', { name: '데모 로그인' }).getAttribute('href')).toBe('/demo');
  });

  it('three languages', () => {
    stubSite();
    site('/login', 'en');
    expect(screen.getByLabelText(/Company code/)).toBeTruthy();
    cleanup();
    site('/login', 'zh-CN');
    expect(screen.getByLabelText(/公司代码/)).toBeTruthy();
    expect(screen.getByText('搭建办公室时收到的公司代码。')).toBeTruthy();
  });
});

describe('the demo login (/demo)', () => {
  it('one plain form — email + password (2026-12-07: no number, no country, no sub text) — posted to this site’s demo login (works without JS)', async () => {
    const calls = stubSite();
    site('/demo');
    const form = screen.getByTestId('demo-form') as HTMLFormElement;
    expect(form.getAttribute('action')).toBe('/api/demo/login');
    expect(form.method).toBe('post');
    expect(within(form).getByRole('button', { name: '데모 시작하기' })).toHaveProperty('disabled', false);
    expect([...form.querySelectorAll('input')].map((i) => i.name)).toEqual(['username', 'password']);
    expect(form.querySelector('select')).toBeNull();
    const email = within(form).getByLabelText('이메일') as HTMLInputElement;
    expect(email.name).toBe('username');
    expect(email.placeholder).toBe('name@company.com');
    expect(email.closest('label')!.querySelector('small')).toBeNull();
    expect(within(form).getByLabelText('비밀번호')).toHaveProperty('name', 'password');
    expect(within(form).queryByLabelText(/등록번호|아이디/)).toBeNull();
    expect(screen.getByText('데모는 예시 데이터로 움직여요.')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
    // nothing to ask the site before the form works
    expect(calls).toEqual([]);
  });

  it('a password is English letters and numbers only (2026-12-21): Korean typed by mistake is said at once and stops the form', () => {
    stubSite();
    site('/demo');
    const form = screen.getByTestId('demo-form') as HTMLFormElement;
    const password = within(form).getByLabelText('비밀번호') as HTMLInputElement;
    fireEvent.change(password, { target: { value: 'ㅂㅕㄷㄷㅜ5678' } });
    expect(screen.getByTestId('demo-password-ascii').textContent).toBe('비밀번호는 영문·숫자로만 입력해요. 한/영 키를 확인해 주세요.');
    expect(password.getAttribute('aria-invalid')).toBe('true');
    expect(password.validity.valid).toBe(false);
    fireEvent.change(password, { target: { value: 'queen5678' } });
    expect(screen.queryByTestId('demo-password-ascii')).toBeNull();
    expect(password.validity.valid).toBe(true);
    expect(password.getAttribute('aria-invalid')).toBeNull();
  });

  it('?error=1 (every failure the same): one sentence, no hint at which field was wrong', () => {
    stubSite();
    site('/demo?error=1&u=samsungDemo');
    expect(screen.getByRole('alert').textContent).toBe('이메일과 비밀번호를 다시 확인해 주세요. 데모 기간이 끝났다면 담당자에게 알려 주세요.');
    expect((screen.getByLabelText('이메일') as HTMLInputElement).value).toBe('samsungDemo');
  });

  it('?u= fills the email (the router sends the code demo here)', () => {
    stubSite();
    site('/demo?u=samsungDemo');
    expect((screen.getByLabelText('이메일') as HTMLInputElement).value).toBe('samsungDemo');
  });

  it('the two fields in English and Chinese', () => {
    stubSite();
    site('/demo', 'en');
    expect(screen.getByLabelText('Email')).toHaveProperty('name', 'username');
    cleanup();
    site('/demo', 'zh-CN');
    expect(screen.getByLabelText('邮箱')).toHaveProperty('name', 'username');
  });
});

describe('the request modal', () => {
  const open = async () => {
    site('/demo');
    fireEvent.click(screen.getByTestId('demo-apply'));
    return screen.findByRole('dialog', { name: '상담 문의' });
  };
  const phone = (dialog: HTMLElement) => within(dialog).getByLabelText(/^전화번호/) as HTMLInputElement;
  // page 1: 목적 · 업종 · 비즈니스 연관 국가 · 관심 업무 · 상담 내용
  const page1 = (dialog: HTMLElement) => {
    const check = (label: string) => {
      if (!(within(dialog).getByLabelText(label) as HTMLInputElement).checked) fireEvent.click(within(dialog).getByLabelText(label));
    };
    check('무료 사전 진단');
    fireEvent.change(within(dialog).getByLabelText(/^업종/), { target: { value: 'wholesale_retail' } });
    if (!within(dialog).queryByLabelText('대한민국')) fireEvent.click(within(dialog).getByTestId('inquiry-markets'));
    check('대한민국');
    check('재무 관리');
    fireEvent.change(within(dialog).getByLabelText(/^상담 내용/), { target: { value: '엑셀로 손익을 정리하고 있어요.' } });
  };
  const fill = (dialog: HTMLElement) => {
    page1(dialog);
    fireEvent.change(within(dialog).getByLabelText(/^회사 이름/), { target: { value: '에이스상사' } });
    fireEvent.change(within(dialog).getByLabelText(/^신청자 이름/), { target: { value: '김민지' } });
    fireEvent.change(within(dialog).getByLabelText(/^이메일/), { target: { value: 'minji@example.com' } });
    fireEvent.change(phone(dialog), { target: { value: '01012345678' } });
    fireEvent.click(within(dialog).getByLabelText('개인정보 수집 · 이용에 동의해요(필수)'));
    fireEvent.click(within(dialog).getByLabelText(/^데모 사용 기록/));
  };
  // page 1 filled (업종 · 업무) and on to page 2 — the company, the contact, the consents
  const toPage2 = (dialog: HTMLElement) => {
    page1(dialog);
    fireEvent.click(within(dialog).getByTestId('inquiry-next'));
  };
  // two pages since 2026-12-07: 다음 (page 1 checked) → 문의 보내기
  const send = async (dialog: HTMLElement) => {
    const next = within(dialog).queryByTestId('inquiry-next');
    if (next && !(within(dialog).getByTestId('inquiry-step-1') as HTMLElement).hidden) fireEvent.click(next);
    const submit = within(dialog).queryByRole('button', { name: '문의 보내기' });
    if (!submit) return;
    await act(async () => {
      fireEvent.click(submit);
    });
  };
  const issued = {
    id: 'minji@example.com',
    password: 'moon5678',
    company_name: '에이스상사',
    expires: '2026-11-28T00:00:00.000Z',
    reused: false,
  };

  it('opens from the demo login as 상담 문의 (2026-12-07): no 데모 계정 / 상담 choice, page 1 the business, the work and the subject, page 2 the rest; a link to the privacy page', async () => {
    stubSite();
    const dialog = await open();
    expect(within(dialog).queryByLabelText('데모 계정')).toBeNull();
    expect(within(dialog).queryByLabelText('상담')).toBeNull();
    const [one, two] = [within(dialog).getByTestId('inquiry-step-1'), within(dialog).getByTestId('inquiry-step-2')];
    expect([one.hidden, two.hidden]).toEqual([false, true]);
    for (const label of ['무료 사전 진단', 'AX 지원사업 컨설팅', '제휴/파트너십', /^업종/, '재무 관리', /^상담 내용/]) expect(one.contains(within(dialog).getByLabelText(label))).toBe(true);
    // no page count (2026-12-07); 나라 is gone — 비즈니스 연관 국가 is on page 1
    expect(within(dialog).queryByText('1 / 2')).toBeNull();
    expect(within(dialog).queryByLabelText(/^나라|등록번호|USCC/)).toBeNull();
    expect(dialog.querySelector('[name="company_no"]')).toBeNull();
    expect(one.contains(within(dialog).getByTestId('inquiry-markets'))).toBe(true);
    toPage2(dialog);
    expect([one.hidden, two.hidden]).toEqual([true, false]);
    for (const label of [/^회사 이름/, /^신청자 이름/, /^이메일/, /^전화번호/, '개인정보 수집 · 이용에 동의해요(필수)']) expect(two.contains(within(dialog).getByLabelText(label))).toBe(true);
    fireEvent.click(within(dialog).getByTestId('inquiry-back'));
    expect(one.hidden).toBe(false);
    fireEvent.click(within(dialog).getByTestId('inquiry-next'));
    for (const label of [/^회사 이름/, /^업종/, /^신청자 이름/, /^이메일/, /^전화번호/, '국가 번호', '재무 관리', '상품 소싱', 'SNS 마케팅', '새 소식 받기(선택)']) expect(within(dialog).getByLabelText(label)).toBeTruthy();
    // no messenger any more (2026-11-14) — the phone with its country code, +82 first
    expect(within(dialog).queryByLabelText(/메신저/)).toBeNull();
    expect(dialog.querySelector('[name="reach_value"]')).toBeNull();
    const dial = within(dialog).getByLabelText('국가 번호') as HTMLSelectElement;
    expect(dial.value).toBe('82');
    expect([...dial.options].map((o) => o.value)).toEqual(['82', '86', '81', '1', '84', '852', '886', '65', 'other']);
    expect([...dial.options].map((o) => o.textContent)).toEqual(['+82 한국', '+86 중국', '+81 일본', '+1 미국 · 캐나다', '+84 베트남', '+852 홍콩', '+886 대만', '+65 싱가포르', '기타(직접 입력)']);
    expect(within(dialog).getByRole('link', { name: '개인정보처리방침 보기' }).getAttribute('href')).toBe('/privacy');
    const trap = dialog.querySelector('input[name="website"]') as HTMLInputElement;
    expect(trap.tabIndex).toBe(-1);
    expect(trap.closest('[aria-hidden="true"]')).toBeTruthy();
  });

  it('every request gets a demo account: the demo-usage consent line and the phone’s password hint always show, the phone required (DM6 ⓑ)', async () => {
    stubSite();
    const dialog = await open();
    expect(within(dialog).getByLabelText(/^데모 사용 기록/)).toBeTruthy();
    expect(within(dialog).getByText('뒤 4자리가 데모 비밀번호에 들어가요. 숫자만 치면 돼요.')).toBeTruthy();
    expect(phone(dialog).closest('.field')!.textContent).not.toContain('선택');
  });

  it('validation: marks every missing field and sends nothing', async () => {
    const calls = stubSite();
    const dialog = await open();
    // page 1 first: 다음 checks only its own fields
    fireEvent.click(within(dialog).getByTestId('inquiry-next'));
    expect(within(dialog).getByRole('alert').textContent).toBe('표시한 칸을 확인해 주세요.');
    expect(within(dialog).getAllByText('하나 이상 골라 주세요.')).toHaveLength(3); // 목적 · 비즈니스 연관 국가 · 관심 업무
    expect(within(dialog).getByLabelText(/^업종/).getAttribute('aria-invalid')).toBe('true');
    expect(within(dialog).getByTestId('inquiry-step-2').hidden).toBe(true);
    expect(within(dialog).queryByText('동의해야 신청할 수 있어요.')).toBeNull();
    toPage2(dialog);
    fireEvent.change(within(dialog).getByLabelText(/^이메일/), { target: { value: 'not-an-email' } });
    await send(dialog);
    expect(within(dialog).getByRole('alert').textContent).toBe('표시한 칸을 확인해 주세요.');
    expect(within(dialog).getByText('이메일 주소를 확인해 주세요.')).toBeTruthy();
    expect(within(dialog).getAllByText('동의해야 신청할 수 있어요.')).toHaveLength(2);
    expect(within(dialog).getByLabelText(/^회사 이름/).getAttribute('aria-invalid')).toBe('true');
    // the phone is required with a demo account
    expect(phone(dialog).getAttribute('aria-invalid')).toBe('true');
    expect(calls.some((c) => c.url === '/api/inquiry')).toBe(false);
  });

  it('비즈니스 연관 국가 (2026-12-07): a dropdown of checkboxes, the picked ones as chips with an ×; 기타 asks for the countries', async () => {
    const calls = stubSite();
    const dialog = await open();
    const button = within(dialog).getByTestId('inquiry-markets');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(button);
    const menu = within(dialog).getByRole('group', { name: '비즈니스 연관 국가' });
    expect(within(menu).getAllByRole('checkbox').map((c) => c.closest('label')!.textContent)).toEqual(['대한민국', '중국', '미국', '일본', '베트남', '기타']);
    fireEvent.click(within(menu).getByLabelText('중국'));
    fireEvent.click(within(menu).getByLabelText('미국'));
    const picked = within(dialog).getByRole('list', { name: '비즈니스 연관 국가' });
    expect(within(picked).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['중국', '미국']);
    fireEvent.click(within(picked).getByRole('button', { name: '중국 빼기' }));
    expect(within(picked).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['미국']);
    expect(within(dialog).queryByLabelText(/^기타 국가/)).toBeNull();
    fireEvent.click(within(menu).getByLabelText('기타'));
    const other = within(dialog).getByLabelText(/^기타 국가/) as HTMLInputElement;
    // Esc closes the list, not the modal
    fireEvent.keyDown(menu, { key: 'Escape' });
    expect(within(dialog).queryByRole('group', { name: '비즈니스 연관 국가' })).toBeNull();
    expect(screen.getByRole('dialog', { name: '상담 문의' })).toBeTruthy();
    fill(dialog);
    await send(dialog);
    expect(within(dialog).getByTestId('inquiry-step-1').hidden).toBe(false);
    expect(other.getAttribute('aria-invalid')).toBe('true');
    fireEvent.change(other, { target: { value: '태국, 독일' } });
    await send(dialog);
    expect(calls.find((c) => c.url === '/api/inquiry')!.body).toMatchObject({ purposes: ['diagnosis'], markets: ['us', 'other', 'kr'], markets_other: '태국, 독일' });
  });

  it('the phone: digits only, Korean hyphens as typed, checked', async () => {
    const calls = stubSite();
    const dialog = await open();
    const p = phone(dialog);
    expect(p.inputMode).toBe('numeric');
    expect(p.placeholder).toBe('010-1234-5678');
    const type = (v: string) => {
      fireEvent.change(p, { target: { value: v } });
      return p.value;
    };
    expect(type('0101234')).toBe('010-123-4');
    expect(type('010-1234-5678')).toBe('010-1234-5678');
    expect(type('021234567')).toBe('02-123-4567');
    expect(type('0212345678')).toBe('02-1234-5678');
    expect(type('010123456789')).toBe('010-1234-5678');
    fill(dialog);
    type('010123');
    await send(dialog);
    expect(within(dialog).getByText('전화번호를 확인해 주세요.')).toBeTruthy();
    expect(calls.some((c) => c.url === '/api/inquiry')).toBe(false);
  });

  it('the country code (2026-11-14): +82 first, picked by hand; China a mobile; 기타 the whole number; the leading 0 may be left off', async () => {
    const calls = stubSite();
    const dialog = await open();
    fill(dialog);
    const dial = within(dialog).getByLabelText('국가 번호') as HTMLSelectElement;
    expect(dial.value).toBe('82');
    fireEvent.change(dial, { target: { value: '86' } });
    const mobile = within(dialog).getByLabelText(/^휴대전화 번호/) as HTMLInputElement;
    expect(mobile.placeholder).toBe('138-0013-8000');
    fireEvent.change(mobile, { target: { value: '+86 138 0013 8000' } });
    expect(mobile.value).toBe('138-0013-8000');
    fireEvent.change(dial, { target: { value: 'other' } });
    fireEvent.change(phone(dialog), { target: { value: '+49 151 1234 5678' } });
    expect(phone(dialog).value).toBe('4915112345678');
    expect(within(dialog).getByText('국가 번호부터 숫자로 적어 주세요.')).toBeTruthy();
    fireEvent.change(dial, { target: { value: '82' } });
    fireEvent.change(phone(dialog), { target: { value: '1012345678' } });
    expect(phone(dialog).value).toBe('10-1234-5678');
    await send(dialog);
    const body = calls.find((c) => c.url === '/api/inquiry')!.body!;
    expect(body).toMatchObject({ phone: '1012345678', phone_dial: '82' });
    // no number and no country sent: the Worker takes the country from the phone
    expect([body.company_no, body.company_no_kind, body.country]).toEqual([undefined, undefined, undefined]);
  });

  it('submits to /api/inquiry with source, requests, digits and the form token; no account back → the received state', async () => {
    const calls = stubSite();
    const dialog = await open();
    fill(dialog);
    await send(dialog);
    const done = await screen.findByRole('dialog', { name: '신청을 받았어요' });
    expect(within(done).getByText('확인하고 데모 계정을 메일로 보내 드려요.')).toBeTruthy();
    expect(within(done).getByText('에이스상사')).toBeTruthy();
    const sent = calls.find((c) => c.url === '/api/inquiry')!.body!;
    expect(sent).toMatchObject({
      company: '에이스상사',
      business_type: 'wholesale_retail',
      contact_name: '김민지',
      email: 'minji@example.com',
      phone: '01012345678',
      phone_dial: '82',
      wants: ['finance'],
      purposes: ['diagnosis'],
      markets: ['kr'],
      message: '엑셀로 손익을 정리하고 있어요.',
      requests: ['demo', 'consult'],
      consent_required: true,
      consent_demo: true,
      consent_news: false,
      website: '',
      locale: 'ko',
      source: 'demo_login',
      form_token: '123.abc',
    });
    expect(sent.company_no).toBeUndefined();
    expect(sent.reach_value).toBeUndefined();
    expect(sent.reach_kind).toBeUndefined();
  });

  it('the account comes back → the completion screen shows email, password and end, and starts the demo login filled in (no password)', async () => {
    stubSite({ inquiry: () => new Response(JSON.stringify({ ok: true, demo: issued })) });
    const dialog = await open();
    fill(dialog);
    await send(dialog);
    const done = await screen.findByRole('dialog', { name: '데모 계정이 나왔어요' });
    expect(within(done).getByText('아래 정보로 바로 데모에 로그인할 수 있어요. 이 화면을 닫기 전에 적어 두세요.')).toBeTruthy();
    const account = within(done).getByTestId('inquiry-account');
    const pairs = [...account.querySelectorAll('dt')].map((dt) => [dt.textContent, dt.nextElementSibling!.textContent]);
    expect(pairs).toEqual([
      ['이메일', 'minji@example.com'],
      ['비밀번호', 'moon5678'],
      ['사용 기간', `${new Date('2026-11-28T00:00:00.000Z').toLocaleDateString('ko')}까지`],
    ]);
    // no mail promised yet — the mail hook sends nothing
    expect(done.textContent).not.toMatch(/메일로|보내 드려요/);
    await act(async () => {
      fireEvent.click(within(done).getByTestId('inquiry-start-demo'));
    });
    expect(screen.queryByRole('dialog')).toBeNull();
    const form = screen.getByTestId('demo-form');
    expect((within(form).getByLabelText('이메일') as HTMLInputElement).value).toBe('minji@example.com');
    expect((within(form).getByLabelText('비밀번호') as HTMLInputElement).value).toBe('');
    expect(sessionStorage.getItem('solosquad.demoPrefill')).toBeNull();
  });

  it('a repeat request for the same email says the account was renewed; the call adds one line (every request is one)', async () => {
    stubSite({ inquiry: () => new Response(JSON.stringify({ ok: true, demo: { ...issued, reused: true } })) });
    const dialog = await open();
    fill(dialog);
    await send(dialog);
    const done = await screen.findByRole('dialog', { name: '데모 계정이 나왔어요' });
    expect(within(done).getByText('이미 있던 데모 계정이에요. 비밀번호와 사용 기간을 새로 맞췄어요. 이 화면을 닫기 전에 적어 두세요.')).toBeTruthy();
    expect(within(done).getByText('상담은 확인하고 연락드릴게요.')).toBeTruthy();
  });

  it.each([
    ['en', 'Request a consultation', ['Company name', 'Industry', 'Your name', 'Email', 'Phone number'], 'Finance', 'Send request', 'Your demo account is ready', 'Password'],
    ['zh-CN', '申请咨询', ['公司名称', '行业', '申请人姓名', '邮箱', '电话号码'], '财务管理', '提交咨询', '演示账号已开通', '密码'],
  ] as const)('%s: the fields and the completion screen', async (locale, title, labels, finance, submit, doneTitle, passwordLabel) => {
    stubSite({ inquiry: () => new Response(JSON.stringify({ ok: true, demo: issued })) });
    site('/demo', locale);
    fireEvent.click(screen.getByTestId('demo-apply'));
    const dialog = await screen.findByRole('dialog', { name: title });
    const [company, kind, name, email, tel] = labels.map((l) => within(dialog).getByLabelText(new RegExp(`^${l}`)));
    fireEvent.click(within(dialog).getByLabelText(locale === 'en' ? 'Free pre-assessment' : '免费预先诊断'));
    fireEvent.click(within(dialog).getByTestId('inquiry-markets'));
    fireEvent.click(within(dialog).getByLabelText(locale === 'en' ? 'South Korea' : '韩国'));
    fireEvent.change(dialog.querySelector('textarea[name="message"]')!, { target: { value: 'Hi' } });
    fireEvent.change(company, { target: { value: 'Ace' } });
    fireEvent.change(kind, { target: { value: 'wholesale_retail' } });
    fireEvent.change(name, { target: { value: 'Kim' } });
    fireEvent.change(email, { target: { value: 'kim@example.com' } });
    fireEvent.change(tel, { target: { value: '01012345678' } });
    fireEvent.click(within(dialog).getByLabelText(finance));
    const boxes = dialog.querySelectorAll<HTMLInputElement>('.inquiry-consent input[type="checkbox"]');
    fireEvent.click(boxes[0]);
    fireEvent.click(boxes[1]);
    fireEvent.click(within(dialog).getByTestId('inquiry-next'));
    await act(async () => {
      fireEvent.click(within(dialog).getByRole('button', { name: submit }));
    });
    const done = await screen.findByRole('dialog', { name: doneTitle });
    expect(within(done).getByText(passwordLabel)).toBeTruthy();
    expect(within(done).getByText('moon5678')).toBeTruthy();
    expect(done.textContent).not.toMatch(/[가-힣]/);
  });

  it('C52: every consent starts off, the news one apart from the required ones; the Chinese text says the data is kept outside China', async () => {
    stubSite();
    site('/demo', 'zh-CN');
    fireEvent.click(screen.getByTestId('demo-apply'));
    const dialog = await screen.findByRole('dialog', { name: '申请咨询' });
    const boxes = [...dialog.querySelectorAll<HTMLInputElement>('.inquiry-consent input[type="checkbox"]')];
    expect(boxes).toHaveLength(3); // required · demo usage · news
    expect(boxes.map((b) => b.checked)).toEqual([false, false, false]);
    expect(dialog.textContent).toContain('位于中国境外');
    expect([...dialog.querySelectorAll('a')].some((a) => a.getAttribute('href')?.endsWith('/privacy'))).toBe(true);
  });

  it('a refusal from the server keeps what was typed and says why', async () => {
    stubSite({ inquiry: () => new Response(JSON.stringify({ error: 'invalid', fields: { email: 'invalid' } }), { status: 400 }) });
    const dialog = await open();
    fill(dialog);
    await send(dialog);
    expect(await within(dialog).findByText('이메일 주소를 확인해 주세요.')).toBeTruthy();
    expect((within(dialog).getByLabelText(/^회사 이름/) as HTMLInputElement).value).toBe('에이스상사');
  });

  it.each([
    [{ status: 429, body: { error: 'rate_limited' } }, '신청이 너무 많이 들어왔어요. 잠시 뒤 다시 보내 주세요.'],
    [{ status: 400, body: { error: 'too_fast' } }, '양식을 연 지 오래됐어요. 몇 초 뒤 다시 보내 주세요.'],
    [{ status: 500, body: { error: 'server_error' } }, '보내지 못했어요. 입력한 내용은 그대로 있어요. 잠시 뒤 다시 보내 주세요.'],
  ])('error state %#', async (res, message) => {
    stubSite({ inquiry: () => new Response(JSON.stringify(res.body), { status: res.status }) });
    const dialog = await open();
    fill(dialog);
    await send(dialog);
    expect((await within(dialog).findByRole('alert')).textContent).toBe(message);
    expect(screen.queryByRole('dialog', { name: '신청을 받았어요' })).toBeNull();
  });
});

describe('the other pages and the build', () => {
  it.each(['/login', '/login/help', '/demo'])('%s has the site top bar and footer: 대표, the mailto link and the policy link', (path) => {
    stubSite();
    site(path);
    const footer = screen.getByTestId('site-footer');
    // every page has the landing's top bar and the same footer (2026-12-05 — no compact variant)
    expect(screen.getByTestId('site-header')).toBeTruthy();
    expect(footer.className).not.toContain('is-compact');
    expect(within(footer).getByText('대표 정승원')).toBeTruthy();
    expect(within(footer).getByRole('link', { name: 'contact@agenxy.app' }).getAttribute('href')).toBe('mailto:contact@agenxy.app');
    expect(within(footer).getByRole('link', { name: '개인정보처리방침' }).getAttribute('href')).toBe('/privacy');
  });

  it('the public brand is agenxy (2026-11-27): lower case, one BrandMark, the page head of the marketing build — the product inside stays SoloSquad', async () => {
    expect(SITE.brand).toBe('agenxy');
    const { marketingHtml, MARKETING_HEAD, MARKETING_ICONS } = await import('../vite.config');
    const html = readFileSync(join(process.cwd(), 'index.html'), 'utf8');
    expect(html).toContain('<title>SoloSquad</title>'); // the customer app's page is unchanged
    const page = marketingHtml(html);
    expect(page).toContain('<title>agenxy</title>');
    // Google Tag Manager (2026-12-05): right after <head>, once, the marketing page only
    expect(page).toContain("if (location.origin === 'https://agenxy.app')");
    expect(page).toContain("tag.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-WKVMJRKC'");
    expect(page.indexOf('gtm.start')).toBeLessThan(page.indexOf('document.head.appendChild(tag)'));
    expect(page.match(/googletagmanager/g)).toHaveLength(1);
    expect(html).not.toContain('googletagmanager');
    expect(page).toContain('<meta property="og:site_name" content="agenxy" />');
    expect(page).toContain('<meta property="og:title" content="agenxy" />');
    expect(page).toContain(`<meta name="description" content="${MARKETING_HEAD.description}" />`);
    expect(page).not.toContain('SoloSquad');
    expect(page).not.toContain('rel="manifest"'); // the installable app's manifest names the product
    // the logo's icons (2026-11-30) replace the product's, in the marketing head only
    expect(page).toContain(`<link rel="icon" href="${MARKETING_ICONS.svg}" type="image/svg+xml" />`);
    expect(page).toContain(`<link rel="icon" href="${MARKETING_ICONS.ico}" sizes="48x48" />`);
    expect(page).toContain(`<link rel="apple-touch-icon" href="${MARKETING_ICONS.appleTouch}" />`);
    expect(page).not.toContain('/icon.svg');
    expect(page).not.toContain('/icon-192.png');
    expect(html).toContain('<link rel="icon" href="/icon.svg"'); // the customer app keeps the product's icon
    for (const file of Object.values(MARKETING_ICONS)) expect(existsSync(join(process.cwd(), file)), file).toBe(true);
    expect(page).toContain('/src/marketing/main.tsx');
    // no marketing word, in any language, names the product
    for (const [locale, words] of Object.entries(marketingMessages)) {
      for (const [key, text] of Object.entries(words)) expect(text, `${locale} ${key}`).not.toMatch(/SoloSquad/i);
    }
    // the privacy page shows the mark in its top bar (the footer has none since 2026-12-05)
    stubSite();
    site('/privacy');
    const marks = await screen.findAllByTestId('brand-mark');
    expect(marks.map((m) => m.textContent)).toEqual(['agenxy']);
    // the logo (2026-11-30): an inline SVG named agenxy — letters in the text colour, the open x in --cheek
    for (const m of marks) {
      expect(m.tagName.toLowerCase()).toBe('svg');
      expect(m.getAttribute('role')).toBe('img');
      expect(m.getAttribute('aria-label')).toBe('agenxy');
      expect(m.querySelector('path[fill="currentColor"]')).toBeTruthy();
      expect(m.querySelector('path.brand-mark-point')).toBeTruthy();
    }
    expect(screen.getAllByRole('img', { name: 'agenxy' })).toHaveLength(1);
    expect(document.body.textContent).not.toMatch(/SoloSquad/);
  });

  it('the marketing build swaps the entry and writes to marketing/public; the customer build is unchanged', () => {
    const cfg = readFileSync(join(process.cwd(), 'vite.config.ts'), 'utf8');
    expect(cfg).toContain(".replace('/src/main.tsx', '/src/marketing/main.tsx')");
    expect(cfg).toMatch(/outDir: join\(here, '\.\.', 'marketing', 'public'\)/);
    expect(cfg).toContain("outDir: 'dist'");
    const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8')) as { scripts: Record<string, string> };
    expect(pkg.scripts['build:marketing']).toBe('vite build --mode marketing && node scripts/prerender.mjs');
  });
});
