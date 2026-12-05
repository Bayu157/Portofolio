import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Render } from '@puckeditor/core';
import '@puckeditor/core/puck.css';
import NotFoundPage from '../component/page/NotFoundPage.jsx';
import { getPage } from '../cms/api.js';
import { hasPuckData, normalizePuckData } from '../cms/localStore.js';
import { puckConfig } from '../puck/config.jsx';

export default function CmsPage() {
  const { slug = '' } = useParams();
  const decoded = decodeURIComponent(slug);
  const [page, setPage] = useState(null);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let stop = false;
    getPage(decoded)
      .then((row) => {
        if (!stop) setPage(row?.status === 'PUBLISHED' ? row : null);
      })
      .catch((error) => {
        if (!stop) {
          setPage(null);
          setLoadError(error.message || 'Terjadi kesalahan saat memuat data.');
        }
      })
      .finally(() => {
        if (!stop) setReady(true);
      });
    return () => {
      stop = true;
    };
  }, [decoded]);

  const loaded = ready && !loadError && page && hasPuckData(page.puck_data);

  if (ready && !loaded) {
    return (
      <main className="min-vh-100 bg-white dark-bg-zinc-900 text-slate-900">
        <NotFoundPage
          variant={loadError ? 'error' : 'empty'}
          message={loadError}
          actionHref="/"
          actionLabel="Kembali ke beranda"
        />
      </main>
    );
  }

  return (
    <main className="cms-admin min-vh-100 bg-white dark-bg-zinc-900 text-slate-900">
      <header className="d-flex h-14 align-items-center justify-content-between border-b border-slate-200 px-6">
        <Link to="/" className="text-sm fw-semibold text-slate-900">Portofolio</Link>
        {page ? <span className="font-mono text-xs text-slate-400">/{page.slug}</span> : null}
      </header>
      {loaded ? <Render config={puckConfig} data={normalizePuckData(page.puck_data, page.title)} /> : null}
    </main>
  );
}
