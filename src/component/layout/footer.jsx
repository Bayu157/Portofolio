import { useEffect, useState } from 'react';
import { getNav } from '../../cms/api.js';
import { defaultAboutText, isExternalHref, normalizeAbout, normalizeFooter, normalizeSocial } from '../../cms/navigation.js';
import { SocialGlyph, defaultSocials } from './Hero.jsx';

const QUICK_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/portofolio', label: 'Portfolio' },
  { href: '/contact', label: 'Contact' },
];

function FooterLink({ href, children, className = '' }) {
  const external = isExternalHref(href);
  return (
    <a href={href || '#'} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} className={`text-sm text-neutral-700 transition-colors hover-text-neutral-950 dark-text-zinc-300 dark-hover-text-white ${className}`}>
      {children}
    </a>
  );
}

export const Footer = ({ name = 'Bayu' }) => {
  const [extraLinks, setExtraLinks] = useState([]);
  const [about, setAbout] = useState(defaultAboutText);
  const [socials, setSocials] = useState(defaultSocials);
  const year = new Date().getFullYear();

  useEffect(() => {
    let stop = false;
    getNav().then((nav) => {
      if (stop) return;
      const known = new Set(QUICK_LINKS.map((link) => link.href));
      const links = normalizeFooter(nav.footer).flatMap((column) => column.footer_children_item.map((child) => ({
        href: child.footer_child_link,
        label: child.footer_child_title,
      }))).filter((link) => link.label && link.href && link.href !== '/blog' && !known.has(link.href));
      setExtraLinks(links);
      setAbout(normalizeAbout(nav.about) || defaultAboutText);
      const nextSocial = normalizeSocial(nav.social);
      if (nextSocial.length) setSocials(nextSocial);
    }).catch(() => {
      if (!stop) setExtraLinks([]);
    });
    return () => {
      stop = true;
    };
  }, []);

  const links = [...QUICK_LINKS, ...extraLinks];

  return (
    <footer className="mt-auto w-100 min-w-0 border-t border-neutral-200 bg-white/80 text-neutral-900 backdrop-blur pb-[calc(4rem+env(safe-area-inset-bottom))] dark-border-white/10 dark-bg-[#111111] dark-text-white md-pb-0">
      <div className="mx-auto d-grid w-100 max-w-7xl grid-cols-2 gap-y-6 px-4 py-8 sm-px-6 md-grid-cols-3 md-gap-x-6 md-gap-y-8 md-py-12">
        <section className="col-span-2 text-center md-col-span-1 text-md-start">
          <h2 className="text-xs fw-semibold text-uppercase tracking-[0.16em] text-neutral-500 md-text-sm dark-text-zinc-400">About</h2>
          <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-neutral-600 md-mx-0 md-mt-4 dark-text-zinc-300">
            {about}
          </p>
        </section>

        <nav aria-label="Tautan cepat" className="d-none md-col-span-1 d-md-block">
          <h2 className="text-start text-sm fw-semibold text-uppercase tracking-[0.16em] text-neutral-500 dark-text-zinc-400">Quick links</h2>
          <ul className="mt-4 d-flex flex-column gap-2.5">
            {links.map((link) => (
              <li key={`${link.href}-${link.label}`}>
                <FooterLink href={link.href} className="d-inline-flex hover-underline hover-underline-offset-4">
                  {link.label}
                </FooterLink>
              </li>
            ))}
          </ul>
        </nav>

        <section className="col-span-2 md-col-span-1">
          <h2 className="text-center text-xs fw-semibold text-uppercase tracking-[0.16em] text-neutral-500 text-md-start md-text-sm dark-text-zinc-400">Social</h2>
          <div className="mt-3 d-flex flex-wrap justify-content-center gap-2 justify-content-md-start">
            {socials.map((social, index) => {
              const external = isExternalHref(social.url);
              return (
                <a
                  key={`${social.label}-${social.icon}-${index}`}
                  href={social.url || '#'}
                  aria-label={social.label}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noreferrer' : undefined}
                  className="d-flex h-9 w-9 align-items-center justify-content-center rounded-lg border border-neutral-200 text-neutral-800 transition-colors hover-bg-neutral-900 hover-text-white dark-border-white/15 dark-text-zinc-200 dark-hover-bg-white dark-hover-text-[#111111]"
                >
                  <SocialGlyph name={social.icon} />
                </a>
              );
            })}
          </div>
        </section>
      </div>

      <p className="border-t border-neutral-200 px-4 py-4 text-center text-xs text-neutral-500 sm-text-sm dark-border-white/10 dark-text-zinc-400">
        &copy; {year} {name}. All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;
