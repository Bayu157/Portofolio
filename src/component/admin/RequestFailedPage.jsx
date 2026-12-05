import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './ui.jsx';

function describe() {
  return {
    icon: 'cloud_off',
    title: 'Data tidak dapat dimuat',
    hint: 'Terjadi kendala saat memuat data. Muat ulang halaman ini.',
  };
}

export function isNotFound(error) {
  return typeof error === 'object' && error?.status === 404;
}

export default function RequestFailedPage({
  error,
  onRetry,
  backTo = '',
  backLabel = 'Kembali',
  fullScreen = false,
}) {
  const [retrying, setRetrying] = useState(false);
  const info = describe(error);

  const retry = async () => {
    if (!onRetry || retrying) return;
    setRetrying(true);
    try {
      await onRetry();
    } finally {
      setRetrying(false);
    }
  };

  const body = (
    <section className="mx-auto d-flex w-100 max-w-md flex-column align-items-center justify-content-center px-6 py-16 text-center">
      <div className="position-relative mb-6">
        <div className="position-absolute inset-0 rounded-full bg-red-100 opacity-70 blur-xl" aria-hidden="true" />
        <div className="position-relative d-flex h-16 w-16 align-items-center justify-content-center rounded-2xl border border-red-200 bg-white text-red-600 shadow-sm">
          <Icon name={info.icon} className="text-[32px]" />
        </div>
      </div>

      <h1 className="text-xl fw-bold tracking-tight text-slate-900">{info.title}</h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-600">{info.hint}</p>

      <div className="mt-8 d-flex flex-wrap align-items-center justify-content-center gap-3">
        {onRetry ? (
          <button
            type="button"
            onClick={retry}
            disabled={retrying}
            className="cursor-pointer d-inline-flex align-items-center justify-content-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm fw-medium text-white shadow-sm shadow-slate-900/20 hover-bg-slate-800 disabled-opacity-60"
          >
            <Icon name="refresh" className={`text-[18px] ${retrying ? 'animate-spin' : ''}`} />
            {retrying ? 'Memuat...' : 'Refresh'}
          </button>
        ) : null}
        {backTo ? (
          <Link
            to={backTo}
            className="d-inline-flex align-items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm fw-medium text-slate-700 hover-bg-slate-50"
          >
            <Icon name="arrow_back" className="text-[18px]" />
            {backLabel}
          </Link>
        ) : null}
      </div>
    </section>
  );

  if (fullScreen) {
    return (
      <div className="cms-admin d-flex min-vh-100 align-items-center justify-content-center bg-[#f8fafc] text-slate-900">
        {body}
      </div>
    );
  }

  return (
    <div className="d-flex min-h-[calc(100vh-8rem)] w-100 align-items-center justify-content-center">
      {body}
    </div>
  );
}
