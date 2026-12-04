const bar = 'animate-pulse rounded-md bg-slate-200';

export default function AdminLoading() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">Memuat data</span>
      <div className="flex items-center justify-between gap-4">
        <div className={`h-8 w-48 ${bar}`} />
        <div className={`h-10 w-40 ${bar}`} />
      </div>
      <div className="h-14 rounded-2xl border border-slate-200 bg-white" />
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex items-center gap-4 border-b border-slate-100 px-4 py-4 last:border-b-0">
            <div className="h-4 w-8 animate-pulse rounded bg-slate-100" />
            <div className="h-4 flex-1 animate-pulse rounded bg-slate-100" />
            <div className="hidden h-4 w-28 animate-pulse rounded bg-slate-100 sm:block" />
            <div className="h-4 w-16 animate-pulse rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
