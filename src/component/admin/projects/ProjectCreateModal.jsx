import { useEffect, useState } from 'react';
import { createProject, listImages, listPages } from '../../../cms/api.js';
import { slugify } from '../../../cms/format.js';
import { cmsPagePath } from '../../../cms/navigation.js';
import { useMediaUrl } from '../../../cms/useCms.js';
import {
  CmsPagePickerModal,
  LinkKindToggle,
  ModalActions,
  ModalHeading,
  PageSelectButton,
  inputClass,
  labelClass,
} from '../navigasi/CmsPagePicker.jsx';
import { Icon, Modal } from '../ui.jsx';

const emptyForm = {
  title: '',
  slug: '',
  badge: '',
  description: '',
  imageUrl: '',
  detailLabel: 'View Detail',
  detailHref: '',
  detailTarget: 'internal',
  status: 'DRAFT',
  tags: [{ name: '', icon: '' }],
};

function ImageChoice({ image, active, onSelect }) {
  const src = useMediaUrl(image.path);
  return (
    <button
      type="button"
      onClick={() => onSelect(image.path)}
      className={`cursor-pointer overflow-hidden rounded-xl border text-start ${active ? 'border-blue-600 ring-2 ring-blue-600/30' : 'border-slate-200 hover-border-blue-300'}`}
    >
      {src ? <img src={src} alt={image.original_name || image.name} className="h-24 w-100 object-cover" /> : <div className="d-flex h-24 align-items-center justify-content-center bg-slate-50 text-slate-500"><Icon name="image" /></div>}
      <span className="d-block text-truncate px-2 py-1.5 text-[11px] fw-medium text-slate-700">{image.original_name || image.name}</span>
    </button>
  );
}

