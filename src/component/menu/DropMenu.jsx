function MenuIcon({ name }) {
  return <span className="material-symbols-outlined text-[20px] leading-none">{name || 'link'}</span>;
}

function ItemLink({ href, className, children }) {
  const external = /^https?:\/\//i.test(href || '') || String(href || '').startsWith('mailto:') || String(href || '').startsWith('tel:');
  return (
    <a
      href={href || '#'}
      className={className}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
    >
      {children}
    </a>
  );
}

export function DropdownMenu({ items = [] }) {
  const menuItems = items || [];
  const itemsPerColumn = 6;
  const columns = Math.max(1, Math.ceil(menuItems.length / itemsPerColumn));
  const columnedItems = Array.from({ length: columns }, (_, index) => (
    menuItems.slice(index * itemsPerColumn, (index + 1) * itemsPerColumn)
  ));
  const wide = menuItems.length > itemsPerColumn;

  const itemClass = 'd-flex align-items-center justify-content-start gap-3 rounded-lg px-4 py-2 text-start text-neutral-800 transition-colors hover-bg-neutral-100 hover-text-neutral-950';

  const renderItem = (item, key) => (
    <ItemLink key={key} href={item.href} className={`${itemClass} ${wide ? 'text-nowrap' : ''}`}>
      <span className="d-inline-flex h-5 w-5 flex-shrink-0 align-items-center justify-content-center text-neutral-800 dark-text-zinc-200">
        <MenuIcon name={item.iconName || item.icon} />
      </span>
      <span>{item.label}</span>
    </ItemLink>
  );

  return (
    <div className="position-absolute left-1/2 top-0 z-50 mt-0 w-[min(600px,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-lg border border-neutral-200 dark-border-white/10 bg-white dark-bg-zinc-900 p-4 fw-semibold text-neutral-900 dark-text-zinc-100 shadow-[0_16px_40px_rgba(0,0,0,0.16)]">
      {wide ? (
        <div className="d-grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {columnedItems.map((column, columnIndex) => (
            <div key={columnIndex} className="d-flex flex-column gap-2">
              {column.map((item, itemIndex) => renderItem(item, itemIndex))}
            </div>
          ))}
        </div>
      ) : (
        <div className="d-flex flex-column gap-2">
          {menuItems.map((item, index) => renderItem(item, index))}
        </div>
      )}
    </div>
  );
}
