import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPost } from '../../../cms/api.js';
import { slugify, todayDate } from '../../../cms/format.js';
import ImageField from '../../../puck/ImageField.jsx';
import { Icon, fieldClass } from '../ui.jsx';

export default function PostEditor() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [date, setDate] = useState(todayDate());
  const [excerpt, setExcerpt] = useState('');
  const [cover, setCover] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const nextTitle = title.trim();
    const nextSlug = slugify(slug || title);
    if (!nextTitle || !nextSlug || !date) {
      setError('Judul, slug, dan tanggal wajib diisi.');
      return;
    }
    setBusy(true);
    try {
      const post = await createPost({
        title: nextTitle,
        slug: nextSlug,
        excerpt: excerpt.trim().slice(0, 500),
        date,
        paragraphs: [],
        content: {
          root: {
            props: {
              title: nextTitle,
              date,
              excerpt: excerpt.trim().slice(0, 500),
              cover: cover.trim(),
            },
          },
          content: [],
        },
      });
      navigate(`/admin/tulisan/editor/${encodeURIComponent(post.slug)}`);
    } catch (err) {
      setError(err.message || 'Gagal membuat tulisan.');
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto d-flex w-100 max-w-xl flex-column gap-6">
      <div>
        <Link to="/admin/tulisan" className="d-inline-flex align-items-center gap-1 text-xs fw-medium text-slate-500 hover-text-blue-700">
          <Icon name="arrow_back" className="text-[16px]" />
          Daftar Tulisan
        </Link>
        <h1 className="mt-3 text-2xl fw-bold tracking-tight text-slate-900">Tulisan Baru</h1>
        <p className="mt-1 text-sm text-slate-500">Isi judul, ringkasan, gambar kartu, dan tanggal, lalu susun tulisannya dengan drag and drop.</p>
      </div>
      <form onSubmit={submit} className="d-flex flex-column gap-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
        <label className="d-flex flex-column gap-1.5">
          <span className="text-xs fw-semibold text-slate-700">Judul</span>
          <input
            value={title}
            onChange={(event) => {
              const value = event.target.value;
              setTitle(value);
              if (!slugTouched) setSlug(slugify(value));
            }}
            className={fieldClass}
            placeholder="Judul tulisan"
          />
        </label>
        <label className="d-flex flex-column gap-1.5">
          <span className="text-xs fw-semibold text-slate-700">Slug</span>
          <input
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(slugify(event.target.value));
            }}
            className={`${fieldClass} font-mono`}
            placeholder="judul-tulisan"
          />
          <span className="font-mono text-[11px] text-slate-400">/blog/{slug || 'slug'}</span>
        </label>
        <label className="d-flex flex-column gap-1.5">
          <span className="text-xs fw-semibold text-slate-700">Ringkasan</span>
          <textarea
            value={excerpt}
            onChange={(event) => setExcerpt(event.target.value.slice(0, 500))}
            rows={3}
            className={`${fieldClass} resize-none`}
            placeholder="Ringkasan singkat yang tampil di daftar blog"
          />
          <span className="text-[11px] text-slate-400">{excerpt.trim().length}/500</span>
        </label>
        <label className="d-flex flex-column gap-1.5">
          <span className="text-xs fw-semibold text-slate-700">Gambar kartu</span>
          <ImageField value={cover} onChange={setCover} />
          <span className="text-[11px] text-slate-400">Gambar ini tampil di kartu daftar blog.</span>
        </label>
        <label className="d-flex flex-column gap-1.5">
          <span className="text-xs fw-semibold text-slate-700">Tanggal</span>
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className={fieldClass} />
        </label>
        {error ? <p className="text-xs text-red-600">{error}</p> : null}
        <div className="d-flex justify-content-end gap-2 pt-2">
          <Link to="/admin/tulisan" className="rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-xs fw-medium text-slate-700 hover-bg-slate-200/70">Batal</Link>
          <button type="submit" disabled={busy} className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs fw-semibold text-white hover-bg-slate-800 disabled-opacity-60">
            {busy ? 'Menyimpan...' : 'Lanjut ke Editor'}
          </button>
        </div>
      </form>
    </div>
  );
}
