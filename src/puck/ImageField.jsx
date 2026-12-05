import { useEffect, useState } from 'react';
import { listImages } from '../cms/api.js';
import { storeWebpImage } from '../cms/uploadImage.js';
import { useMediaUrl } from '../cms/useCms.js';

export default function ImageField({ value, onChange }) {
  const [images, setImages] = useState([]);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const preview = useMediaUrl(value);

  const reload = () => listImages().then(setImages).catch(() => setImages([]));

  useEffect(() => {
    let stop = false;
    listImages().then((rows) => {
      if (!stop) setImages(rows);
    }).catch(() => {
      if (!stop) setImages([]);
    });
    return () => {
      stop = true;
    };
  }, []);

  const upload = async (file) => {
    if (!file) return;
    setBusy(true);
    setError('');
    setProgress(0);
    try {
      const row = await storeWebpImage(file, setProgress);
      await reload();
      onChange(row.path);
    } catch (err) {
      setError(err.message || 'Gagal mengunggah gambar.');
      setProgress(0);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-2">
      <label className={`d-flex cursor-pointer align-items-center justify-content-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-2 py-2 text-xs fw-semibold text-slate-700 ${busy ? 'pe-none opacity-70' : 'hover-bg-slate-100'}`}>
        {busy ? `Mengunggah ${progress}%` : 'Unggah gambar'}
        <input
          type="file"
          accept="image/*"
          className="d-none"
          disabled={busy}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            upload(file);
          }}
        />
      </label>
      {busy ? (
        <div className="h-1.5 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-100 rounded-full bg-blue-600 transition-[width] duration-150" style={{ width: `${progress}%` }} />
        </div>
      ) : null}
      {error ? <p className="text-[11px] text-red-600">{error}</p> : null}
      <select
        value={images.some((item) => item.path === value) ? value : ''}
        onChange={(event) => onChange(event.target.value)}
        className="w-100 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700"
      >
        <option value="">Pilih dari media</option>
        {images.map((item) => (
          <option key={item.id} value={item.path}>{item.original_name}</option>
        ))}
      </select>
      <input
        value={value || ''}
        onChange={(event) => onChange(event.target.value)}
        placeholder="atau tempel URL gambar"
        className="w-100 rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-700"
      />
      {preview ? <img src={preview} alt="" className="h-24 w-100 rounded-lg border border-slate-200 object-cover" /> : null}
    </div>
  );
}
