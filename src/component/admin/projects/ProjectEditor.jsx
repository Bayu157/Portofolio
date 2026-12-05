import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createProject, getProject, updateProject } from '../../../cms/api.js';
import { slugify } from '../../../cms/format.js';
import ImageField from '../../../puck/ImageField.jsx';
import NotFoundPage from '../../page/NotFoundPage.jsx';
import RequestFailedPage, { isNotFound } from '../RequestFailedPage.jsx';
import { Icon, fieldClass } from '../ui.jsx';

const emptyProject = {
  title: '',
  slug: '',
  status: 'DRAFT',
  badge: '',
  description: '',
  imageUrl: '',
  detailLabel: 'View Detail',
  detailHref: '',
  detailTarget: 'internal',
  tags: [{ name: '', icon: '' }],
};

export default function ProjectEditor() {
  const { slug: routeSlug } = useParams();
  const navigate = useNavigate();
  const isNew = !routeSlug;
  const [form, setForm] = useState(emptyProject);
  const [slugTouched, setSlugTouched] = useState(false);
  const [projectId, setProjectId] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(!isNew);
  const [failure, setFailure] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (isNew) return undefined;
    let stop = false;
    setLoading(true);
    getProject(routeSlug).then((project) => {
      if (stop) return;
      setFailure(null);
      setProjectId(project.id);
      setForm({
        title: project.title || '',
        slug: project.slug || '',
        status: project.status || 'DRAFT',
        badge: project.badge || '',
        description: project.description || '',
        imageUrl: project.imageUrl || '',
        detailLabel: project.detailLabel || 'View Detail',
        detailHref: project.detailLink?.href || '',
        detailTarget: project.detailLink?.target || 'internal',
        tags: project.tags?.length ? project.tags : [{ name: '', icon: '' }],
      });
      setLoading(false);
    }).catch((err) => {
      if (!stop) {
        setFailure(err);
        setLoading(false);
      }
    });
    return () => {
      stop = true;
    };
  }, [isNew, routeSlug, attempt]);

  const setField = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    const title = form.title.trim();
    const slug = slugify(form.slug || form.title);
    if (!title || !slug) {
      setError('Judul dan slug wajib diisi.');
      return;
    }
    const payload = {
      ...form,
      title,
      slug,
      tags: form.tags.filter((tag) => tag.name.trim()).map((tag) => ({
        name: tag.name.trim(),
        icon: tag.icon.trim() || 'code',
      })),
      detailLink: { target: form.detailTarget, href: form.detailHref.trim() },
    };
    setBusy(true);
    try {
      if (isNew) {
        const created = await createProject(payload);
        navigate(`/admin/portofolio/${encodeURIComponent(created.slug)}`, { replace: true });
        return;
      }
      await updateProject(projectId, payload);
      if (payload.slug !== routeSlug) {
        navigate(`/admin/portofolio/${encodeURIComponent(payload.slug)}`, { replace: true });
      }
      setError('');
      setBusy(false);
    } catch (err) {
      setError(err.message || 'Gagal menyimpan portofolio.');
      setBusy(false);
    }
  };

  if (loading) {
    return <div className="text-sm text-slate-500">Memuat portofolio...</div>;
  }

  if (failure && isNotFound(failure)) {
    return <NotFoundPage message={failure.message} actionHref="/admin/portofolio" actionLabel="Kembali ke daftar" />;
  }

  if (failure) {
    return (
      <RequestFailedPage
        error={failure}
        onRetry={() => setAttempt((value) => value + 1)}
        backTo="/admin/portofolio"
        backLabel="Kembali ke daftar"
      />
    );
  }

  return (
    <div className="w-100 max-w-3xl mx-auto d-flex flex-column gap-6">
      <div>
        <Link to="/admin/portofolio" className="d-inline-flex align-items-center gap-1 text-xs fw-medium text-slate-500 hover-text-blue-700">
          <Icon name="arrow_back" className="text-[16px]" />
          Daftar Portofolio
        </Link>
        <h1 className="mt-3 text-2xl fw-bold text-slate-900 tracking-tight">{isNew ? 'Portofolio Baru' : 'Edit Portofolio'}</h1>
        <p className="text-sm text-slate-500 mt-1">Isi kartu yang tampil di halaman portofolio.</p>
      </div>
      <form onSubmit={submit} className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 d-flex flex-column gap-4">
        <label className="d-flex flex-column gap-1.5">
          <span className="text-xs fw-semibold text-slate-700">Judul</span>
          <input
            value={form.title}
            onChange={(event) => {
              const value = event.target.value;
              setForm((current) => ({
                ...current,
                title: value,
                slug: slugTouched ? current.slug : slugify(value),
              }));
            }}
            className={fieldClass}
            placeholder="Judul portofolio"
          />
        </label>
        <label className="d-flex flex-column gap-1.5">
          <span className="text-xs fw-semibold text-slate-700">Slug</span>
          <input
            value={form.slug}
            onChange={(event) => {
              setSlugTouched(true);
              setField('slug', slugify(event.target.value));
            }}
            className={`${fieldClass} font-mono`}
            placeholder="judul-portofolio"
          />
          <span className="text-[11px] font-mono text-slate-500">/portofolio</span>
        </label>
        <div className="d-grid gap-4 sm-grid-cols-2">
          <label className="d-flex flex-column gap-1.5">
            <span className="text-xs fw-semibold text-slate-700">Badge</span>
            <input value={form.badge} onChange={(event) => setField('badge', event.target.value)} className={fieldClass} placeholder="In Development" />
          </label>
          <label className="d-flex flex-column gap-1.5">
            <span className="text-xs fw-semibold text-slate-700">Status</span>
            <select value={form.status} onChange={(event) => setField('status', event.target.value)} className={fieldClass}>
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
            </select>
          </label>
        </div>
        <label className="d-flex flex-column gap-1.5">
          <span className="text-xs fw-semibold text-slate-700">Deskripsi</span>
          <textarea value={form.description} onChange={(event) => setField('description', event.target.value)} rows={4} className={fieldClass} placeholder="Ringkasan proyek" />
        </label>
        <div className="d-flex flex-column gap-1.5">
          <span className="text-xs fw-semibold text-slate-700">Gambar</span>
          <ImageField value={form.imageUrl} onChange={(value) => setField('imageUrl', value)} />
        </div>
        <div className="d-grid gap-4 sm-grid-cols-[1fr_1fr_140px]">
          <label className="d-flex flex-column gap-1.5">
            <span className="text-xs fw-semibold text-slate-700">Label tautan</span>
            <input value={form.detailLabel} onChange={(event) => setField('detailLabel', event.target.value)} className={fieldClass} placeholder="View Detail" />
          </label>
          <label className="d-flex flex-column gap-1.5">
            <span className="text-xs fw-semibold text-slate-700">URL tautan</span>
            <input value={form.detailHref} onChange={(event) => setField('detailHref', event.target.value)} className={fieldClass} placeholder="/halaman/proyek atau https://" />
          </label>
          <label className="d-flex flex-column gap-1.5">
            <span className="text-xs fw-semibold text-slate-700">Target</span>
            <select value={form.detailTarget} onChange={(event) => setField('detailTarget', event.target.value)} className={fieldClass}>
              <option value="internal">Internal</option>
              <option value="external">Eksternal</option>
            </select>
          </label>
        </div>
        <div className="d-flex flex-column gap-2">
          <span className="text-xs fw-semibold text-slate-700">Tag</span>
          {form.tags.map((tag, index) => (
            <div key={index} className="d-grid grid-cols-[1fr_1fr_auto] gap-2">
              <input
                value={tag.name}
                onChange={(event) => {
                  const tags = form.tags.map((item, itemIndex) => (itemIndex === index ? { ...item, name: event.target.value } : item));
                  setField('tags', tags);
                }}
                className={fieldClass}
                placeholder="React"
              />
              <input
                value={tag.icon}
                onChange={(event) => {
                  const tags = form.tags.map((item, itemIndex) => (itemIndex === index ? { ...item, icon: event.target.value } : item));
                  setField('tags', tags);
                }}
                className={fieldClass}
                placeholder="javascript"
              />
              <button
                type="button"
                onClick={() => setField('tags', form.tags.filter((_, itemIndex) => itemIndex !== index))}
                className="cursor-pointer rounded-xl border border-slate-200 px-3 text-xs fw-medium text-slate-600 hover-bg-slate-100"
              >
                Hapus
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setField('tags', [...form.tags, { name: '', icon: '' }])}
            className="cursor-pointer align-self-start rounded-xl border border-slate-200 px-3 py-2 text-xs fw-medium text-slate-700 hover-bg-slate-100"
          >
            Tambah tag
          </button>
        </div>
        {error ? <p className="text-xs text-red-600">{error}</p> : null}
        <div className="d-flex justify-content-end gap-2 pt-2">
          <Link to="/admin/portofolio" className="px-4 py-2 text-xs fw-medium text-slate-700 bg-slate-100 hover-bg-slate-200/70 border border-slate-200 rounded-xl">Batal</Link>
          <button type="submit" disabled={busy} className="cursor-pointer px-4 py-2 rounded-xl bg-slate-900 hover-bg-slate-800 text-white text-xs fw-semibold disabled-opacity-60">
            {busy ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </div>
  );
}
