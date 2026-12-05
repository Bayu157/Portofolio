import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getPage, updatePage } from '../../../cms/api.js';
import { normalizePuckData } from '../../../cms/localStore.js';
import NotFoundPage from '../../page/NotFoundPage.jsx';
import RequestFailedPage, { isNotFound } from '../RequestFailedPage.jsx';
import { puckConfig } from '../../../puck/config.jsx';
import ActionFailModal from './ActionFailModal.jsx';
import EditorCanvas from './EditorCanvas.jsx';
import SaveSuccessModal from './SaveSuccessModal.jsx';

function EditorScreen({ slug }) {
  const navigate = useNavigate();
  const [page, setPage] = useState(null);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failNotice, setFailNotice] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let stop = false;
    setReady(false);
    getPage(slug)
      .then((row) => {
        if (!stop) {
          setPage(row);
          setLoadError(null);
        }
      })
      .catch((error) => {
        if (!stop) {
          setPage(null);
          setLoadError(error);
        }
      })
      .finally(() => {
        if (!stop) setReady(true);
      });
    return () => {
      stop = true;
    };
  }, [slug, attempt]);

  if (!ready) {
    return (
      <div className="cms-admin d-flex min-vh-100 align-items-center justify-content-center bg-[#f8fafc] text-sm text-slate-500">
        Memuat halaman...
      </div>
    );
  }

  if (loadError && !isNotFound(loadError)) {
    return (
      <RequestFailedPage
        fullScreen
        error={loadError}
        onRetry={() => setAttempt((value) => value + 1)}
        backTo="/admin/halaman"
        backLabel="Kembali ke daftar"
      />
    );
  }

  if (loadError || !page || page.deleted_at) {
    return (
      <div className="cms-admin min-vh-100 bg-[#f8fafc]">
        <NotFoundPage message={loadError?.message} actionHref="/admin/halaman" actionLabel="Kembali ke daftar" />
      </div>
    );
  }

  const save = async (data) => {
    setSaving(true);
    try {
      const title = data?.root?.props?.title || page.title;
      const next = await updatePage(page.id, {
        title,
        slug: page.slug,
        status: page.status,
        puck_data: normalizePuckData(data, title),
      });
      setPage(next);
      setFailNotice(null);
      return true;
    } catch (error) {
      setFailNotice(error.message || 'Gagal menyimpan');
      return false;
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="cms-admin position-fixed inset-0 z-50 d-flex flex-column overflow-hidden bg-[#f8fafc] text-slate-900">
      <EditorCanvas
        config={puckConfig}
        data={normalizePuckData(page.puck_data, page.title)}
        slug={page.slug}
        onBack={() => navigate('/admin/halaman')}
        backLabel="Kembali ke Daftar"
        onNext={(data) => {
          if (save(data)) setSaved(true);
        }}
        nextLabel="Simpan Perubahan"
        isSubmitting={saving}
      />
      <SaveSuccessModal
        open={saved}
        onStay={() => setSaved(false)}
        onLeave={() => navigate('/admin/halaman')}
      />
      <ActionFailModal
        open={Boolean(failNotice)}
        area="halaman"
        action="simpan"
        message={failNotice || ''}
        onClose={() => setFailNotice(null)}
      />
    </div>
  );
}

export default function EditorPage() {
  const { slug } = useParams();
  return <EditorScreen key={slug} slug={decodeURIComponent(slug || '')} />;
}
