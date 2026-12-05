export default function Pagination({
  currentPage,
  setCurrentPage,
  totalPages = 1,
  visiblePages = 3,
}) {
  const safeVisiblePages = Math.max(1, visiblePages);
  const startPage = Math.floor((currentPage - 1) / safeVisiblePages) * safeVisiblePages + 1;
  const endPage = Math.min(startPage + safeVisiblePages - 1, totalPages);
  const pages = Array.from({ length: Math.max(0, endPage - startPage + 1) }, (_, index) => startPage + index);
  const idle = 'd-flex h-9 w-9 flex-shrink-0 cursor-pointer align-items-center justify-content-center rounded-lg border border-neutral-200 bg-white text-sm text-neutral-700 hover-border-neutral-300 hover-bg-neutral-50 dark-border-white/10 dark-bg-white/5 dark-text-white dark-hover-border-white/20 dark-hover-bg-white/10 dark-hover-text-white';
  const active = 'd-flex h-9 w-9 flex-shrink-0 cursor-pointer align-items-center justify-content-center rounded-lg border border-neutral-900 bg-neutral-900 text-sm fw-semibold text-white dark-border-zinc-100 dark-bg-zinc-100 dark-text-zinc-950';
  const arrow = 'd-flex h-9 w-9 flex-shrink-0 cursor-pointer align-items-center justify-content-center rounded-lg border border-neutral-200 bg-white text-neutral-800 hover-border-neutral-300 hover-bg-neutral-50 disabled-cursor-not-allowed disabled-opacity-40 dark-border-white/10 dark-bg-white/5 dark-text-white dark-hover-border-white/20 dark-hover-bg-white/10 dark-hover-text-white';

  return (
    <div className="mt-2 d-flex flex-nowrap align-items-center justify-content-center gap-1.5 px-1 pb-8 md-mt-4">
      <button type="button" onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className={arrow} aria-label="Halaman sebelumnya">
        <span className="material-symbols-outlined text-[18px]">chevron_left</span>
      </button>

      {startPage > 1 ? (
        <>
          <button type="button" onClick={() => setCurrentPage(1)} className={idle}>1</button>
          <span className="px-1 text-xs text-neutral-700 dark-text-white sm-text-sm">...</span>
        </>
      ) : null}

      {pages.map((page) => (
        <button key={page} type="button" onClick={() => setCurrentPage(page)} className={currentPage === page ? active : idle}>
          {page}
        </button>
      ))}

      {endPage < totalPages ? <span className="px-1 text-xs text-neutral-700 dark-text-white sm-text-sm">...</span> : null}
      {endPage < totalPages ? (
        <button type="button" onClick={() => setCurrentPage(totalPages)} className={idle}>{totalPages}</button>
      ) : null}

      <button type="button" onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} className={arrow} aria-label="Halaman berikutnya">
        <span className="material-symbols-outlined text-[18px]">chevron_right</span>
      </button>
    </div>
  );
}
