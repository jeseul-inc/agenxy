import { groups } from './messages/scenarios';
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { ICON } from '../icons';
import { SITE } from './messages/site';

import { catalog, catalogPaths } from './messages/catalog';

export function DevMenu({ group = 'developers' }: { group?: 'products' | 'solutions' | 'developers' }) {
  const { t, locale } = useI18n();
  const label = group === 'developers' ? t('dev.label') : t(group === 'products' ? 'nav.products' : 'nav.solutions');
  const links =
    group === 'developers'
      ? [
          ['/manual', catalog['/manual'][locale][0]],
          [SITE.docsPath, t('dev.docs')],
          [SITE.changelogPath, t('dev.changelog')],
          ['/open-source', catalog['/open-source'][locale][0]],
        ]
      : catalogPaths.filter((path) => path.startsWith('/' + group + '/')).map((path) => [path, catalog[path][locale][0]]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const list = useId();
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        ref.current?.querySelector('button')?.focus();
      }
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  return (
    <div
      ref={ref}
      className={`dev-menu${open ? ' is-open' : ''}`}
      data-testid={group === 'developers' ? 'dev-menu' : group}
      data-group={group}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        className="dev-menu-toggle"
        aria-expanded={open}
        aria-controls={list}
        onClick={() => setOpen((v) => !v)}
      >
        {label}
        <ICON.expand size={14} aria-hidden="true" />
      </button>
      <ul id={list} className="dev-menu-list" aria-label={label}>
        {group === 'solutions'
          ? groups.map((title, index) => (
              <li className="catalog-group" key={title.en}>
                <strong>{title[locale]}</strong>
                <ul>
                  {links
                    .filter(([path]) => (path === '/solutions/implementation') === (index === 0))
                    .map(([path, name]) => (
                      <li key={path}>
                        <Link reloadDocument className="dev-menu-item" to={path} onClick={() => setOpen(false)}>
                          {name}
                        </Link>
                      </li>
                    ))}
                </ul>
              </li>
            ))
          : links.map(([path, name]) => (
              <li key={path}>
                <Link reloadDocument className="dev-menu-item" to={path} onClick={() => setOpen(false)}>
                  {name}
                </Link>
              </li>
            ))}
      </ul>
    </div>
  );
}
