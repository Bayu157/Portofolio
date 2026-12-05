import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPage } from '../../../cms/api.js';
import { slugify } from '../../../cms/format.js';
import { Icon, fieldClass } from '../ui.jsx';

export default function CreatePage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const nextTitle = title.trim();
    const nextSlug = slugify(slug || title);
    if (!nextTitle || !nextSlug) {
      setError('Judul dan slug wajib diisi.');
      return;
    }
    setBusy(true);
    try {
      const page = await createPage({ title: nextTitle, slug: nextSlug, status: 'DRAFT', puck_data: null });
      navigate(`/admin/editor/${encodeURIComponent(page.slug)}`);
    } catch (err) {
      setError(err.message || 'Gagal membuat halaman.');
      setBusy(false);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col gap-6">
      <div>
        <Link to="/admin/halaman" className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover-text-blue-700">
          <Icon name="arrow_back" className="text-[16px]" />
          Daftar Halaman
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 tracking-tight">Halaman Baru</h1>
        <p className="text-sm text-slate-500 mt-1">Isi judul dan slug, lalu susun kontennya di editor.</p>
      </div>
      <form onSubmit={submit} className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-slate-700">Judul</span>
          <input
            value={title}
            onChange={(event) => {
              const value = event.target.value;
              setTitle(value);
              if (!slugTouched) setSlug(slugify(value));
            }}
            className={fieldClass}
            placeholder="Judul halaman"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-slate-700">Slug</span>
          <input
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(slugify(event.target.value));
            }}
            className={`${fieldClass} font-mono`}
            placeholder="judul-halaman"
          />
          <span className="text-[11px] font-mono text-slate-400">/halaman/{slug || 'slug'}</span>
        </label>
        {error ? <p className="text-xs text-red-600">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-2">
          <Link to="/admin/halaman" className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover-bg-slate-200/70 border border-slate-200 rounded-xl">Batal</Link>
          <button type="submit" disabled={busy} className="cursor-pointer px-4 py-2 rounded-xl bg-slate-900 hover-bg-slate-800 text-white text-xs font-semibold disabled-opacity-60">
            {busy ? 'Menyimpan...' : 'Lanjut ke Editor'}
          </button>
        </div>
      </form>
    </div>
  );
}
