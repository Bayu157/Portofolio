const bar = 'animate-pulse rounded-md bg-slate-200';

export default function AdminLoading() {
  return (
    <div className="mx-auto d-flex w-100 max-w-7xl flex-column gap-6" aria-busy="true" aria-live="polite">
      <span className="visually-hidden">Memuat data</span>
      <div className="d-flex align-items-center justify-content-between gap-4">
        <div className={`h-8 w-48 ${bar}`} />
        <div className={`h-10 w-40 ${bar}`} />
      </div>
      <div className="h-14 rounded-2xl border border-slate-200 bg-white" />
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="d-flex align-items-center gap-4 border-b border-slate-100 px-4 py-4 last-border-b-0">
            <div className="h-4 w-8 animate-pulse rounded bg-slate-100" />
            <div className="h-4 flex-fill animate-pulse rounded bg-slate-100" />
            <div className="d-none h-4 w-28 animate-pulse rounded bg-slate-100 d-sm-block" />
            <div className="h-4 w-16 animate-pulse rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
