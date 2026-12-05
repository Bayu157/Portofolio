const defaultItems = [
  { icon: 'devices', text: 'Tampilan desktop dan tablet sedang dalam tahap pengembangan.' },
  { icon: 'smartphone', text: 'Saat ini dioptimalkan untuk tampilan mobile.' },
  { icon: 'aspect_ratio', text: 'Kecilkan resolusi browser (< 768px) untuk melihat tampilan mobile.' },
];

export const DevNotice = ({
  embedded = false,
  title = 'Tahap Pengembangan',
  subtitle = 'Tampilan Desktop & Tablet',
  items,
}) => {
  const list = Array.isArray(items) && items.length > 0 ? items : defaultItems;

  return (
    <div className={embedded
      ? 'flex w-full items-center justify-center p-6'
      : 'hidden md-flex fixed inset-0 z-50 items-center justify-center p-6'}
    >
      {/* Template card matching TechStackCard style */}
      <div className="w-full max-w-md bg-white dark-bg-zinc-900 shadow-sm border border-neutral-300 dark-border-white/15 rounded-lg overflow-hidden p-6 flex flex-col gap-4 relative group">
        {/* Header matching TechStackCard */}
        <div className="flex flex-row items-center gap-4 pb-4 border-b border-neutral-200 dark-border-white/10">
          <div className="w-12 h-12 rounded-lg bg-neutral-100 dark-bg-white/10 border border-neutral-200 dark-border-white/10 flex items-center justify-center text-neutral-900 dark-text-zinc-100 shrink-0">
            <span className="material-symbols-outlined text-[24px]">
              construction
            </span>
          </div>
          <div className="flex flex-col">
            <h3 className="font-sans text-xl font-bold text-neutral-900 dark-text-zinc-100">
              {title}
            </h3>
            <p className="font-sans text-xs text-neutral-800 dark-text-zinc-200">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Divide list matching TechStackCard */}
        <ul className="flex flex-col divide-y divide-neutral-200 dark-divide-white/10">
          {list.map((item) => (
            <li key={item.icon + item.text} className="py-2.5 flex items-center gap-3 px-2 -mx-2 rounded-lg">
              <span className="material-symbols-outlined text-neutral-900 dark-text-zinc-100 text-[20px]">
                {item.icon}
              </span>
              <span className="font-sans text-sm font-medium text-neutral-900 dark-text-zinc-100">
                {item.text}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default DevNotice;
