function MenuIcon({ name }) {
  return <span className="material-symbols-outlined text-[20px] leading-none">{name || 'link'}</span>;
}

export default function MSubMenu({ title, items = [], isActive, onToggle, onItemClick }) {
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        className="cursor-pointer d-flex w-100 align-items-center justify-content-between text-start fw-bold tracking-tight text-neutral-900 dark-text-zinc-100"
      >
        {title}
        <svg
          viewBox="0 0 24 24"
          className={`h-4 w-4 transition-transform ${isActive ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {isActive ? (
        <div className="ml-4 mt-3 space-y-2">
          {(items || []).map((item, index) => {
            const external = /^https?:\/\//i.test(item.href || '');
            return (
              <a
                key={item.href || index}
                href={item.href || '#'}
                target={external ? '_blank' : undefined}
                rel={external ? 'noreferrer' : undefined}
                onClick={onItemClick}
                className="d-flex align-items-center gap-2 py-1 fw-semibold text-neutral-700 dark-text-zinc-300 transition-colors hover-text-neutral-950 dark-hover-text-white"
              >
                <MenuIcon name={item.iconName || item.icon} />
                <span>{item.label}</span>
              </a>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
