import { statusView } from '../../../cms/format.js';
import { Icon, Modal } from '../ui.jsx';

export default function DeleteModal({ open, page, onClose, onConfirm, title = 'Hapus Halaman Ini?', note = 'Halaman ini akan dihapus dari database.' }) {
  const view = page ? statusView(page) : null;

  return (
    <Modal open={open} onClose={onClose}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center text-red-600 shadow-sm shadow-red-500/10 shrink-0">
            <Icon name="delete_forever" className="text-[26px]" />
          </div>
          <h3 className="font-display font-bold text-lg text-slate-900 tracking-tight">{title}</h3>
        </div>
        <button type="button" onClick={onClose} className="cursor-pointer w-8 h-8 rounded-full text-slate-400 hover-text-slate-700 hover-bg-slate-100 flex items-center justify-center shrink-0">
          <Icon name="close" className="text-[20px]" />
        </button>
      </div>
      <p className="mt-3 text-xs text-slate-500 leading-relaxed">
        {note}
      </p>
      {page && view ? (
        <div className="my-5 p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
              <Icon name="article" className="text-[18px]" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold text-slate-900 truncate">{page.title}</span>
              <span className="text-[11px] font-mono text-slate-500 truncate">/{page.slug}</span>
            </div>
          </div>
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border shrink-0 ${view.badge}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${view.dot}`} />
            {view.label}
          </span>
        </div>
      ) : null}
      <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
        <button type="button" onClick={onClose} className="cursor-pointer px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white hover-bg-slate-50 border border-slate-200 rounded-xl">Batal</button>
        <button type="button" onClick={onConfirm} className="cursor-pointer px-5 py-2.5 bg-red-600 hover-bg-red-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-red-500/20 inline-flex items-center gap-1.5">
          <Icon name="delete" className="text-[16px]" />
          Ya, Hapus Data
        </button>
      </div>
    </Modal>
  );
}
