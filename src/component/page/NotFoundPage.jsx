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
    <section className="flex min-h-[70vh] w-full flex-col items-center justify-center px-5 py-16 text-center md-min-h-[calc(100vh-4rem)] md-items-center md-justify-center md-py-6">
      <div className="flex w-full max-w-md flex-col items-center gap-4 md-max-w-xl md-gap-12">
        <header className="flex flex-col items-center gap-4">
          <div className={`flex h-14 w-14 items-center justify-center rounded-lg md-h-24 md-w-24 ${missing ? 'bg-neutral-100 dark-bg-white/10 text-neutral-800 dark-text-zinc-200' : 'bg-red-100 text-red-600'}`}>
            <span className="material-symbols-outlined text-[28px] md-text-[40px]">{missing ? 'search_off' : 'error'}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark-text-zinc-100 md-text-3xl">{title}</h1>
        </header>
        <p className="text-sm font-semibold leading-relaxed text-neutral-900 dark-text-zinc-100 md-text-lg">{copy}</p>
        <div className="flex w-fit flex-col">
          <Link to={actionHref} className="inline-flex items-center justify-center rounded-lg bg-neutral-900 dark-bg-zinc-100 px-6 py-3.5 text-sm font-semibold text-white dark-text-zinc-950 shadow-sm hover-bg-neutral-800 dark-hover-bg-zinc-200 md-text-base">
            {actionLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
