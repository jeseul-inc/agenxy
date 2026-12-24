// The language switch of the marketing pages (2026-12-05 — user: "언어 선택은 우측 사이드 마진에 플로팅
// 버튼으로 만들고, 흰색 단색 국기 아이콘으로 변경"): a floating button in the page's right margin (the
// left one holds the landing's section names), showing the flag of the language in use — a one-colour
// rectangular icon (the ink, white on the dark page), all three the same size (2026-12-06). It opens a short list above it: each language, its flag and its
// own name. Each is a link to this page in that language (PRD v2.1.2 S2 — the language is in the address);
// the choice is also kept on this device (i18n), for the login and the demo. On a phone the margin is a sliver, so the button
// sits in the bottom right corner.
import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LOCALE_NAMES, LOCALES, rememberLocale, useI18n, type Locale } from '../i18n';
import { localePath } from './routes';

const star = (cx: number, cy: number, r: number, turn = 0) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = ((i * 36 + turn) * Math.PI) / 180;
    const k = i % 2 ? r * 0.4 : r;
    return `${i ? 'L' : 'M'}${(cx + k * Math.sin(a)).toFixed(2)} ${(cy - k * Math.cos(a)).toFixed(2)}`;
  }).join(' ') + 'Z';

/** The direction a star at (x, y) turns to face (tx, ty) — degrees, 0 = up. */
const facing = (x: number, y: number, tx: number, ty: number) => (Math.atan2(tx - x, -(ty - y)) * 180) / Math.PI;

/** A three-bar 괘 (`broken` per bar) at (x, y), its bars turned by `deg` — the 태극기's corners. */
const trigram = (x: number, y: number, deg: number, broken: [boolean, boolean, boolean]) => (
  <g transform={`translate(${x} ${y}) rotate(${deg})`}>
    {broken.map((b, i) =>
      b ? (
        <g key={i}>
          <rect x={-2.1} y={-1.65 + i * 1.25} width={1.8} height={0.8} />
          <rect x={0.3} y={-1.65 + i * 1.25} width={1.8} height={0.8} />
        </g>
      ) : (
        <rect key={i} x={-2.1} y={-1.65 + i * 1.25} width={4.2} height={0.8} />
      ),
    )}
  </g>
);

/** The 태극기's diagonal (a 3 : 2 flag): atan(2/3). */
const DIAG = 33.69;

/**
 * The flag of a language's country as a one-colour icon (currentColor — white on the dark page), every
 * one the same 3 : 2 rectangle with the same outline (2026-12-06 — user: "국기 아이콘이 규격이 다 다른데.
 * 흰색 단색 아이콘으로 해"), `height` px tall.
 */
export function FlagIcon({ locale, height = 16 }: { locale: Locale; height?: number }) {
  return (
    <svg className="flag-icon" width={height * 1.5} height={height} viewBox="0 0 30 20" fill="currentColor" aria-hidden="true" data-flag={locale}>
      <rect x={0.6} y={0.6} width={28.8} height={18.8} rx={1.6} fill="none" stroke="currentColor" strokeWidth={1.2} />
      {locale === 'ko' && (
        <g>
          {/* the 태극 split along the diagonal, the filled (red) half above with its head at the upper left;
              건 ☰ upper left, 곤 ☷ lower right, 감 ☵ upper right, 리 ☲ lower left — bars square to the diagonals */}
          <g transform={`rotate(${DIAG} 15 10)`}>
            <circle cx={15} cy={10} r={4.6} fill="none" stroke="currentColor" strokeWidth={0.9} />
            <path d="M10.4 10 A4.6 4.6 0 0 1 19.6 10 A2.3 2.3 0 0 0 15 10 A2.3 2.3 0 0 1 10.4 10 Z" />
          </g>
          {trigram(6.4, 4.3, DIAG - 90, [false, false, false])}
          {trigram(23.6, 15.7, DIAG - 90, [true, true, true])}
          {trigram(23.6, 4.3, 90 - DIAG, [true, false, true])}
          {trigram(6.4, 15.7, 90 - DIAG, [false, true, false])}
        </g>
      )}
      {locale === 'en' && (
        <g>
          {/* the canton with its stars cut out, and the stripes */}
          <path
            fillRule="evenodd"
            d={
              'M2 2H14V11H2Z' +
              [3.5, 6.5, 9.5].flatMap((y) => [4, 8, 12].map((x) => `M${x + 0.8} ${y}A0.8 0.8 0 1 0 ${x - 0.8} ${y}A0.8 0.8 0 1 0 ${x + 0.8} ${y}Z`)).join('')
            }
          />
          {[2, 6.5].map((y) => (
            <rect key={y} x={16} y={y} width={12} height={2} />
          ))}
          {[11, 15.5].map((y) => (
            <rect key={y} x={2} y={y + 0.5} width={26} height={2} />
          ))}
        </g>
      )}
      {locale === 'zh-CN' && (
        <g>
          {/* the big star, and the four small ones each pointing at it */}
          <path d={star(7, 7, 3.6)} />
          {(
            [
              [12, 2.8],
              [14.4, 5.2],
              [14.4, 8.8],
              [12, 11.2],
            ] as const
          ).map(([x, y]) => (
            <path key={`${x}-${y}`} d={star(x, y, 1.2, facing(x, y, 7, 7))} />
          ))}
        </g>
      )}
    </svg>
  );
}

export function LocaleFloat() {
  const { locale, t } = useI18n();
  const { pathname, search } = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const list = useId();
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
    <div ref={ref} className={`locale-float${open ? ' is-open' : ''}`} data-testid="locale-float">
      {open && (
        <ul id={list} className="locale-float-list" aria-label={t('settings.language')}>
          {LOCALES.map((l) => (
            <li key={l}>
              <a
                href={`${localePath(pathname, l)}${search}`}
                hrefLang={l}
                className="locale-float-item"
                lang={l}
                aria-current={l === locale ? 'true' : undefined}
                onClick={() => {
                  rememberLocale(l);
                  setOpen(false);
                }}
              >
                <FlagIcon locale={l} height={14} />
                {LOCALE_NAMES[l]}
              </a>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="locale-float-button" aria-expanded={open} aria-controls={list} aria-label={`${t('settings.language')} · ${LOCALE_NAMES[locale]}`} onClick={() => setOpen((v) => !v)}>
        <FlagIcon locale={locale} height={18} />
      </button>
    </div>
  );
}
