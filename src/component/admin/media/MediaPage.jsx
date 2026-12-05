import { useEffect, useRef, useState } from 'react';
import { createPdf, deleteImage, deletePdf, listImages, listPdfs, updateImage, updatePdf } from '../../../cms/api.js';
import { formatBytes, formatIdDate } from '../../../cms/format.js';
import { deleteFile, dropMediaUrl, getFile, putFile } from '../../../cms/idb.js';
import { storeWebpImage } from '../../../cms/uploadImage.js';
import { useMediaUrl } from '../../../cms/useCms.js';
import AdminLoading from '../AdminLoading.jsx';
import RequestFailedPage from '../RequestFailedPage.jsx';
import { Icon, Modal, fieldClass } from '../ui.jsx';

export default function MediaPage() {
  const [tab, setTab] = useState('gambar');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [rename, setRename] = useState(null);
  const [remove, setRemove] = useState(null);
  const [busy, setBusy] = useState(false);
  const [images, setImages] = useState([]);
  const [pdfs, setPdfs] = useState([]);
  const inputRef = useRef(null);

  const reloadImages = () => listImages().then(setImages).catch((err) => setError(err.message));
  const reloadPdfs = () => listPdfs().then(setPdfs).catch((err) => setError(err.message));
  const [failure, setFailure] = useState(null);
  const [ready, setReady] = useState(false);

  const loadAll = () => Promise.all([listImages(), listPdfs()])
    .then(([nextImages, nextPdfs]) => {
      setImages(nextImages);
      setPdfs(nextPdfs);
      setFailure(null);
    })
    .catch(setFailure)
    .finally(() => setReady(true));

  useEffect(() => {
    loadAll();
  }, []);

  const query = search.trim().toLowerCase();
  const source = tab === 'gambar' ? images : pdfs;
  const rows = source.filter((item) => !query || String(item.original_name || '').toLowerCase().includes(query));

  const upload = async (file) => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      if (tab === 'gambar') {
        if (!file.type.startsWith('image/')) throw new Error('File harus berupa gambar.');
        const fileId = crypto.randomUUID();
        await putFile(fileId, file);
        try {
          await createImage({ name: file.name || 'gambar', path: `local:${fileId}` });
        } catch (err) {
          await deleteFile(fileId);
          throw err;
        }
        await reloadImages();
      } else {
        if (file.type !== 'application/pdf') throw new Error('File harus berupa PDF.');
        const fileId = crypto.randomUUID();
        await putFile(fileId, file);
        try {
          await createPdf({ name: file.name || 'dokumen.pdf', path: `local:${fileId}` });
        } catch (err) {
          await deleteFile(fileId);
          throw err;
        }
        await reloadPdfs();
      }
    } catch (err) {
      setError(err.message || 'Gagal mengunggah file.');
    } finally {
      setBusy(false);
    }
  };

  if (!ready) return <AdminLoading />;

  if (failure) {
    return <RequestFailedPage error={failure} onRetry={loadAll} />;
  }

  return (
    <div className="d-flex flex-column gap-6 w-100 max-w-6xl mx-auto">
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-4">
        <div>
          <h1 className="text-2xl fw-bold text-slate-900 tracking-tight">Media</h1>
          <p className="text-sm text-slate-500 mt-1">Gambar dan PDF untuk halaman. File disimpan di browser ini.</p>
        </div>
        <div className="d-flex flex-column align-items-stretch gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="cursor-pointer d-inline-flex align-items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover-bg-slate-800 text-white text-sm fw-medium disabled-opacity-60"
          >
            <Icon name="upload" className="text-[18px]" />
            {busy ? `Mengunggah ${progress}%` : tab === 'gambar' ? 'Unggah Gambar' : 'Unggah PDF'}
          </button>
          {busy && tab === 'gambar' ? (
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-100 rounded-full bg-blue-600" style={{ width: `${progress}%` }} />
            </div>
          ) : null}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={tab === 'gambar' ? 'image/*' : 'application/pdf'}
          className="d-none"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            upload(file);
          }}
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-3.5 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
        <div className="d-flex align-items-center gap-2">
          {['gambar', 'pdf'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => { setTab(key); setSearch(''); }}
              className={tab === key
                ? 'cursor-pointer px-4 py-2 rounded-xl bg-blue-50 text-blue-700 text-sm fw-semibold border border-blue-200'
                : 'cursor-pointer px-4 py-2 rounded-xl text-slate-600 text-sm fw-medium hover-bg-slate-50'}
            >
              {key === 'gambar' ? 'Gambar' : 'PDF'}
            </button>
          ))}
        </div>
        <div className="position-relative md-w-80">
          <Icon name="search" className="position-absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nama file..."
            className="w-100 bg-slate-50 text-sm rounded-xl pl-10 pr-3 py-2 border border-transparent focus-border-slate-800 focus-bg-white focus-outline-none"
          />
        </div>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center text-sm text-slate-500">
          Belum ada {tab === 'gambar' ? 'gambar' : 'PDF'}.
        </div>
      ) : (
        <div className="d-grid grid-cols-2 md-grid-cols-3 xl-grid-cols-4 gap-4">
          {rows.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              kind={tab}
              onRename={() => setRename(item)}
              onDelete={() => setRemove(item)}
            />
          ))}
        </div>
      )}

      <RenameModal
        item={rename}
        onClose={() => setRename(null)}
        onSave={async (name) => {
          if (!rename) return;
          try {
            if (tab === 'gambar') {
              await updateImage(rename.id, { name, path: rename.path });
              await reloadImages();
            } else {
              await updatePdf(rename.id, { name, path: rename.path });
              await reloadPdfs();
            }
            setError('');
            setRename(null);
          } catch (err) {
            setError(err.message || 'Gagal mengganti nama.');
          }
        }}
      />
      <Modal open={Boolean(remove)} onClose={() => setRemove(null)}>
        <h3 className="font-display fw-bold text-lg text-slate-900">Hapus file ini?</h3>
        <p className="mt-2 text-xs text-slate-500">File akan dihapus dari penyimpanan browser ini.</p>
        <p className="mt-3 text-sm fw-medium text-slate-800 text-truncate">{remove?.original_name}</p>
        <div className="mt-5 d-flex justify-content-end gap-2">
          <button type="button" onClick={() => setRemove(null)} className="cursor-pointer px-4 py-2 text-xs fw-medium bg-slate-100 rounded-xl">Batal</button>
          <button
            type="button"
            onClick={async () => {
              if (!remove) return;
              try {
                if (tab === 'gambar') {
                  await deleteImage(remove.id);
                  const fileId = String(remove.path || '').startsWith('local:') ? String(remove.path).slice('local:'.length) : '';
                  if (fileId) {
                    await deleteFile(fileId);
                    dropMediaUrl(fileId);
                  }
                  await reloadImages();
                } else {
                  await deletePdf(remove.id);
                  const fileId = String(remove.path || '').startsWith('local:') ? String(remove.path).slice('local:'.length) : '';
                  if (fileId) {
                    await deleteFile(fileId);
                    dropMediaUrl(fileId);
                  }
                  await reloadPdfs();
                }
                setError('');
                setRemove(null);
              } catch (err) {
                setError(err.message || 'Gagal menghapus file.');
              }
            }}
            className="cursor-pointer px-4 py-2 text-xs fw-semibold text-white bg-red-600 hover-bg-red-700 rounded-xl"
          >
            Hapus
          </button>
        </div>
      </Modal>
    </div>
  );
}

