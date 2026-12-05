
import profileImg from '../../assets/404.jpg';
import { useMediaUrl } from '../../cms/useCms.js';

export const SOCIAL_ICON_OPTIONS = [
  { value: 'website', label: 'Website' },
  { value: 'github', label: 'GitHub' },
  { value: 'twitter', label: 'X / Twitter' },
  { value: 'email', label: 'Email' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'youtube', label: 'YouTube' },
];

const iconClass = 'w-[18px] h-[18px]';

export function SocialGlyph({ name }) {
  if (name === 'github') {
    return (
      <svg className={iconClass} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
      </svg>
    );
  }
  if (name === 'twitter') {
    return (
      <svg className={iconClass} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }
  if (name === 'email') {
    return (
      <svg className={iconClass} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    );
  }
  if (name === 'linkedin') {
    return (
      <svg className={iconClass} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4.98 3.5C4.98 4.88 3.88 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8.5h4V24h-4V8.5zM8.5 8.5h3.8v2.1h.1c.5-1 1.8-2.1 3.8-2.1 4 0 4.8 2.6 4.8 6V24h-4v-7.7c0-1.8 0-4.1-2.5-4.1s-2.9 2-2.9 4V24h-4V8.5z" />
      </svg>
    );
  }
  if (name === 'instagram') {
    return (
      <svg className={iconClass} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (name === 'youtube') {
    return (
      <svg className={iconClass} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M23 12.2s0-3.2-.4-4.6c-.2-.9-.9-1.6-1.8-1.8C19.2 5.4 12 5.4 12 5.4s-7.2 0-8.8.4c-.9.2-1.6.9-1.8 1.8C1 9 1 12.2 1 12.2s0 3.2.4 4.6c.2.9.9 1.6 1.8 1.8 1.6.4 8.8.4 8.8.4s7.2 0 8.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.4.4-4.6.4-4.6zM9.8 15.5v-6.6l6.2 3.3-6.2 3.3z" />
      </svg>
    );
  }
  return (
    <svg className={iconClass} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
    </svg>
  );
}

export const defaultSocials = [
  { label: 'Portfolio', url: '#', icon: 'website' },
  { label: 'GitHub', url: '#', icon: 'github' },
  { label: 'Twitter', url: '#', icon: 'twitter' },
  { label: 'Email', url: '#', icon: 'email' },
];

function SocialLinks({ links, className = '' }) {
  return (
    <div className={['d-flex flex-wrap align-items-center gap-3', className].filter(Boolean).join(' ')}>
      {links.map((social, index) => {
        const externalSocial = String(social.url || '').startsWith('http');
        return (
          <a
            key={`${social.label || 'social'}-${index}`}
            href={social.url || '#'}
            aria-label={social.label || 'Sosial media'}
            target={externalSocial ? '_blank' : undefined}
            rel={externalSocial ? 'noreferrer' : undefined}
            className="d-flex h-9 w-9 align-items-center justify-content-center rounded-lg border border-neutral-200 dark-border-white/10 bg-white dark-bg-zinc-900 text-neutral-900 dark-text-zinc-100 shadow-sm transition-[transform,border-color,box-shadow] duration-300 hover--translate-y-0.5 hover-border-neutral-300 hover-shadow-md sm-h-12 sm-w-12"
          >
            <SocialGlyph name={social.icon} />
          </a>
        );
      })}
    </div>
  );
}

const descriptionData = [
  { text: "Transforming complex challenges into ", bold: false },
  { text: "immersive, high-performance 3D web experiences", bold: true },
  { text: " through ", bold: false },
  { text: "elegant engineering", bold: true },
  { text: " and creative vision.", bold: false }
];

export const HeroSection = ({
  name = 'Marcello Bayu Denar W',
  role = 'Software Engineer',
  description,
  image,
  buttonLabel = 'Get in touch',
  buttonHref = '/contact',
  buttonTarget = 'internal',
  portfolioLabel = 'View portfolio',
  portfolioHref = '/portofolio',
  portfolioTarget = 'internal',
  socials,
  variant = 'stacked',
}) => {
  const photo = useMediaUrl(image) || profileImg;
  const links = Array.isArray(socials) ? socials : defaultSocials;
  const external = buttonTarget === 'external';
  const portfolioExternal = portfolioTarget === 'external';
  const copy = description
    ? description
    : descriptionData.map((segment) => segment.text).join('');

  if (variant === 'panel') {
    return (
      <section className="d-flex h-auto flex-column text-neutral-900 dark-text-zinc-100">
        <header className="d-flex align-items-center gap-3">
          <div className="w-14 h-14 flex-shrink-0 p-[2px] bg-gradient-to-tr from-neutral-400 to-neutral-200 rounded-lg">
            <div className="w-100 h-100 rounded-lg bg-neutral-100 dark-bg-white/10 border border-neutral-200 dark-border-white/10 overflow-hidden">
              <img src={photo} alt={name} className="w-100 h-100 object-cover" />
            </div>
          </div>
          <div className="d-flex min-w-0 flex-fill flex-column">
            <h1 className="text-balance text-sm fw-bold leading-tight tracking-tight">{name}</h1>
            <p className="mt-0.5 text-xs text-neutral-800 dark-text-zinc-200">{role}</p>
          </div>
        </header>
        <p className="mt-4 text-xs leading-relaxed text-neutral-800 dark-text-zinc-200">{copy}</p>
        <div className="mt-6 d-flex gap-4">
          {links.map((social, index) => (
            <a
              key={`${social.label || 'social'}-${index}`}
              href={social.url || '#'}
              className="text-neutral-900 dark-text-zinc-100 hover-text-neutral-600 transition-colors d-flex align-items-center justify-content-center"
              aria-label={social.label || 'Sosial media'}
              target={String(social.url || '').startsWith('http') ? '_blank' : undefined}
              rel={String(social.url || '').startsWith('http') ? 'noreferrer' : undefined}
            >
              <SocialGlyph name={social.icon} />
            </a>
          ))}
        </div>
        <a
          href={buttonHref || '#'}
          target={external ? '_blank' : undefined}
          rel={external ? 'noreferrer' : undefined}
          className="mt-8 d-inline-flex w-fit align-items-center justify-content-center px-6 py-3.5 rounded-lg bg-neutral-900 dark-bg-zinc-100 text-white dark-text-zinc-950 hover-bg-neutral-800 dark-hover-bg-zinc-200 shadow-sm transition-all fw-semibold text-sm"
        >
          <span className="material-symbols-outlined mr-2 text-[18px]">send</span>
          <span>{buttonLabel}</span>
        </a>
      </section>
    );
  }

  return (
    <section className="hero-dots position-relative isolate d-flex w-100 min-w-0 flex-column justify-content-center py-8 font-sans text-neutral-900 dark-text-zinc-100 antialiased sm-py-12 md-min-h-[calc(100svh-4rem)] md-py-20">

      <div className="d-grid w-100 align-items-center gap-8 md-grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] md-gap-16">
      <div className="d-flex w-100 flex-column gap-5 md-gap-8">

        <div className="d-flex flex-column gap-2 md-gap-4">
          <h1 className="text-gradient text-3xl font-extrabold leading-[1.1] tracking-tight sm-text-5xl lg-text-6xl">
            {name}
          </h1>
        </div>

        <p className="max-w-2xl text-pretty text-justify text-sm leading-relaxed text-neutral-600 dark-text-zinc-400 sm-text-lg md-text-xl">
          {description
            ? description
            : descriptionData.map((segment, index) => (
              segment.bold ? (
                <strong key={index} className="fw-semibold text-neutral-950 dark-text-zinc-50">
                  {segment.text}
                </strong>
              ) : (
                <span key={index}>{segment.text}</span>
              )
            ))}
        </p>

        <div className="d-flex flex-wrap align-items-center gap-2 sm-gap-3">
          <a
            href={buttonHref || '#'}
            target={external ? '_blank' : undefined}
            rel={external ? 'noreferrer' : undefined}
            className="press group d-inline-flex align-items-center justify-content-center gap-1.5 rounded-lg bg-neutral-900 dark-bg-zinc-100 px-4 py-2 text-xs fw-semibold text-white dark-text-zinc-950 shadow-sm transition-[transform,background-color] duration-300 hover--translate-y-0.5 hover-bg-neutral-800 dark-hover-bg-zinc-200 sm-gap-2 sm-px-6 sm-py-3.5 sm-text-base sm-shadow-[0_10px_24px_rgba(0,0,0,0.18)]"
          >
            <span className="material-symbols-outlined text-[16px] transition-transform duration-300 group-hover-translate-x-0.5 sm-text-[18px]">send</span>
            <span>{buttonLabel}</span>
          </a>
          <a
            href={portfolioHref || '#'}
            target={portfolioExternal ? '_blank' : undefined}
            rel={portfolioExternal ? 'noreferrer' : undefined}
            className="press group d-inline-flex align-items-center justify-content-center gap-1.5 rounded-lg border border-neutral-300 dark-border-white/15 bg-white dark-bg-zinc-900 px-4 py-2 text-xs fw-semibold text-neutral-900 dark-text-zinc-100 shadow-sm transition-[transform,border-color] duration-300 hover--translate-y-0.5 hover-border-neutral-900 dark-hover-border-zinc-100 sm-gap-2 sm-px-6 sm-py-3.5 sm-text-base"
          >
            {portfolioLabel}
            <span className="material-symbols-outlined text-[16px] transition-transform duration-300 group-hover-translate-x-0.5 sm-text-[18px]">arrow_outward</span>
          </a>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-x-3 gap-y-2">
          <span className="text-[10px] fw-semibold text-uppercase tracking-[0.18em] text-neutral-500 dark-text-zinc-400 sm-text-xs">Find me on</span>
          <SocialLinks links={links} className="gap-2" />
        </div>
      </div>

      <div className="position-relative mx-auto order-first h-44 w-44 mw-100 sm-h-72 sm-w-72 md-order-none lg-h-[22rem] lg-w-[22rem]">
        <div className="position-absolute inset-0 translate-x-3 translate-y-3 rounded-lg border border-neutral-300 bg-white/60 sm-translate-x-5 sm-translate-y-5 dark-border-white/15 dark-bg-white/10" aria-hidden="true" />
        <div className="position-relative h-100 w-100 rounded-lg bg-gradient-to-br from-indigo-200 via-white to-sky-200 p-1.5 shadow-[0_24px_60px_-24px_rgba(30,41,59,0.45)] dark-from-indigo-500/40 dark-via-zinc-800 dark-to-sky-500/30">
          <img
            src={photo}
            alt={name}
            className="h-100 w-100 rounded-lg object-cover"
            fetchPriority="high"
            decoding="async"
          />
        </div>
      </div>
      </div>
    </section>
  );
};

export default HeroSection;