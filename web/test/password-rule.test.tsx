// The one password rule on the company server's screens (2026-12-22 — user: "서비스 비밀번호도 데모랑
// 똑같은 기준"): Korean typed with the keyboard left on is said under the field at once and the login
// is not sent — the same rule and sentence as the demo login.
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Login } from '../src/auth/Login';
import { passwordOffRule } from '../src/components/PasswordRule';
import { renderWith } from './helpers';

describe('the password rule on the company server', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('passwordOffRule: English letters, digits and symbols only; empty is left to required', () => {
    expect(passwordOffRule('')).toBe(false);
    expect(passwordOffRule('tiger5678!')).toBe(false);
    expect(passwordOffRule('ㅅㅑㅎㄷㄱ5678')).toBe(true);
    expect(passwordOffRule('two words')).toBe(true);
    expect(passwordOffRule('x'.repeat(129))).toBe(true);
  });

  it('the login screen says it at once and does not send the form', () => {
    const fetch = vi.fn(async (url: string) => new Response(JSON.stringify(url === '/api/health' ? { ok: true, passkeys: false } : {}), { status: 200 }));
    vi.stubGlobal('fetch', fetch);
    renderWith(<Login />, 'ko');
    fireEvent.change(screen.getByLabelText('아이디'), { target: { value: 'kim' } });
    const password = screen.getByLabelText('비밀번호') as HTMLInputElement;
    fireEvent.change(password, { target: { value: 'ㅅㅑㅎㄷㄱ5678' } });
    expect(screen.getByTestId('password-ascii').textContent).toBe('비밀번호는 영문·숫자로만 입력해요. 한/영 키를 확인해 주세요.');
    expect(password.getAttribute('aria-invalid')).toBe('true');
    fireEvent.submit(password.closest('form')!);
    expect(fetch.mock.calls.some(([url]) => url === '/api/auth/login')).toBe(false);
    fireEvent.change(password, { target: { value: 'tiger5678' } });
    expect(screen.queryByTestId('password-ascii')).toBeNull();
  });
});
