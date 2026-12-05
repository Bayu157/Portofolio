export default function SectionHeading({ index, eyebrow, title, description, action, as: Tag = 'h2' }) {
  return (
    <header className="mb-6 d-flex flex-row align-items-center justify-content-between gap-3 sm-mb-8 md-mb-10">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="d-inline-flex h-8 align-items-center gap-2 rounded-lg border border-neutral-200 dark-border-white/10 bg-white/80 dark-bg-zinc-900/80 px-3 text-[11px] fw-semibold text-uppercase tracking-[0.2em] text-neutral-700 dark-text-zinc-300 shadow-sm backdrop-blur sm-h-auto sm-py-1.5">
            {index ? <span className="font-mono tracking-normal text-neutral-400 dark-text-zinc-500">{index}</span> : null}
            {index ? <span className="h-3 w-px bg-neutral-300 dark-bg-white/25" aria-hidden="true" /> : null}
            {eyebrow}
          </p>
        ) : null}
        {title ? <Tag className={`${eyebrow ? 'mt-4' : ''} text-balance text-3xl fw-bold tracking-tight text-neutral-950 dark-text-zinc-50 md-text-4xl`}>{title}</Tag> : null}
        {description ? <p className="mt-3 text-pretty text-base leading-relaxed text-neutral-600 dark-text-zinc-400">{description}</p> : null}
      </div>
      {action}
    </header>
  );
}

export function SectionLink({ href, children }) {
  return (
    <a
      href={href}
      className="group d-inline-flex h-8 w-fit flex-shrink-0 align-items-center gap-1 rounded-lg border border-neutral-300 dark-border-white/15 bg-white dark-bg-zinc-900 px-2 text-[10px] fw-semibold text-neutral-900 dark-text-zinc-100 shadow-sm transition-colors hover-border-neutral-900 dark-hover-border-zinc-100 sm-h-auto sm-gap-2 sm-px-4 sm-py-2 sm-text-sm"
    >
      {children}
      <span className="material-symbols-outlined text-[14px] transition-transform duration-300 group-hover-translate-x-0.5 sm-text-[18px]">arrow_forward</span>
    </a>
  );
}