function MediaCard({ item, kind, onRename, onDelete }) {
  const src = useMediaUrl(kind === 'gambar' ? item.path : '');
  const [fileSize, setFileSize] = useState(0);
  useEffect(() => {
    const fileId = String(item.path || '').startsWith('local:') ? String(item.path).slice('local:'.length) : '';
    if (!fileId) return undefined;
    let stop = false;
    getFile(fileId).then((blob) => {
      if (!stop) setFileSize(blob?.size || 0);
    });
    return () => {
      stop = true;
    };
  }, [item.path, kind]);
  const size = fileSize;
  return (
    <article className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden d-flex flex-column">
      {kind === 'gambar' ? (
        <img src={src || undefined} alt="" className="h-36 w-100 object-cover bg-slate-100" />
      ) : (
        <div className="h-36 w-100 bg-slate-50 d-flex align-items-center justify-content-center text-slate-400">
          <Icon name="picture_as_pdf" className="text-4xl" />
        </div>
      )}
      <div className="p-3 d-flex flex-column gap-2">
        <p className="text-sm fw-medium text-slate-900 text-truncate" title={item.original_name}>{item.original_name}</p>
        <p className="text-[11px] font-mono text-slate-500">{formatBytes(size)} · {formatIdDate(item.created_at)}</p>
        <div className="d-flex justify-content-end gap-1">
          <button type="button" onClick={onRename} className="cursor-pointer p-1.5 rounded-lg text-slate-500 hover-bg-slate-100" title="Ganti nama">
            <Icon name="edit" className="text-[18px]" />
          </button>
          <button type="button" onClick={onDelete} className="cursor-pointer p-1.5 rounded-lg text-slate-500 hover-text-red-600 hover-bg-red-50" title="Hapus">
            <Icon name="delete" className="text-[18px]" />
          </button>
        </div>
      </div>
    </article>
  );
}

function RenameModal({ item, onClose, onSave }) {
  return (
    <Modal open={Boolean(item)} onClose={onClose}>
      <h3 className="font-display fw-bold text-base text-slate-900">Ganti nama</h3>
      {item ? <RenameForm key={item.id} initial={item.original_name} onClose={onClose} onSave={onSave} /> : null}
    </Modal>
  );
}

function RenameForm({ initial, onClose, onSave }) {
  const [name, setName] = useState(initial);
  return (
    <form
      className="mt-4 d-flex flex-column gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!name.trim()) return;
        onSave(name.trim());
      }}
    >
      <input value={name} onChange={(event) => setName(event.target.value)} className={fieldClass} />
      <div className="d-flex justify-content-end gap-2">
        <button type="button" onClick={onClose} className="cursor-pointer px-4 py-2 text-xs bg-slate-100 rounded-xl">Batal</button>
        <button type="submit" className="cursor-pointer px-4 py-2 text-xs fw-semibold text-white bg-slate-900 rounded-xl">Simpan</button>
      </div>
    </form>
  );
}
