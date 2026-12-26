import { groups, subscription } from './messages/scenarios';
import { useEffect, useId, useRef, type Dispatch, type SetStateAction } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { ICON } from '../icons';
import { SITE } from './messages/site';

import { catalog, catalogPaths } from './messages/catalog';

export type MenuGroup = 'products' | 'solutions' | 'developers';
export function DevMenu({
  group,
  active,
  setActive,
}: {
  group: MenuGroup;
  active: MenuGroup | null;
  setActive: Dispatch<SetStateAction<MenuGroup | null>>;
}) {
  const { t, locale } = useI18n();
  const label = group === 'developers' ? t('dev.label') : t(group === 'products' ? 'nav.products' : 'nav.solutions');
  const links =
    group === 'developers'
      ? [
          ['/manual', catalog['/manual'][locale][0]],
          ['/developers', t('dev.docs')],
          [SITE.changelogPath, t('dev.changelog')],
          ['/open-source', catalog['/open-source'][locale][0]],
        ]
      : (group === 'products'
          ? (['/products/office', '/products/agents', '/products/knowledge'] as const)
          : [
              '/solutions/implementation' as const,
              '/products/knowledge' as const,
              ...catalogPaths.filter((path) => path.startsWith('/solutions/') && path !== '/solutions/implementation'),
            ]
        ).map((path) => [
          path,
          group === 'solutions' && path === '/products/knowledge' ? subscription[locale] : catalog[path][locale][0],
        ]);
  const open = active === group;
  const close = () => setActive((current) => (current === group ? null : current));
  const hoverOpened = useRef(false);
  const ref = useRef<HTMLDivElement>(null);
  const list = useId();
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close();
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
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse' || open) return;
        hoverOpened.current = true;
        setActive(group);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse' && !e.currentTarget.querySelector('a:focus-visible')) {
          hoverOpened.current = false;
          close();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <button
        type="button"
        className="dev-menu-toggle"
        aria-expanded={open}
        aria-controls={list}
        onClick={(e) => {
          if (open && !(hoverOpened.current && e.detail > 0)) close();
          else setActive(group);
          hoverOpened.current = false;
        }}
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
                    .filter(
                      ([path]) => (path === '/solutions/implementation' || path === '/products/knowledge') === (index === 0),
                    )
                    .map(([path, name]) => (
                      <li key={path}>
                        <Link reloadDocument className="dev-menu-item" to={path} onClick={() => close()}>
                          {name}
                        </Link>
                      </li>
                    ))}
                </ul>
              </li>
            ))
          : links.map(([path, name]) => (
              <li key={path}>
                <Link reloadDocument className="dev-menu-item" to={path} onClick={() => close()}>
                  {name}
                </Link>
              </li>
            ))}
      </ul>
    </div>
  );
}
