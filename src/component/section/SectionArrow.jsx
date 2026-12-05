const arrowClass = 'd-flex h-8 w-8 flex-shrink-0 align-items-center justify-content-center text-neutral-900 transition-colors hover-text-neutral-600';

export default function SectionArrow({ link }) {
  const href = String(link?.href || '').trim();
  if (!link?.enabled || !href) return null;

  const external = link.target === 'external';
  return (
    <a
      href={href}
      aria-label={external ? 'Buka tautan eksternal' : 'Buka tautan'}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      className={arrowClass}
    >
      <span className="material-symbols-outlined text-[22px]">arrow_forward</span>
    </a>
  );
}
