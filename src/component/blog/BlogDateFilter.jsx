import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MONTHS } from '../../cms/format.js';

export function blogDateLabel(year, months) {
  if (!year) return 'Semua tanggal';
  if (!months.length) return `Semua Bulan ${year}`;
  if (months.length === 1) {
    const name = MONTHS.find((month) => month.value === months[0])?.name || '';
    return `${name} ${year}`;
  }
  return `${months.length} Bulan (${year})`;
}

function AllMonthsCheck({ checked, indeterminate, onChange }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label className="d-inline-flex h-8 w-8 flex-shrink-0 align-items-center justify-content-center">
      <input
        ref={ref}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        aria-label="Semua bulan"
        className="h-4 w-4 cursor-pointer accent-neutral-900 dark-accent-zinc-100"
      />
    </label>
  );
}

export default function BlogDateFilter({ open, onClose, year, months, onApply, onReset }) {
  const currentYear = new Date().getFullYear();
  const [draftYear, setDraftYear] = useState(Number(year) || currentYear);
  const [draftMonths, setDraftMonths] = useState(months.length ? months : MONTHS.map((month) => month.value));
  const currentMonth = new Date().getMonth() + 1;
  const allMonths = MONTHS.map((month) => month.value);
  const allOn = draftMonths.length === allMonths.length;

  useEffect(() => {
    if (!open) return;
    setDraftYear(Number(year) || currentYear);
    setDraftMonths(months.length ? months : allMonths);
  }, [open, year, months]);

  useEffect(() => {
    if (!open) return undefined;
    const scrollY = window.scrollY;
    const { style } = document.body;
    const htmlStyle = document.documentElement.style;
    const previous = {
      position: style.position,
      top: style.top,
      left: style.left,
      right: style.right,
      width: style.width,
      overflow: style.overflow,
      htmlOverflow: htmlStyle.overflow,
    };
    style.position = 'fixed';
    style.top = `-${scrollY}px`;
    style.left = '0';
    style.right = '0';
    style.width = '100%';
    style.overflow = 'hidden';
    htmlStyle.overflow = 'hidden';
    return () => {
      style.position = previous.position;
      style.top = previous.top;
      style.left = previous.left;
      style.right = previous.right;
      style.width = previous.width;
      style.overflow = previous.overflow;
      htmlStyle.overflow = previous.htmlOverflow;
      window.scrollTo({ top: scrollY, left: 0, behavior: 'instant' });
    };
  }, [open]);

  const toggleMonth = (value) => {
    setDraftMonths((current) => (
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
    ));
  };

  const apply = () => {
    if (!draftMonths.length) return;
    onApply(String(draftYear), allOn ? [] : [...draftMonths].sort((a, b) => a - b));
    onClose();
  };

  const reset = () => {
    onReset?.();
    onClose();
  };

  if (!open) return null;

  return createPortal(
    <div className="position-fixed inset-0 z-[80] d-flex align-items-end justify-content-center overscroll-none p-0 align-items-sm-center sm-p-6">
      <button type="button" aria-label="Tutup" className="cursor-pointer position-fixed inset-0 bg-black/60" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label="Pilih bulan dan periode" className="position-relative z-10 d-flex max-h-[calc(100dvh-1rem)] w-100 flex-column overflow-hidden rounded-t-2xl border border-neutral-200 bg-white text-neutral-900 shadow-[0_20px_50px_rgba(0,0,0,0.16)] dark-border-white/10 dark-bg-zinc-900 dark-text-white sm-max-w-md sm-rounded-lg">
        <div className="d-flex align-items-start justify-content-between border-b border-neutral-200 dark-border-white/10 p-5 pb-4">
          <div className="d-flex align-items-center gap-3">
            <div className="d-flex h-10 w-10 align-items-center justify-content-center rounded-lg border border-neutral-200 dark-border-white/10 bg-neutral-100 dark-bg-white/10">
              <span className="material-symbols-outlined text-[22px]">calendar_month</span>
            </div>
            <div>
              <h3 className="text-base fw-bold">Pilih Bulan & Periode</h3>
              <p className="text-xs text-neutral-800 dark-text-white">Filter tulisan berdasarkan bulan publikasi</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup" className="cursor-pointer d-flex h-8 w-8 align-items-center justify-content-center rounded-lg text-neutral-700 dark-text-white hover-bg-neutral-100 dark-hover-bg-white/10 hover-text-neutral-950 dark-hover-text-white">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="mx-5 my-5 d-flex align-items-center justify-content-between rounded-lg border border-neutral-200 bg-neutral-50 px-2 py-1.5 dark-border-white/10 dark-bg-white/5">
          <button type="button" aria-label="Tahun sebelumnya" onClick={() => setDraftYear((value) => value - 1)} className="cursor-pointer d-flex h-8 w-8 align-items-center justify-content-center rounded-lg border border-neutral-200 dark-border-white/10 bg-white dark-bg-zinc-900 text-neutral-700 dark-text-white">
            <span className="material-symbols-outlined text-[18px]">chevron_left</span>
          </button>
          <div className="d-flex align-items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">event</span>
            <span className="text-base fw-bold tracking-tight">{draftYear}</span>
            <span className="rounded-lg bg-neutral-200 dark-bg-white/15 px-2 py-0.5 text-[10px] fw-semibold text-neutral-700 dark-text-white">Tahun</span>
          </div>
          <button type="button" aria-label="Tahun berikutnya" onClick={() => setDraftYear((value) => value + 1)} className="cursor-pointer d-flex h-8 w-8 align-items-center justify-content-center rounded-lg border border-neutral-200 dark-border-white/10 bg-white dark-bg-zinc-900 text-neutral-700 dark-text-white">
            <span className="material-symbols-outlined text-[18px]">chevron_right</span>
          </button>
        </div>

        <div className="mb-5 min-h-0 flex-fill overflow-y-auto px-5">
          <div className="mb-2.5 d-flex align-items-center justify-content-between">
            <span className="text-[11px] fw-semibold text-uppercase tracking-wider text-neutral-800 dark-text-white">Daftar Bulan</span>
            <AllMonthsCheck
              checked={allOn}
              indeterminate={!allOn && draftMonths.length > 0}
              onChange={() => setDraftMonths(allOn ? [] : allMonths)}
            />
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
                    ? 'cursor-pointer d-flex flex-column align-items-center gap-0.5 rounded-lg border-2 border-neutral-900 bg-neutral-900 px-2 py-3 text-xs fw-semibold text-white dark-border-zinc-100 dark-bg-zinc-100 dark-text-zinc-950'
                    : 'cursor-pointer d-flex flex-column align-items-center gap-0.5 rounded-lg border border-neutral-200 bg-white px-2 py-3 text-xs fw-medium text-neutral-800 dark-border-white/10 dark-bg-white/5 dark-text-white'}
                >
                  <span className="d-flex align-items-center gap-1 fw-semibold">
                    {month.name}
                    {month.value === currentMonth && draftYear === currentYear ? <span className={`h-1.5 w-1.5 rounded-lg ${active ? 'bg-white dark-bg-zinc-900' : 'bg-neutral-900 dark-bg-zinc-100'}`} /> : null}
                  </span>
                  <span className={`font-mono text-[10px] ${active ? 'text-white/80 dark-text-zinc-950/70' : 'text-neutral-700 dark-text-white'}`}>{month.short}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="d-grid grid-cols-2 gap-2 border-t border-neutral-200 dark-border-white/10 p-5 d-lg-none">
          <button type="button" onClick={reset} className="cursor-pointer rounded-lg border border-neutral-300 dark-border-white/15 bg-white dark-bg-zinc-900 px-4 py-2.5 text-xs fw-medium text-neutral-800 dark-text-white hover-bg-neutral-100 dark-hover-bg-white/10">Reset Filter</button>
          <button type="button" onClick={apply} disabled={!draftMonths.length} className="cursor-pointer d-inline-flex align-items-center justify-content-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2.5 text-xs fw-semibold text-white hover-bg-neutral-800 disabled-bg-neutral-200 disabled-text-neutral-400 dark-bg-zinc-100 dark-text-zinc-950 dark-hover-bg-zinc-200 dark-disabled-bg-white/10 dark-disabled-text-zinc-500">
            <span className="material-symbols-outlined text-[16px]">check</span>
            Terapkan Filter
          </button>
        </div>
        <div className="d-none align-items-center justify-content-end gap-2 border-t border-neutral-200 dark-border-white/10 p-5 d-lg-flex">
          <button type="button" onClick={onClose} className="cursor-pointer rounded-lg border border-neutral-300 dark-border-white/15 bg-white dark-bg-zinc-900 px-4 py-2.5 text-xs fw-medium text-neutral-800 dark-text-white hover-bg-neutral-100 dark-hover-bg-white/10">Batal</button>
          <button type="button" onClick={apply} disabled={!draftMonths.length} className="cursor-pointer d-inline-flex align-items-center justify-content-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2.5 text-xs fw-semibold text-white hover-bg-neutral-800 disabled-bg-neutral-200 disabled-text-neutral-400 dark-bg-zinc-100 dark-text-zinc-950 dark-hover-bg-zinc-200 dark-disabled-bg-white/10 dark-disabled-text-zinc-500">
            <span className="material-symbols-outlined text-[16px]">check</span>
            Terapkan Bulan
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
