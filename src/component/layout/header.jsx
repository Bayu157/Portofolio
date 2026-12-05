import { useEffect, useRef, useState } from 'react';
import { getNav } from '../../cms/api.js';
import { isExternalHref, normalizeNav } from '../../cms/navigation.js';
import { DropdownMenu } from '../menu/DropMenu.jsx';

const FALLBACK_NAV = [
  { key: 'home', label: 'Home', type: 'link', href: '/' },
  { key: 'about', label: 'About', type: 'link', href: '/about' },
  { key: 'portfolio', label: 'Portfolio', type: 'link', href: '/portofolio' },
  { key: 'contact', label: 'Contact', type: 'link', href: '/contact' },
  { key: 'blog', label: 'Blog', type: 'link', href: '/blog' },
];

function withBlog(items) {
  const hasBlog = items.some((item) => item.href === '/blog' || (item.type === 'dropdown' && (item.items || []).some((child) => child.href === '/blog')));
  if (hasBlog) return items;
  return [...items, { key: 'blog', label: 'Blog', type: 'link', href: '/blog' }];
}

function NavAnchor({ href = '#', className, children, onClick }) {
  const external = isExternalHref(href);
  return (
    <a
      href={href || '#'}
      className={className}
      onClick={onClick}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
    >
      {children}
    </a>
  );
}

function Chevron({ open }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-3 w-3 flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
    </svg>
  );
}

export const Header = ({ embedded = false, items, brand = 'Bayu' }) => {
  const [storedNav, setStoredNav] = useState(null);

  useEffect(() => {
    if (items !== undefined) return undefined;
    let stop = false;
    getNav().then((nav) => {
      if (!stop) setStoredNav(normalizeNav(nav.menu));
    }).catch(() => {
      if (!stop) setStoredNav([]);
    });
    return () => {
      stop = true;
    };
  }, [items]);

  const source = items !== undefined
    ? normalizeNav(items || [])
    : (storedNav === null ? [] : (storedNav.length > 0 ? storedNav : FALLBACK_NAV));
  const navItems = source.length
    ? withBlog(source).filter((item) => item.label !== 'Experience' && item.href !== '#experience')
    : [];

  const [activeDropdown, setActiveDropdown] = useState(null);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const dropdownTimeoutRef = useRef(null);

  const toggleTheme = () => {
    const next = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', next);
    document.documentElement.setAttribute('data-bs-theme', next ? 'dark' : 'light');
    localStorage.setItem('theme', next ? 'dark' : 'light');
    setDark(next);
  };

  const openDropdown = (key) => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    setActiveDropdown(key);
  };

  const closeDropdown = () => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    dropdownTimeoutRef.current = setTimeout(() => setActiveDropdown(null), 250);
  };

  const position = embedded ? 'position-relative' : 'position-fixed inset-x-0 top-0';

  return (
    <header className={`${position} z-50 w-100 min-w-0`}>
      <div className="h-20 w-100 border-b border-neutral-200/70 bg-white/92 backdrop-blur-md dark-border-white/10 dark-bg-[#12141b]/92">
      <nav className="position-relative mx-auto d-flex h-20 max-w-7xl align-items-center px-4 md-px-8">
        <a href="/" aria-label={brand} className="z-10 flex-shrink-0 text-lg fw-bold tracking-tight text-neutral-950 dark-text-zinc-50">
          {brand}
        </a>
        <div className="position-absolute left-1/2 d-none -translate-x-1/2 align-items-center justify-content-center gap-6 d-md-flex">
          {navItems.map((item) => {
            if (item.type === 'link') {
              return (
                <NavAnchor
                  key={item.key}
                  href={item.href}
                  className="position-relative text-sm fw-semibold tracking-tight text-neutral-800 dark-text-zinc-200 transition-colors duration-300 after-absolute after--bottom-1.5 after-left-0 after-h-[2px] after-w-full after-origin-left after-scale-x-0 after-rounded-lg after-bg-neutral-900 dark-after-bg-zinc-100 after-transition-transform after-duration-300 after-ease-out after-content-[''] hover-text-neutral-950 dark-hover-text-white hover-after-scale-x-100"
                >
                  {item.label}
                </NavAnchor>
              );
            }

            return (
              <div
                key={item.key}
                className="position-relative py-3"
                onMouseEnter={() => openDropdown(item.key)}
                onMouseLeave={closeDropdown}
              >
                <button
                  type="button"
                  onClick={() => setActiveDropdown((current) => (current === item.key ? null : item.key))}
                  className="cursor-pointer d-flex align-items-center gap-1.5 text-sm fw-semibold tracking-tight text-neutral-800 dark-text-zinc-200 transition-colors hover-text-neutral-950 dark-hover-text-white"
                >
                  <span>{item.label}</span>
                  <Chevron open={activeDropdown === item.key} />
                </button>
              </div>
            );
          })}
        </div>

        {activeDropdown ? (
          <div
            className="position-absolute left-1/2 top-full z-50 d-none w-100 -translate-x-1/2 pt-1 d-md-block"
            onMouseEnter={() => openDropdown(activeDropdown)}
            onMouseLeave={closeDropdown}
          >
            <DropdownMenu items={navItems.find((item) => item.key === activeDropdown)?.items} />
          </div>
        ) : null}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
          className="cursor-pointer ms-auto d-flex h-10 w-10 align-items-center justify-content-center rounded-lg text-neutral-800 dark-text-zinc-200 hover-bg-neutral-100 dark-text-zinc-100 dark-hover-bg-white/10"
        >
          <span className="material-symbols-outlined text-[22px]">{dark ? 'light_mode' : 'dark_mode'}</span>
        </button>
      </nav>
      </div>
    </header>
  );
};

export default Header;
