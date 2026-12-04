import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Render } from '@puckeditor/core';
import NotFoundPage from '../component/page/NotFoundPage.jsx';
import { getPage } from '../cms/api.js';
import { hasPuckData, normalizePuckData } from '../cms/localStore.js';
import { puckConfig } from '../puck/config.jsx';
import { PublicZones } from '../puck/publicZones.js';
import { PageMotion } from '../puck/motion.jsx';

export default function PublicPuckPage({ slug }) {
  const [page, setPage] = useState(null);
  const [ready, setReady] = useState(false);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let stop = false;
    setReady(false);
    setMissing(false);
    getPage(slug)
      .then((row) => {
        if (stop) return;
        setPage(row?.status === 'PUBLISHED' ? row : null);
        setMissing(row?.status !== 'PUBLISHED');
      })
      .catch(() => {
        if (!stop) {
          setPage(null);
          setMissing(true);
        }
      })
      .finally(() => {
        if (!stop) setReady(true);
      });
    return () => {
      stop = true;
    };
  }, [slug]);

  useEffect(() => {
    if (page?.title) document.title = page.title;
  }, [page?.title]);

  if (!ready) return <main className="min-h-screen" />;

  if (missing || !hasPuckData(page?.puck_data)) {
    return (
      <main className="min-h-screen">
        <NotFoundPage
          variant="empty"
          actionHref="/"
          actionLabel="Kembali ke beranda"
        />
      </main>
    );
  }

  const data = normalizePuckData(page.puck_data, page.title);
  return (
    <PageMotion.Provider value>
      <PublicZones.Provider value={data.zones || {}}>
        <Render config={puckConfig} data={data} />
      </PublicZones.Provider>
    </PageMotion.Provider>
  );
}

export function HalamanRoute() {
  const { slug = '' } = useParams();
  return <PublicPuckPage slug={decodeURIComponent(slug)} />;
}
