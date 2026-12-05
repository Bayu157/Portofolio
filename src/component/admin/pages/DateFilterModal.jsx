import { useEffect, useState } from 'react';
import { MONTHS } from '../../../cms/format.js';
import { Icon, Modal } from '../ui.jsx';

export default function DateFilterModal({ open, onClose, year, months, onApply }) {
  const [draftYear, setDraftYear] = useState(year);
  const [draftMonths, setDraftMonths] = useState(months.length ? months : MONTHS.map((month) => month.value));
  const currentMonth = new Date().getMonth() + 1;

  const allMonths = MONTHS.map((month) => month.value);
  const allOn = draftMonths.length === allMonths.length;

  useEffect(() => {
    if (!open) return;
    setDraftYear(year);
    setDraftMonths(months.length ? months : allMonths);
  }, [open, year, months]);

  const toggleMonth = (value) => {
    setDraftMonths((current) => (
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    ));
  };

  const apply = () => {
    if (!draftMonths.length) return;
    onApply(draftYear, allOn ? [] : draftMonths);
  };

  return (
    <Modal open={open} onClose={onClose}>
      <div className="d-flex align-items-start justify-content-between pb-4 border-b border-slate-100">
        <div className="d-flex align-items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 d-flex align-items-center justify-content-center text-blue-600">
            <Icon name="calendar_month" className="text-[22px]" />
          </div>
          <div>
            <h3 className="font-display fw-bold text-base text-slate-900">Pilih Bulan & Periode</h3>
            <p className="text-xs text-slate-500">Filter data halaman berdasarkan bulan publikasi</p>
          </div>
        </div>
        <button type="button" onClick={onClose} className="cursor-pointer w-8 h-8 rounded-full text-slate-400 hover-text-slate-700 hover-bg-slate-100 d-flex align-items-center justify-content-center">
          <Icon name="close" className="text-[20px]" />
        </button>
      </div>

      <div className="my-5 d-flex align-items-center justify-content-between px-2 py-1.5 bg-slate-50 rounded-2xl border border-slate-200/70">
        <button type="button" onClick={() => setDraftYear((value) => value - 1)} className="cursor-pointer w-8 h-8 rounded-xl bg-white border border-slate-200 text-slate-600 hover-text-slate-900 d-flex align-items-center justify-content-center">
          <Icon name="chevron_left" className="text-[18px]" />
        </button>
        <div className="d-flex align-items-center gap-2">
          <Icon name="event" className="text-blue-600 text-[18px]" />
          <span className="font-display fw-bold text-slate-900 text-base tracking-tight">{draftYear}</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] fw-semibold bg-blue-100 text-blue-700">Tahun</span>
        </div>
        <button type="button" onClick={() => setDraftYear((value) => value + 1)} className="cursor-pointer w-8 h-8 rounded-xl bg-white border border-slate-200 text-slate-600 hover-text-slate-900 d-flex align-items-center justify-content-center">
          <Icon name="chevron_right" className="text-[18px]" />
        </button>
      </div>

      <div className="mb-5">
        <div className="d-flex align-items-center justify-content-between mb-2.5 px-0.5">
          <span className="text-[11px] fw-semibold text-uppercase tracking-wider text-slate-400 font-mono">Daftar Bulan</span>
          <span className="text-[11px] text-blue-600 fw-medium">
            {allOn ? 'Semua Bulan' : draftMonths.length === 0 ? 'Belum ada bulan' : `${draftMonths.length} bulan dipilih`}
          </span>
        </div>
        <div className="d-grid grid-cols-3 gap-2.5">
          {MONTHS.map((month) => {
            const active = draftMonths.includes(month.value);
            return (
              <button
                key={month.value}
                type="button"
                onClick={() => toggleMonth(month.value)}
                aria-pressed={active}
                className={active
                  ? 'cursor-pointer py-3 px-2 rounded-xl text-xs fw-semibold text-blue-700 bg-blue-50 border-2 border-blue-600 shadow-sm d-flex flex-column align-items-center gap-0.5'
                  : 'cursor-pointer py-3 px-2 rounded-xl text-xs fw-medium text-slate-700 bg-slate-50 hover-bg-slate-100 border border-slate-200/80 d-flex flex-column align-items-center gap-0.5'}
              >
                <span className="fw-semibold d-flex align-items-center gap-1">
                  {month.name}
                  {month.value === currentMonth && draftYear === new Date().getFullYear() ? <span className="w-1.5 h-1.5 rounded-full bg-blue-600" /> : null}
                </span>
                <span className={`text-[10px] font-mono ${active ? 'text-blue-600/80' : 'text-slate-400'}`}>{month.short}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="d-flex align-items-center justify-content-between pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setDraftMonths(allOn ? [] : allMonths)}
          aria-pressed={allOn}
          className={allOn
            ? 'cursor-pointer d-inline-flex align-items-center gap-1.5 px-3.5 py-2 text-xs fw-semibold text-blue-700 bg-blue-50 hover-bg-blue-100 border border-blue-200 rounded-xl'
            : 'cursor-pointer d-inline-flex align-items-center gap-1.5 px-3.5 py-2 text-xs fw-medium text-slate-700 bg-slate-100 hover-bg-slate-200/70 border border-slate-200/80 rounded-xl'}
        >
          <Icon name="check" className={`text-[16px] ${allOn ? 'text-blue-600' : 'text-slate-400'}`} />
          Semua Bulan
        </button>
        <div className="d-flex align-items-center gap-2">
          <button type="button" onClick={onClose} className="cursor-pointer px-4 py-2 text-xs fw-medium text-slate-700 bg-slate-100 hover-bg-slate-200/70 border border-slate-200/80 rounded-xl">Batal</button>
          <button
            type="button"
            onClick={apply}
            disabled={!draftMonths.length}
            className="cursor-pointer px-5 py-2.5 bg-blue-600 hover-bg-blue-700 disabled-bg-slate-300 text-white rounded-xl text-xs fw-semibold shadow-sm shadow-blue-600/30 d-inline-flex align-items-center gap-1.5"
          >
            <Icon name="check" className="text-[16px]" />
            Terapkan Filter
          </button>
        </div>
      </div>
    </Modal>
  );
}
