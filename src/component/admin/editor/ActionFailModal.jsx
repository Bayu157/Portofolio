import { Icon, Modal } from '../ui.jsx';

const ACTION_VERB = {
  simpan: 'menyimpan',
  hapus: 'menghapus',
  unggah: 'mengunggah',
  terbit: 'menerbitkan',
};

export default function ActionFailModal({
  open,
  area = 'halaman',
  action = 'simpan',
  message = '',
  onClose,
}) {
  const verb = ACTION_VERB[action] || ACTION_VERB.simpan;
  const areaLabel = String(area || 'data').trim() || 'data';

  return (
    <Modal open={open} onClose={onClose}>
      <div className="d-flex align-items-start gap-3">
        <div className="d-flex h-10 w-10 flex-shrink-0 align-items-center justify-content-center rounded-full bg-red-100 text-red-600">
          <Icon name="error" className="text-[22px]" />
        </div>
        <div className="min-w-0">
          <h3 className="text-base fw-bold text-slate-800">Gagal {verb} {areaLabel}</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">Aksi pada {areaLabel} gagal dijalankan. Perubahan belum diterapkan.</p>
          {message ? (
            <p className="mt-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-[11px] leading-relaxed text-red-800">{message}</p>
          ) : null}
        </div>
      </div>
      <div className="mt-6 d-flex justify-content-end">
        <button type="button" onClick={onClose} className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs fw-semibold text-white">Tutup</button>
      </div>
    </Modal>
  );
}
