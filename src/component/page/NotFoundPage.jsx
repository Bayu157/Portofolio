import { Link } from 'react-router-dom';

export default function NotFoundPage({
  variant = 'error',
  message = '',
  actionHref = '/',
  actionLabel = 'Kembali',
}) {
  const missing = variant === 'empty';
  const detail = String(message || '').trim();
  const title = missing ? 'Data tidak ditemukan' : 'Tidak ditemukan';
  const copy = missing
    ? 'Data konten belum dimuat. Halaman ini belum memiliki isi untuk ditampilkan.'
    : (!detail || detail.toLowerCase() === 'tidak ditemukan' ? 'Terjadi kesalahan saat memuat data.' : detail);

  return (
    <section className="d-flex min-h-[70vh] w-100 flex-column align-items-center justify-content-center px-5 py-16 text-center md-min-h-[calc(100vh-4rem)] align-items-md-center justify-content-md-center md-py-6">
      <div className="d-flex w-100 max-w-md flex-column align-items-center gap-4 md-max-w-xl md-gap-12">
        <header className="d-flex flex-column align-items-center gap-4">
          <div className={`d-flex h-14 w-14 align-items-center justify-content-center rounded-lg md-h-24 md-w-24 ${missing ? 'bg-neutral-100 dark-bg-white/10 text-neutral-800 dark-text-zinc-200' : 'bg-red-100 text-red-600'}`}>
            <span className="material-symbols-outlined text-[28px] md-text-[40px]">{missing ? 'search_off' : 'error'}</span>
          </div>
          <h1 className="text-2xl fw-bold tracking-tight text-neutral-900 dark-text-zinc-100 md-text-3xl">{title}</h1>
        </header>
        <p className="text-sm fw-semibold leading-relaxed text-neutral-900 dark-text-zinc-100 md-text-lg">{copy}</p>
        <div className="d-flex w-fit flex-column">
          <Link to={actionHref} className="d-inline-flex align-items-center justify-content-center rounded-lg bg-neutral-900 dark-bg-zinc-100 px-6 py-3.5 text-sm fw-semibold text-white dark-text-zinc-950 shadow-sm hover-bg-neutral-800 dark-hover-bg-zinc-200 md-text-base">
            {actionLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
