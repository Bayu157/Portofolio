import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { deletePost, listPosts, setMainPost } from '../../../cms/api.js';
import { formatIdDate } from '../../../cms/format.js';
import AdminLoading from '../AdminLoading.jsx';
import RequestFailedPage from '../RequestFailedPage.jsx';
import { Icon, Modal } from '../ui.jsx';

const PAGE_SIZE = 10;

export default function PostsList() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(null);
  const [failure, setFailure] = useState(null);
  const [ready, setReady] = useState(false);

  const reload = () => listPosts()
    .then((next) => {
      setRows(next);
      setFailure(null);
    })
    .catch(setFailure)
    .finally(() => setReady(true));

  useEffect(() => {
    reload();
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const matched = query
      ? rows.filter((post) => `${post.title} ${post.slug}`.toLowerCase().includes(query))
      : rows;
    return [...matched].sort((left, right) => {
      const diff = String(left.date || '').localeCompare(String(right.date || ''));
      return order === 'desc' ? -diff : diff;
    });
  }, [rows, search, order]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const start = (safePage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);
  const from = filtered.length === 0 ? 0 : start + 1;
  const to = start + visible.length;
  const go = (next) => setPage(Math.min(pageCount, Math.max(1, next)));

  if (!ready) return <AdminLoading />;

  if (failure) {
    return <RequestFailedPage error={failure} onRetry={reload} />;
  }

  return (
    <div className="d-flex w-100 max-w-7xl mx-auto flex-column gap-6">
      <div className="d-flex flex-column gap-4 flex-md-row align-items-md-center justify-content-md-between">
        <div>
          <h1 className="text-2xl fw-bold tracking-tight text-slate-900">Daftar Tulisan</h1>
          {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
        </div>
        <div className="d-flex align-items-center gap-3">
          <div className="d-none align-items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs fw-medium text-slate-600 d-sm-flex">
            <span className="h-2 w-2 rounded-full bg-slate-700" />
            <span>Total {rows.length} Tulisan</span>
          </div>
          <Link to="/admin/tulisan/baru" className="d-inline-flex align-items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm fw-medium text-white shadow-sm shadow-slate-900/20 hover-bg-slate-800">
            <Icon name="add" className="text-[18px]" />
            Tambah Tulisan
          </Link>
        </div>
      </div>

      <div className="position-relative z-10 d-flex flex-column gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-sm flex-md-row align-items-md-center justify-content-md-between">
        <div className="position-relative flex-fill">
          <Icon name="search" className="position-absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] text-slate-400" />
          <input
            value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1); }}
            placeholder="Cari berdasarkan judul atau slug..."
            className="w-100 rounded-xl border border-transparent bg-slate-50 py-2 pl-10 pr-10 text-sm text-slate-800 transition-all hover-bg-slate-100/70 focus-border-slate-800 focus-bg-white focus-outline-none"
          />
          <button type="button" onClick={() => { setSearch(''); setPage(1); }} className="cursor-pointer position-absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover-text-slate-600">
            <Icon name="close" className="text-[16px]" />
          </button>
        </div>
      </div>

      <div className="d-flex flex-column overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
        <div className="w-100 overflow-x-auto">
          <table className="w-100 border-collapse text-start">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs fw-semibold text-uppercase tracking-wider text-slate-700">
              <tr>
                <th className="w-14 px-4 py-3.5 text-center font-mono text-slate-500">No</th>
                <th className="px-4 py-3.5 text-slate-800">Judul Tulisan</th>
                <th className="px-4 py-3.5 text-slate-800">URL Path</th>
                <th className="px-4 py-3.5 text-slate-800">Utama</th>
                <th className="px-4 py-3.5 text-slate-800">
                  <button type="button" onClick={() => { setOrder((value) => (value === 'desc' ? 'asc' : 'desc')); setPage(1); }} className="cursor-pointer d-flex align-items-center gap-1 hover-text-slate-900">
                    Tanggal
                    <Icon name={order === 'desc' ? 'arrow_downward' : 'arrow_upward'} className="text-[15px]" />
                  </button>
                </th>
                <th className="px-4 py-3.5 text-end text-slate-800">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm text-slate-800">
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <Icon name="description" className="text-4xl text-slate-300" />
                    <p className="mt-2 fw-semibold text-slate-700">Belum ada tulisan</p>
                    <p className="mt-1 text-xs text-slate-500">Ubah pencarian, atau tambah tulisan baru.</p>
                  </td>
                </tr>
              ) : visible.map((post, index) => (
                <tr key={post.slug} className="group transition-colors hover-bg-slate-50/80">
                  <td className="px-4 py-3.5 text-center font-mono text-xs fw-semibold text-slate-500">{start + index + 1}</td>
                  <td className="px-4 py-3.5">
                    <div className="d-flex flex-column">
                      <Link to={`/admin/tulisan/editor/${encodeURIComponent(post.slug)}`} className="max-w-xs text-truncate fw-medium text-slate-900 transition-colors group-hover-text-blue-700">
                        {post.title}
                      </Link>
                      <span className="mt-0.5 font-mono text-[11px] text-slate-500">ID: {String(post.id).slice(0, 8)}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="d-inline-flex align-items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">/{post.slug}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <label className="d-inline-flex cursor-pointer align-items-center" title={post.featured ? 'Lepas dari hero blog' : 'Jadikan berita utama di hero blog'}>
                      <input
                        type="checkbox"
                        checked={Boolean(post.featured)}
                        onChange={async (event) => {
                          try {
                            await setMainPost(post.slug, event.target.checked);
                            setError('');
                            reload();
                          } catch (err) {
                            setError(err.message);
                          }
                        }}
                        className="h-4 w-4 cursor-pointer rounded border-slate-300 text-blue-600 accent-blue-600"
                      />
                      <span className="visually-hidden">Utama</span>
                    </label>
                  </td>
                  <td className="text-nowrap px-4 py-3.5 text-xs fw-medium text-slate-600">{formatIdDate(post.date)}</td>
                  <td className="text-nowrap px-4 py-3.5 text-end">
                    <div className="d-flex align-items-center justify-content-end gap-1">
                      <Link to={`/admin/tulisan/editor/${encodeURIComponent(post.slug)}`} title="Edit" className="rounded-lg p-1.5 text-slate-600 hover-bg-slate-100 hover-text-slate-900">
                        <Icon name="edit" className="text-[18px]" />
                      </Link>
                      <a href={`/blog/${encodeURIComponent(post.slug)}`} target="_blank" rel="noreferrer" title="Buka URL" className="rounded-lg p-1.5 text-slate-600 hover-bg-slate-100 hover-text-slate-900">
                        <Icon name="open_in_new" className="text-[18px]" />
                      </a>
                      <button type="button" title="Hapus" onClick={() => setPending(post)} className="cursor-pointer rounded-lg p-1.5 text-slate-600 hover-bg-red-50 hover-text-red-600">
                        <Icon name="delete" className="text-[18px]" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="d-flex flex-column gap-4 border-t border-slate-200 bg-slate-50/70 px-5 py-3.5 flex-sm-row align-items-sm-center justify-content-sm-between">
          <span className="text-xs text-slate-500">{from}–{to} dari {filtered.length} item</span>
          <div className="d-flex align-items-center gap-3 align-self-end align-self-sm-auto">
            <span className="text-xs fw-medium text-slate-500">{safePage} dari {pageCount}</span>
            <div className="d-flex align-items-center gap-1">
              <PageButton label="«" onClick={() => go(1)} disabled={safePage === 1} />
              <PageButton label="‹" onClick={() => go(safePage - 1)} disabled={safePage === 1} />
              {Array.from({ length: pageCount }, (_, index) => index + 1).slice(0, 6).map((number) => (
                <button
                  key={number}
                  type="button"
                  onClick={() => go(number)}
                  className={number === safePage
                    ? 'h-7 w-7 cursor-pointer rounded-lg bg-slate-900 font-mono text-xs fw-semibold text-white'
                    : 'h-7 w-7 cursor-pointer rounded-lg font-mono text-xs text-slate-600 hover-bg-slate-200/70'}
                >
                  {number}
                </button>
              ))}
              <PageButton label="›" onClick={() => go(safePage + 1)} disabled={safePage === pageCount} />
              <PageButton label="»" onClick={() => go(pageCount)} disabled={safePage === pageCount} />
            </div>
          </div>
        </div>
      </div>

      <Modal open={Boolean(pending)} onClose={() => setPending(null)}>
        <h3 className="text-lg fw-bold text-slate-900">Hapus tulisan ini?</h3>
        <p className="mt-2 text-sm text-slate-600">{pending?.title}</p>
        <div className="mt-5 d-flex justify-content-end gap-2">
          <button type="button" onClick={() => setPending(null)} className="cursor-pointer rounded-xl bg-slate-100 px-4 py-2 text-xs fw-medium">Batal</button>
          <button
            type="button"
            onClick={async () => {
              if (!pending) return;
              try {
                await deletePost(pending.slug);
                setError('');
                setPending(null);
                reload();
              } catch (err) {
                setError(err.message);
                setPending(null);
              }
            }}
            className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-xs fw-semibold text-white hover-bg-red-700"
          >
            Hapus
          </button>
        </div>
      </Modal>
    </div>
  );
}

function PageButton({ label, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="h-7 w-7 cursor-pointer rounded-lg text-xs fw-bold text-slate-600 hover-bg-slate-200/70 disabled-text-slate-300 disabled-hover-bg-transparent"
    >
      {label}
    </button>
  );
}
