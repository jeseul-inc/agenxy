// The family sites under the top bar's logo (2026-12-05 — user: "gnb 로고 우측에 화살표 위쪽 아래쪽이 세로로 있는
// 펼치기 아이콘 추가하고, 로고에 hover하면 아래에 패밀리 사이트들이 가로로 나오게 … 첫번째는 제슬, 두번째는
// 토론철(toronchul.app)인데 제슬은 path로 하위 페이지고 토론철은 외부 링크로 새탭이니까 새탭으로 여는 아이콘을 우측에
// 달아줘. 제슬 로고는 만들면 로고만 표시할거고, 토론철은 … 로고+토론철 텍스트 가로로"):
//   [agenxy ⇅]        ← the logo (home) and the open/close icon
//   [제슬] [💬 토론철 ↗] ← on hover (or focus, or the icon's click), side by side under it
// 제슬 is the company page here (`/company`), shown by its temporary wordmark (JeseulMark); 토론철 opens
// toronchul.app in a new tab.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { ICON } from '../icons';
import { JESEUL_MARK } from './brand/jeseulMark';
import toronchulMark from './brand/toronchul.svg';
import { SITE } from './messages/site';

/** 토론철's mark: its speech bubble (toronchul_web_v1 `public/icons/ic_logo.svg`) in its red → blue (brand/toronchul.svg). */
export function ToronchulMark({ size = 20 }: { size?: number }) {
  return <img className="family-toronchul-mark" src={toronchulMark} width={size} height={size} alt="" />;
}

/**
 * 제슬's temporary wordmark (2026-12-05 — user: "제슬 임시로고는 두껍고 둥글고 뚱뚱한 폰트로 제슬 써서"): 제슬 in
 * Bagel Fat One, outlined (identity/logo/jeseul), in the ink colour — `height` px tall.
 */
export function JeseulMark({ height = 20, label }: { height?: number; label?: string }) {
  const [, , w, h] = JESEUL_MARK.viewBox.split(' ').map(Number);
  return (
    <svg className="jeseul-mark" viewBox={JESEUL_MARK.viewBox} height={height} width={(height * w) / h} fill="currentColor" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path d={JESEUL_MARK.d} />
    </svg>
  );
}

/** The logo (a link home, given as `children`), the open/close icon, and the family row under them. */
export function FamilyMenu({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const list = useId();
  // a tap elsewhere or Escape closes what the icon opened
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  return (
    <div ref={ref} className={`family${open ? ' is-open' : ''}`} data-testid="family" onMouseLeave={() => setOpen(false)}>
      <div className="family-head">
        {children}
        <button type="button" className="family-toggle" aria-expanded={open} aria-controls={list} aria-label={t('family.label')} onClick={() => setOpen((v) => !v)}>
          <ICON.switch size={14} aria-hidden="true" />
        </button>
      </div>
      <ul id={list} className="family-list" aria-label={t('family.label')}>
        <li>
          <Link className="family-item" to={SITE.companyPath} data-family="jeseul">
            <JeseulMark label={t('family.jeseul')} />
          </Link>
        </li>
        <li>
          <a className="family-item" href={SITE.toronchul} target="_blank" rel="noopener noreferrer" data-family="toronchul" aria-label={`${t('family.toronchul')} · ${t('family.newTab')}`}>
            <ToronchulMark />
            <span>{t('family.toronchul')}</span>
            <ICON.popout size={13} className="family-out" aria-hidden="true" />
          </a>
        </li>
      </ul>
    </div>
  );
}
