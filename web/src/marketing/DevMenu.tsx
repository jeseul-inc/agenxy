// The top bar's 개발자 / Developers menu, right of the logo (2026-12-20 — user: "로고 오른쪽에 개발자/Developers
// 메뉴 만들고 호버하면 문서/Documentation, 변경사항/Changelog 뜨도록"). It opens like the family sites
// (FamilyMenu): on hover, focus or a click, a second bar under the top bar with the two pages side by side.
import { type CSSProperties, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { ICON } from '../icons';
import { SITE } from './messages/site';

export function DevMenu() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const list = useId();
  // the second bar starts under this button (not at the page's edge like the family sites under the logo)
  const [x, setX] = useState(0);
  useLayoutEffect(() => {
    const measure = () => {
      const bar = ref.current?.closest('.landing-top-inner');
      const btn = ref.current?.querySelector('.dev-menu-toggle');
      if (bar && btn) setX(btn.getBoundingClientRect().left - bar.getBoundingClientRect().left);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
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
    <div ref={ref} className={`dev-menu${open ? ' is-open' : ''}`} data-testid="dev-menu" onMouseLeave={() => setOpen(false)}>
      <button type="button" className="dev-menu-toggle" aria-expanded={open} aria-controls={list} onClick={() => setOpen((v) => !v)}>
        {t('dev.label')}
        <ICON.expand size={14} aria-hidden="true" />
      </button>
      <ul id={list} className="dev-menu-list" aria-label={t('dev.label')} style={{ '--dev-x': `${x}px` } as CSSProperties}>
        <li>
          <Link className="dev-menu-item" to={SITE.docsPath} onClick={() => setOpen(false)}>
            {t('dev.docs')}
          </Link>
        </li>
        <li>
          <Link className="dev-menu-item" to={SITE.changelogPath} onClick={() => setOpen(false)}>
            {t('dev.changelog')}
          </Link>
        </li>
      </ul>
    </div>
  );
}
