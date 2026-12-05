import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getPost, updatePost } from '../../../cms/api.js';
import NotFoundPage from '../../page/NotFoundPage.jsx';
import RequestFailedPage, { isNotFound } from '../RequestFailedPage.jsx';
import { blogPuckConfig, postToPuck, puckToPost } from '../../../puck/blogConfig.jsx';
import ActionFailModal from '../editor/ActionFailModal.jsx';
import EditorCanvas from '../editor/EditorCanvas.jsx';
import SaveSuccessModal from '../editor/SaveSuccessModal.jsx';

function EditorScreen({ slug }) {
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failNotice, setFailNotice] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let stop = false;
    setReady(false);
    getPost(slug)
      .then((row) => {
        if (!stop) {
          setPost(row);
          setLoadError(null);
        }
      })
      .catch((error) => {
        if (!stop) {
          setPost(null);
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
        Memuat tulisan...
      </div>
    );
  }

  if (loadError && !isNotFound(loadError)) {
    return (
      <RequestFailedPage
        fullScreen
        error={loadError}
        onRetry={() => setAttempt((value) => value + 1)}
        backTo="/admin/tulisan"
        backLabel="Kembali ke daftar"
      />
    );
  }

  if (loadError || !post) {
    return (
      <div className="cms-admin min-vh-100 bg-[#f8fafc]">
        <NotFoundPage message={loadError?.message} actionHref="/admin/tulisan" actionLabel="Kembali ke daftar" />
      </div>
    );
  }

  const save = async (data) => {
    const payload = puckToPost(data, post);
    if (!payload.title || !payload.date) {
      setFailNotice('Judul dan tanggal wajib diisi.');
      return false;
    }
    setSaving(true);
    try {
      const next = await updatePost(post.slug, payload);
      setPost(next);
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
        config={blogPuckConfig}
        data={postToPuck(post)}
        slug={`blog/${post.slug}`}
        onBack={() => navigate('/admin/tulisan')}
        backLabel="Kembali ke Daftar"
        onNext={async (data) => {
          if (await save(data)) setSaved(true);
        }}
        nextLabel="Simpan Perubahan"
        isSubmitting={saving}
      />
      <SaveSuccessModal
        open={saved}
        onStay={() => setSaved(false)}
        onLeave={() => navigate('/admin/tulisan')}
      />
      <ActionFailModal
        open={Boolean(failNotice)}
        area="tulisan"
        action="simpan"
        message={failNotice || ''}
        onClose={() => setFailNotice(null)}
      />
    </div>
  );
}

export default function PostPuckEditor() {
  const { slug } = useParams();
  return <EditorScreen key={slug} slug={decodeURIComponent(slug || '')} />;
}
