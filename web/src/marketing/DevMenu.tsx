import { type CSSProperties, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { ICON } from '../icons';
import { SITE } from './messages/site';

import { catalog, catalogPaths } from './messages/catalog';

export function DevMenu({ group = 'developers' }: { group?: 'products' | 'solutions' | 'developers' }) {
  const { t, locale } = useI18n();
  const label = group === 'developers' ? t('dev.label') : t(group === 'products' ? 'nav.products' : 'nav.solutions');
  const links = group === 'developers'
    ? [['/manual', catalog['/manual'][locale][0]], [SITE.docsPath, t('dev.docs')],
       [SITE.changelogPath, t('dev.changelog')], ['/open-source', catalog['/open-source'][locale][0]]]
    : catalogPaths.filter(path => path.startsWith('/' + group + '/')).map(path => [path, catalog[path][locale][0]]);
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
    <div ref={ref} className={`dev-menu${open ? ' is-open' : ''}`} data-testid={group === 'developers' ? 'dev-menu' : group} data-group={group} onMouseLeave={() => setOpen(false)}>
      <button type="button" className="dev-menu-toggle" aria-expanded={open} aria-controls={list} onClick={() => setOpen((v) => !v)}>
        {label}
        <ICON.expand size={14} aria-hidden="true" />
      </button>
      <ul id={list} className="dev-menu-list" aria-label={label} style={{ '--dev-x': `${x}px` } as CSSProperties}>
        {links.map(([path, name]) => (
          <li key={path}>
            <Link reloadDocument className="dev-menu-item" to={path} onClick={() => setOpen(false)}>{name}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
