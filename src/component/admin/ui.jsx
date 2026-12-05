export function Icon({ name, className = '' }) {
  return <span className={`material-symbols-outlined ${className}`}>{name}</span>;
}

export function Modal({ open, onClose, children, maxWidth = 'max-w-md', scroll = false }) {
  if (!open) return null;
  return (
    <div className="position-fixed inset-0 z-50 d-flex align-items-center justify-content-center p-4 sm-p-6">
      <button
        type="button"
        aria-label="Tutup"
        className="cursor-pointer position-fixed inset-0 bg-slate-900/40 backdrop-blur-md"
        onClick={onClose}
      />
      <div className={`position-relative z-10 w-100 ${maxWidth} rounded-3xl border border-slate-200/80 bg-white p-6 modal-shadow ${scroll ? 'max-h-[85vh] overflow-y-auto' : ''}`}>
        {children}
      </div>
    </div>
  );
}

export const fieldClass = 'w-100 bg-slate-50 hover-bg-slate-100/70 focus-bg-white text-slate-800 text-sm rounded-xl px-3.5 py-2.5 border border-slate-200 focus-border-slate-800 focus-outline-none transition-all';
