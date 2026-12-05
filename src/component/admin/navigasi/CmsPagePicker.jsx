import { useEffect, useMemo, useState } from 'react';
import { cmsPagePath, toPublicPath } from '../../../cms/navigation.js';
import { Icon } from '../ui.jsx';

const NAV_ICONS = [
  'link', 'home', 'info', 'person', 'mail', 'call', 'public', 'language',
  'article', 'description', 'menu_book', 'school', 'work', 'badge',
  'folder', 'image', 'videocam', 'calendar_month', 'location_on', 'groups',
  'campaign', 'star', 'bookmark', 'news', 'lightbulb', 'hub', 'route',
  'account_balance', 'apartment', 'handshake', 'science', 'travel_explore',
];

const labelClass = 'mb-1 d-block text-[11px] fw-semibold text-uppercase tracking-wider text-slate-500';
const inputClass = 'h-10 w-100 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus-border-slate-800';

export function LinkKindToggle({ value, onChange }) {
  const options = [
    { id: 'internal', label: 'Internal', hint: 'Halaman / path situs' },
    { id: 'external', label: 'Eksternal', hint: 'URL di luar situs' },
  ];

  return (
    <div>
      <span className={labelClass}>Jenis tautan</span>
      <div className="d-grid grid-cols-2 gap-2">
        {options.map((option) => {
          const active = value === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              className={`cursor-pointer rounded-lg border-2 p-2.5 text-start ${
                active
                  ? 'border-blue-600 bg-blue-50 fw-bold text-blue-900'
                  : 'border-slate-200 bg-white fw-medium text-slate-600'
              }`}
            >
              <span className="d-block text-xs">{option.label}</span>
              <span className={`mt-0.5 d-block text-[10px] fw-medium ${active ? 'text-blue-800/80' : 'text-slate-500'}`}>
                {option.hint}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function CmsPagePickerModal({ open, value = '', pages = [], onClose, onSelect }) {
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (open) setSearch('');
  }, [open]);

  const activeHref = toPublicPath(value);
  const query = search.trim().toLowerCase();
  const filtered = useMemo(() => pages.filter((page) => {
    if (!query) return true;
    const href = cmsPagePath(page.slug).toLowerCase();
    return String(page.title || '').toLowerCase().includes(query)
      || String(page.slug || '').toLowerCase().includes(query)
      || href.includes(query);
  }), [pages, query]);

  if (!open) return null;

  return (
    <div className="position-fixed inset-0 z-[80] d-flex align-items-center justify-content-center p-4" role="dialog" aria-modal="true">
      <button type="button" aria-label="Tutup" className="cursor-pointer position-fixed inset-0 bg-slate-900/45" onClick={onClose} />
      <div className="position-relative d-flex h-[70vh] max-h-[70vh] w-11/12 max-w-2xl flex-column overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-800 shadow-xl">
        <div className="d-flex align-items-start justify-content-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="d-flex align-items-center gap-2">
            <div className="d-flex h-8 w-8 align-items-center justify-content-center rounded-lg bg-blue-50 text-blue-700">
              <Icon name="description" className="text-[16px]" />
            </div>
            <div>
              <h3 className="text-base fw-bold text-slate-800">Pilih Halaman CMS</h3>
              <p className="text-[11px] text-slate-500">Cari judul atau path, lalu klik halaman yang ingin ditautkan.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="cursor-pointer d-flex h-8 w-8 align-items-center justify-content-center rounded-lg text-slate-400 hover-bg-slate-100">
            <Icon name="close" className="text-[18px]" />
          </button>
        </div>
        <div className="border-b border-slate-100 px-5 py-3">
          <label className="position-relative d-block">
            <Icon name="search" className="pe-none position-absolute left-3 top-1/2 -translate-y-1/2 text-[16px] text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari judul atau path halaman..."
              className={`${inputClass} pl-9`}
              autoFocus
            />
          </label>
        </div>
        <div className="min-h-0 flex-fill overflow-y-auto p-3">
          {filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              {query ? `Tidak ada halaman yang cocok dengan “${search.trim()}”.` : 'Belum ada halaman CMS.'}
            </p>
          ) : (
            <div className="space-y-1.5">
              {filtered.map((page) => {
                const href = cmsPagePath(page.slug);
                const active = toPublicPath(href) === activeHref;
                const published = String(page.status || '').toUpperCase() === 'PUBLISHED';
                return (
                  <button
                    key={page.id}
                    type="button"
                    onClick={() => onSelect?.(page, href)}
                    className={`cursor-pointer d-flex w-100 align-items-start justify-content-between gap-3 rounded-xl border px-3 py-2.5 text-start ${
                      active ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white hover-border-blue-300 hover-bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-truncate text-sm fw-semibold text-slate-800">{page.title}</div>
                      <div className="mt-0.5 font-mono text-[11px] text-slate-500">{href}</div>
                    </div>
                    <div className="d-flex flex-shrink-0 align-items-center gap-2">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] fw-bold ${published ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
                        {published ? 'Published' : 'Draft'}
                      </span>
                      {active ? <Icon name="check" className="text-[16px] text-blue-700" /> : null}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function PageSelectButton({ page, href, placeholder = 'Klik untuk memilih halaman...', onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer mt-1 d-flex h-10 w-100 align-items-center justify-content-between gap-2 rounded-lg border border-slate-200 bg-white px-3 text-start text-slate-800"
    >
      <span className="min-w-0 text-truncate text-xs">
        {page ? (
          <>
            <span className="fw-semibold">{page.title}</span>
            <span className="font-mono text-slate-500"> ({href})</span>
          </>
        ) : href ? (
          <span className="font-mono">{href}</span>
        ) : (
          <span className="text-slate-400">{placeholder}</span>
        )}
      </span>
      <Icon name="expand_more" className="flex-shrink-0 text-[16px] text-slate-400" />
    </button>
  );
}

export function IconPickerField({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const icons = NAV_ICONS.filter((name) => !query || name.includes(query));

  return (
    <>
      <button
        type="button"
        onClick={() => { setSearch(''); setOpen(true); }}
        className="cursor-pointer mt-1 d-flex h-10 w-100 align-items-center justify-content-between gap-2 rounded-lg border border-slate-200 bg-white px-2 text-start text-slate-800"
      >
        <span className="d-flex min-w-0 align-items-center gap-2">
          <span className="d-flex h-7 w-7 flex-shrink-0 align-items-center justify-content-center rounded-lg bg-slate-100 text-blue-700">
            <Icon name={value || 'link'} className="text-[16px]" />
          </span>
          <span className="text-truncate text-xs fw-medium text-capitalize">{value || 'Pilih ikon...'}</span>
        </span>
        <span className="flex-shrink-0 text-[10px] fw-semibold text-blue-700">Ubah</span>
      </button>
      {open ? (
        <div className="position-fixed inset-0 z-[80] d-flex align-items-center justify-content-center p-4">
          <button type="button" aria-label="Tutup" className="cursor-pointer position-fixed inset-0 bg-slate-900/45" onClick={() => setOpen(false)} />
          <div className="position-relative d-flex max-h-[70vh] w-100 max-w-md flex-column overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="d-flex align-items-center justify-content-between border-b border-slate-100 px-4 py-3">
              <h3 className="text-sm fw-bold text-slate-800">Pilih ikon</h3>
              <button type="button" onClick={() => setOpen(false)} className="cursor-pointer text-slate-400 hover-text-slate-700">
                <Icon name="close" className="text-[18px]" />
              </button>
            </div>
            <div className="border-b border-slate-100 px-4 py-3">
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama ikon..." className={inputClass} autoFocus />
            </div>
            <div className="d-grid grid-cols-4 gap-2 overflow-y-auto p-3">
              {icons.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => { onChange(name); setOpen(false); }}
                  className={`cursor-pointer d-flex flex-column align-items-center gap-1 rounded-xl border p-2 text-[10px] ${
                    value === name ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-slate-200 text-slate-600 hover-bg-slate-50'
                  }`}
                >
                  <Icon name={name} className="text-[20px]" />
                  <span className="w-100 text-truncate">{name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

export function ModalHeading({ icon, title, subtitle }) {
  return (
    <div className="mb-4 d-flex align-items-center gap-2 border-b border-slate-100 pb-3">
      <div className="d-flex h-8 w-8 align-items-center justify-content-center rounded-lg bg-blue-50 text-blue-700">
        <Icon name={icon} className="text-[16px]" />
      </div>
      <div>
        <h3 className="text-base fw-bold text-slate-800">{title}</h3>
        <p className="text-[11px] text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

export function ModalActions({ onClose, submit }) {
  return (
    <div className="mt-6 d-flex justify-content-end gap-2.5 border-t border-slate-100 pt-3">
      <button type="button" onClick={onClose} className="cursor-pointer rounded-md border border-slate-300 bg-white px-4 py-2 text-xs fw-semibold text-slate-700 hover-bg-slate-100">
        Batal
      </button>
      <button type="submit" className="cursor-pointer rounded-md bg-blue-600 px-4 py-2 text-xs fw-semibold text-white hover-bg-blue-700">
        {submit}
      </button>
    </div>
  );
}

export { labelClass, inputClass };
