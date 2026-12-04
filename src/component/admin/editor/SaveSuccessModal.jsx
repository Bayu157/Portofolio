import { Icon } from '../ui.jsx';

export default function SaveSuccessModal({
  open,
  onStay,
  onLeave,
  title = 'Perubahan Tersimpan',
  message = 'Konten visual halaman ini telah disimpan.',
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/45 p-4" role="dialog" aria-modal="true" aria-labelledby="save-success-title">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <Icon name="check_circle" className="text-[36px]" />
        </div>
        <h3 id="save-success-title" className="text-lg font-bold text-slate-800">{title}</h3>
        <p className="mt-1.5 text-sm text-slate-500">{message}</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <button type="button" onClick={onStay} className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            Tetap di sini
          </button>
          <button type="button" onClick={onLeave} className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800">
            Kembali ke daftar halaman
          </button>
        </div>
      </div>
    </div>
  );
}
