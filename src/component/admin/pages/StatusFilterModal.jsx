import { useEffect, useState } from 'react';
import { Icon, Modal } from '../ui.jsx';

function Tick({ checked }) {
  return (
    <span className={`d-flex h-4 w-4 flex-shrink-0 align-items-center justify-content-center rounded-[5px] border ${checked ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white text-transparent'}`}>
      <Icon name="check" className="text-[13px]" />
    </span>
  );
}

const OPTIONS = [
  { id: 'PUBLISHED', label: 'Published', hint: 'Terpublikasi', badge: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-600', countClass: 'text-blue-700 bg-blue-50' },
  { id: 'DRAFT', label: 'Draft', hint: 'Draf Editor', badge: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500', countClass: 'text-amber-700 bg-amber-50' },
  { id: 'SCHEDULED', label: 'Scheduled', hint: 'Terjadwal', badge: 'bg-purple-50 text-purple-700 border-purple-200', dot: 'bg-purple-600', countClass: 'text-slate-400 bg-slate-100' },
  { id: 'TRASH', label: 'Trash', hint: 'Sampah', badge: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-500', countClass: 'text-slate-400 bg-slate-100' },
];

export default function StatusFilterModal({ open, onClose, selected, counts, onApply }) {
  const [draft, setDraft] = useState(selected);

  useEffect(() => {
    if (open) setDraft(selected);
  }, [open, selected]);

  const allOn = OPTIONS.every((option) => draft.includes(option.id));

  const toggle = (id) => {
    setDraft((current) => (
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    ));
  };

  const toggleAll = () => {
    setDraft(allOn ? [] : OPTIONS.map((option) => option.id));
  };

  return (
    <Modal open={open} onClose={onClose}>
      <div className="d-flex align-items-start justify-content-between pb-4 border-b border-slate-100 mb-4">
        <div className="d-flex align-items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200 d-flex align-items-center justify-content-center text-slate-700">
            <Icon name="filter_list" className="text-[22px]" />
          </div>
          <div>
            <h3 className="font-display fw-bold text-base text-slate-900">Filter Status Halaman</h3>
            <p className="text-xs text-slate-500">Pilih status penerbitan halaman yang akan ditampilkan</p>
          </div>
        </div>
        <button type="button" onClick={onClose} className="cursor-pointer w-8 h-8 rounded-full text-slate-400 hover-text-slate-700 hover-bg-slate-100 d-flex align-items-center justify-content-center">
          <Icon name="close" className="text-[20px]" />
        </button>
      </div>

      <div className="space-y-2 mb-5">
        <button type="button" onClick={toggleAll} aria-pressed={allOn} className="cursor-pointer d-flex w-100 align-items-center justify-content-between p-3 rounded-2xl bg-slate-50 hover-bg-slate-100/80 border border-slate-200/80 text-start">
          <span className="d-flex align-items-center gap-3">
            <Tick checked={allOn} />
            <span className="text-xs fw-semibold text-slate-900">Semua Status</span>
          </span>
          <span className="text-xs font-mono fw-medium text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-lg">{counts.ALL || 0}</span>
        </button>
        {OPTIONS.map((option) => {
          const checked = draft.includes(option.id);
          return (
          <button key={option.id} type="button" onClick={() => toggle(option.id)} aria-pressed={checked} className="cursor-pointer d-flex w-100 align-items-center justify-content-between p-3 rounded-2xl hover-bg-slate-50 border border-slate-200/80 text-start">
            <span className="d-flex align-items-center gap-3">
              <Tick checked={checked} />
              <span className="d-flex align-items-center gap-2">
                <span className={`d-inline-flex align-items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs fw-medium border ${option.badge}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${option.dot}`} />
                  {option.label}
                </span>
                <span className="text-xs text-slate-500">{option.hint}</span>
              </span>
            </span>
            <span className={`text-xs font-mono fw-semibold px-2 py-0.5 rounded-lg ${option.countClass}`}>{counts[option.id] || 0}</span>
          </button>
          );
        })}
      </div>

      <div className="d-flex align-items-center justify-content-between pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={toggleAll}
          aria-pressed={allOn}
          className={allOn
            ? 'cursor-pointer d-inline-flex align-items-center gap-1.5 px-3.5 py-2 text-xs fw-semibold text-slate-900 bg-slate-100 hover-bg-slate-200/70 border border-slate-900 rounded-xl'
            : 'cursor-pointer d-inline-flex align-items-center gap-1.5 px-3.5 py-2 text-xs fw-medium text-slate-700 bg-slate-100 hover-bg-slate-200/70 border border-slate-200/80 rounded-xl'}
        >
          <Icon name="check" className={`text-[16px] ${allOn ? 'text-slate-900' : 'text-slate-400'}`} />
          Pilih Semua
        </button>
        <div className="d-flex align-items-center gap-2">
          <button type="button" onClick={onClose} className="cursor-pointer px-4 py-2 text-xs fw-medium text-slate-700 bg-slate-100 hover-bg-slate-200/70 border border-slate-200/80 rounded-xl">Batal</button>
          <button type="button" onClick={() => onApply(draft)} className="cursor-pointer px-5 py-2.5 bg-slate-900 hover-bg-slate-800 text-white rounded-xl text-xs fw-semibold shadow-sm">
            Terapkan ({draft.length} Dipilih)
          </button>
        </div>
      </div>
    </Modal>
  );
}
