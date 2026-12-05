import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getNav } from '../../cms/api.js';
import { isExternalHref, normalizeNav } from '../../cms/navigation.js';

const FALLBACK_NAV = [
  { key: 'home', label: 'Home', href: '/', icon: 'home' },
  { key: 'about', label: 'About', href: '/about', icon: 'person' },
  { key: 'portfolio', label: 'Portfolio', href: '/portofolio', icon: 'grid_view' },
  { key: 'contact', label: 'Contact', href: '/contact', icon: 'mail' },
  { key: 'blog', label: 'Blog', href: '/blog', icon: 'article' },
];

const ICONS = {
  home: 'home',
  about: 'person',
  portfolio: 'grid_view',
  portofolio: 'grid_view',
  contact: 'mail',
  blog: 'article',
};

function iconFor(item) {
  const key = String(item.key || item.label || '').toLowerCase();
  const href = String(item.href || '').toLowerCase();
  if (ICONS[key]) return ICONS[key];
  if (href === '/' || href === '') return 'home';
  const match = Object.entries(ICONS).find(([name]) => href.includes(name));
  return match ? match[1] : 'circle';
}

function flatten(items) {
  return (items || []).flatMap((item) => {
    if (item.type === 'dropdown') return flatten(item.items);
    return [{ ...item, href: item.href || '/' }];
  });
}

export default function BottomNav() {
  const location = useLocation();
  const [items, setItems] = useState(FALLBACK_NAV);

  useEffect(() => {
    let stop = false;
    getNav().then((nav) => {
      if (stop) return;
      const list = flatten(normalizeNav(nav.menu)).filter((item) => item.label !== 'Experience' && item.href !== '#experience');
      setItems(list.length ? list : FALLBACK_NAV);
    }).catch(() => {
      if (!stop) setItems(FALLBACK_NAV);
    });
    return () => {
      stop = true;
    };
  }, []);

  return (
    <nav aria-label="Menu bawah" className="position-fixed inset-x-0 bottom-0 z-[70] border-t border-neutral-200 dark-border-white/10 bg-white dark-bg-zinc-900 d-md-none" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <ul className="d-flex h-16 w-100 align-items-stretch">
        {items.map((item) => {
          const href = item.href || '/';
          const active = location.pathname === href || (href !== '/' && location.pathname.startsWith(href));
          const external = isExternalHref(href);
          return (
            <li key={item.key || href} className="min-w-0 flex-fill">
              <a
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noreferrer' : undefined}
                aria-current={active ? 'page' : undefined}
                className={`d-flex h-100 flex-column align-items-center justify-content-center gap-0.5 ${active ? 'text-neutral-950 dark-text-zinc-50' : 'text-neutral-400 dark-text-zinc-500'}`}
              >
                <span className="material-symbols-outlined text-[22px]">{iconFor(item)}</span>
                <span className={`text-truncate text-[10px] ${active ? 'fw-semibold' : 'fw-medium'}`}>{item.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
