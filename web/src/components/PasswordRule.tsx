// One password rule for every login on both sides (2026-12-22 — user: "서비스 비밀번호도 데모랑 똑같은
// 기준"): English letters, digits and symbols, no spaces, at most 128 — the demo login's rule
// (marketing/scripts/lib/password.mjs) and the engine's (`web_api/accounts.py` `_check_password`).
// Korean typed with the keyboard left on is said at once, under the field, instead of coming back
// as a wrong password.
import { isPasswordShape } from '../../../marketing/scripts/lib/password.mjs';
import { useI18n } from '../i18n';

/** true when something is typed and it breaks the rule (empty is left to `required`). */
export const passwordOffRule = (value: string) => value !== '' && !isPasswordShape(value);

/** The one sentence under a password field while it breaks the rule. */
export function PasswordRuleHint({ value, id }: { value: string; id: string }) {
  const { t } = useI18n();
  if (!passwordOffRule(value)) return null;
  return (
    <small className="form-error" id={id} role="alert" data-testid="password-ascii">
      {t('auth.passwordAscii')}
    </small>
  );
}
