// The language switch of the marketing pages (2026-12-05 — user: "언어 선택은 우측 사이드 마진에 플로팅
// 버튼으로 만들고, 흰색 단색 국기 아이콘으로 변경"): a floating button in the page's right margin (the
// left one holds the landing's section names), showing the flag of the language in use, one colour
// (the ink — white on the dark page). It opens a short list above it: each language, its flag and its
// own name. Chosen here, kept on this device (i18n). On a phone the margin is a sliver, so the button
// sits in the bottom right corner.
import { useEffect, useId, useRef, useState } from 'react';
import { LOCALE_NAMES, LOCALES, useI18n, type Locale } from '../i18n';

const star = (cx: number, cy: number, r: number, turn = 0) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = ((i * 36 + turn) * Math.PI) / 180;
    const k = i % 2 ? r * 0.4 : r;
    return `${i ? 'L' : 'M'}${(cx + k * Math.sin(a)).toFixed(2)} ${(cy - k * Math.cos(a)).toFixed(2)}`;
  }).join(' ') + 'Z';

/** A three-bar trigram (`broken` per bar) at (x, y), turned by `deg` — the 태극기's corners. */
const trigram = (x: number, y: number, deg: number, broken: [boolean, boolean, boolean]) => (
  <g transform={`translate(${x} ${y}) rotate(${deg}) scale(0.62)`}>
    {broken.map((b, i) =>
      b ? (
        <g key={i}>
          <rect x={-2.2} y={-1.9 + i * 1.4} width={1.9} height={0.8} />
          <rect x={0.3} y={-1.9 + i * 1.4} width={1.9} height={0.8} />
        </g>
      ) : (
        <rect key={i} x={-2.2} y={-1.9 + i * 1.4} width={4.4} height={0.8} />
      ),
    )}
  </g>
);

/**
 * The flag of a language's country as a round badge, one colour (currentColor): a ring, the flag's
 * marks cut to the circle (2026-12-05 — user: "국기 아이콘도 원형 아이콘으로").
 */
export function FlagIcon({ locale, size = 22 }: { locale: Locale; size?: number }) {
  const clip = useId().replace(/:/g, '');
  return (
    <svg className="flag-icon" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" data-flag={locale}>
      <defs>
        <clipPath id={clip}>
          <circle cx={12} cy={12} r={10.4} />
        </clipPath>
      </defs>
      <circle cx={12} cy={12} r={11.2} fill="none" stroke="currentColor" strokeWidth={1.2} />
      <g clipPath={`url(#${clip})`}>
        {locale === 'ko' && (
          <g>
            {/* the 태극기 by its rule (국기법 시행령): the 태극 split along the flag's diagonal (upper left → lower
                right, atan(2/3) ≈ 33.69° for a 3 : 2 flag), red (filled) above with its round head at the upper
                left, blue below with its head at the lower right; the four 괘 on the diagonals, their bars
                square to them — 건 ☰ upper left, 곤 ☷ lower right, 감 ☵ upper right, 리 ☲ lower left */}
            <g transform="rotate(33.69 12 12)">
              <circle cx={12} cy={12} r={4} fill="none" stroke="currentColor" strokeWidth={1} />
              <path d="M8 12 A4 4 0 0 1 16 12 A2 2 0 0 0 12 12 A2 2 0 0 1 8 12 Z" />
            </g>
            {trigram(6, 8, -56.31, [false, false, false])}
            {trigram(18, 16, -56.31, [true, true, true])}
            {trigram(18, 8, 56.31, [true, false, true])}
            {trigram(6, 16, 56.31, [false, true, false])}
          </g>
        )}
        {locale === 'en' && (
          <g>
            {/* the canton, and the stripes */}
            <rect x={0} y={0} width={11.5} height={11.5} />
            {[2.6, 6.8].map((y) => (
              <rect key={y} x={13} y={y} width={12} height={2} />
            ))}
            {[13, 17.2, 21.4].map((y) => (
              <rect key={y} x={0} y={y} width={24} height={2} />
            ))}
          </g>
        )}
        {locale === 'zh-CN' && (
          <g>
            <path d={star(8.4, 9.4, 3.8)} />
            <path d={star(13.4, 5.2, 1.2, 20)} />
            <path d={star(15.8, 7.8, 1.2, 40)} />
            <path d={star(15.8, 11.2, 1.2, 0)} />
            <path d={star(13.4, 13.8, 1.2, 20)} />
          </g>
        )}
      </g>
    </svg>
  );
}

export function LocaleFloat() {
  const { locale, setLocale, t } = useI18n();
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
              <button
                type="button"
                className="locale-float-item"
                lang={l}
                aria-current={l === locale ? 'true' : undefined}
                onClick={() => {
                  setLocale(l);
                  setOpen(false);
                }}
              >
                <FlagIcon locale={l} size={20} />
                {LOCALE_NAMES[l]}
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="locale-float-button" aria-expanded={open} aria-controls={list} aria-label={`${t('settings.language')} · ${LOCALE_NAMES[locale]}`} onClick={() => setOpen((v) => !v)}>
        <FlagIcon locale={locale} size={30} />
      </button>
    </div>
  );
}