function ImagePickerModal({ open, value, images, onClose, onSelect }) {
  if (!open) return null;
  return (
    <div className="position-fixed inset-0 z-[80] d-flex align-items-center justify-content-center p-4" role="dialog" aria-modal="true">
      <button type="button" aria-label="Tutup" className="cursor-pointer position-fixed inset-0 bg-slate-900/45 backdrop-blur-md" onClick={onClose} />
      <div className="position-relative d-flex max-h-[70vh] w-100 max-w-2xl flex-column overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="d-flex align-items-start justify-content-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="text-base fw-bold text-slate-800">Pilih Gambar</h3>
            <p className="text-[11px] text-slate-500">Gambar diambil dari media yang sudah diunggah.</p>
          </div>
          <button type="button" onClick={onClose} className="cursor-pointer d-flex h-8 w-8 align-items-center justify-content-center rounded-lg text-slate-400 hover-bg-slate-100">
            <Icon name="close" className="text-[18px]" />
          </button>
        </div>
        <div className="min-h-0 flex-fill overflow-y-auto p-4">
          {images.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">Belum ada gambar di media.</p>
          ) : (
            <div className="d-grid grid-cols-2 gap-3 sm-grid-cols-3">
              {images.map((image) => (
                <ImageChoice key={image.id} image={image} active={image.path === value} onSelect={onSelect} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProjectCreateModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [pages, setPages] = useState([]);
  const [images, setImages] = useState([]);
  const [pageOpen, setPageOpen] = useState(false);
  const [imageOpen, setImageOpen] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const preview = useMediaUrl(form.imageUrl);
  const selectedPage = pages.find((page) => cmsPagePath(page.slug) === form.detailHref) || null;

  useEffect(() => {
    if (!open) return undefined;
    setForm(emptyForm);
    setSlugTouched(false);
    setError('');
    setBusy(false);
    listPages().then(setPages).catch(() => setPages([]));
    listImages().then(setImages).catch(() => setImages([]));
    return undefined;
  }, [open]);

  const setField = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    const title = form.title.trim();
    const slug = slugify(form.slug || form.title);
    if (!title || !slug) {
      setError('Judul dan slug wajib diisi.');
      return;
    }
    setBusy(true);
    try {
      await createProject({
        ...form,
        title,
        slug,
        tags: form.tags.filter((tag) => tag.name.trim()).map((tag) => ({
          name: tag.name.trim(),
          icon: tag.icon.trim() || 'code',
        })),
        detailLink: { target: form.detailTarget, href: form.detailHref.trim() },
      });
      onCreated?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal membuat portofolio.');
      setBusy(false);
    }
  };

  return (
    <>
      <Modal open={open} onClose={onClose} maxWidth="max-w-xl" scroll>
        <ModalHeading icon="work" title="Portofolio Baru" subtitle="Isi kartu, pilih gambar, lalu tentukan path internal atau eksternal." />
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className={labelClass}>Judul *</label>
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
              className={inputClass}
              placeholder="Judul portofolio"
              required
            />
          </div>
          <div>
            <label className={labelClass}>Slug *</label>
            <input
              value={form.slug}
              onChange={(event) => {
                setSlugTouched(true);
                setField('slug', slugify(event.target.value));
              }}
              className={`${inputClass} font-mono text-xs`}
              placeholder="judul-portofolio"
              required
            />
          </div>
          <div className="d-grid gap-3 sm-grid-cols-2">
            <div>
              <label className={labelClass}>Badge</label>
              <input value={form.badge} onChange={(event) => setField('badge', event.target.value)} className={inputClass} placeholder="In Development" />
            </div>
            <div>
              <label className={labelClass}>Status</label>
              <select value={form.status} onChange={(event) => setField('status', event.target.value)} className={inputClass}>
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Deskripsi</label>
            <textarea value={form.description} onChange={(event) => setField('description', event.target.value)} rows={3} className={`${inputClass} h-auto py-2`} placeholder="Ringkasan proyek" />
          </div>
          <div>
            <label className={labelClass}>Gambar</label>
            <button type="button" onClick={() => setImageOpen(true)} className="cursor-pointer mt-1 d-flex h-10 w-100 align-items-center justify-content-between gap-2 rounded-lg border border-slate-200 bg-white px-3 text-start text-slate-800">
              <span className="text-truncate text-xs">{form.imageUrl ? 'Gambar dipilih' : <span className="text-slate-400">Pilih gambar dari media...</span>}</span>
              <Icon name="expand_more" className="flex-shrink-0 text-[16px] text-slate-400" />
            </button>
            {preview ? <img src={preview} alt="" className="mt-2 h-28 w-100 rounded-lg border border-slate-200 object-contain" /> : null}
          </div>
          <LinkKindToggle
            value={form.detailTarget}
            onChange={(kind) => setForm((current) => ({ ...current, detailTarget: kind, detailHref: '' }))}
          />
          {form.detailTarget === 'internal' ? (
            <div>
              <label className={labelClass}>Path internal</label>
              <PageSelectButton
                page={selectedPage}
                href={form.detailHref}
                placeholder="Pilih halaman CMS..."
                onClick={() => setPageOpen(true)}
              />
              <input
                value={form.detailHref}
                onChange={(event) => setField('detailHref', event.target.value)}
                className={`${inputClass} mt-2 font-mono text-xs`}
                placeholder="/halaman/slug"
              />
              <p className="mt-1 text-[11px] text-slate-500">Pilih halaman CMS, atau ketik path internal yang diawali /.</p>
            </div>
          ) : (
            <div>
              <label className={labelClass}>URL eksternal</label>
              <input
                value={form.detailHref}
                onChange={(event) => setField('detailHref', event.target.value)}
                className={`${inputClass} font-mono text-xs`}
                placeholder="https://contoh.ac.id/halaman"
              />
              <p className="mt-1 text-[11px] text-slate-500">Dibuka di tab baru. Gunakan URL lengkap, termasuk https://</p>
            </div>
          )}
          <div>
            <label className={labelClass}>Label tautan</label>
            <input value={form.detailLabel} onChange={(event) => setField('detailLabel', event.target.value)} className={inputClass} placeholder="View Detail" />
          </div>
          <div className="space-y-2">
            <span className={labelClass}>Tag</span>
            {form.tags.map((tag, index) => (
              <div key={index} className="d-grid grid-cols-[1fr_1fr_auto] gap-2">
                <input
                  value={tag.name}
                  onChange={(event) => setField('tags', form.tags.map((item, itemIndex) => (itemIndex === index ? { ...item, name: event.target.value } : item)))}
                  className={inputClass}
                  placeholder="React"
                />
                <input
                  value={tag.icon}
                  onChange={(event) => setField('tags', form.tags.map((item, itemIndex) => (itemIndex === index ? { ...item, icon: event.target.value } : item)))}
                  className={inputClass}
                  placeholder="javascript"
                />
                <button type="button" onClick={() => setField('tags', form.tags.filter((_, itemIndex) => itemIndex !== index))} className="cursor-pointer rounded-lg border border-slate-200 px-3 text-xs fw-medium text-slate-600 hover-bg-slate-100">
                  Hapus
                </button>
              </div>
            ))}
            <button type="button" onClick={() => setField('tags', [...form.tags, { name: '', icon: '' }])} className="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs fw-medium text-slate-700 hover-bg-slate-100">
              Tambah tag
            </button>
          </div>
          {error ? <p className="text-xs text-red-600">{error}</p> : null}
          <ModalActions onClose={onClose} submit={busy ? 'Menyimpan...' : 'Buat Portofolio'} />
        </form>
      </Modal>
      <ImagePickerModal
        open={imageOpen}
        value={form.imageUrl}
        images={images}
        onClose={() => setImageOpen(false)}
        onSelect={(path) => {
          setField('imageUrl', path);
          setImageOpen(false);
        }}
      />
      <CmsPagePickerModal
        open={pageOpen}
        value={form.detailHref}
        pages={pages}
        onClose={() => setPageOpen(false)}
        onSelect={(page, href) => {
          setField('detailHref', href || cmsPagePath(page.slug));
          setPageOpen(false);
        }}
      />
    </>
  );
}
