import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteProject, getProject, listProjects, updateProject } from '../../../cms/api.js';
import { MONTHS, formatIdDate, pageDate, statusView } from '../../../cms/format.js';
import { listHalaman } from '../../../cms/localStore.js';
import AdminLoading from '../AdminLoading.jsx';
import RequestFailedPage from '../RequestFailedPage.jsx';
import { Icon } from '../ui.jsx';
import DateFilterModal from '../pages/DateFilterModal.jsx';
import DeleteModal from '../pages/DeleteModal.jsx';
import StatusFilterModal from '../pages/StatusFilterModal.jsx';
import ProjectCreateModal from './ProjectCreateModal.jsx';

const PAGE_SIZE = 10;

function dateLabel(year, months) {
  if (!months.length) return `Semua Bulan ${year}`;
  if (months.length === 1) {
    const name = MONTHS.find((month) => month.value === months[0])?.name || '';
    return `${name} ${year}`;
  }
  return `${months.length} Bulan (${year})`;
}

function statusLabel(selected) {
  if (selected.length === 0) return 'Tanpa Status';
  if (selected.length === 4) return 'Semua Status';
  if (selected.length === 2 && selected.includes('PUBLISHED') && selected.includes('DRAFT')) {
    return 'Semua Status';
  }
  if (selected.length === 1) {
    return { PUBLISHED: 'Published', DRAFT: 'Draft', SCHEDULED: 'Scheduled', TRASH: 'Trash' }[selected[0]];
  }
  return `${selected.length} Status Dipilih`;
}

function statusCounts(rows) {
  const counts = { ALL: rows.length, PUBLISHED: 0, DRAFT: 0, SCHEDULED: 0, TRASH: 0 };
  rows.forEach((row) => {
    if (row.deleted_at) counts.TRASH += 1;
    else if (row.status === 'PUBLISHED') counts.PUBLISHED += 1;
    else if (row.status === 'DRAFT') counts.DRAFT += 1;
  });
  return counts;
}

export default function ProjectsList() {
  const [allRows, setAllRows] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [months, setMonths] = useState([]);
  const [statuses, setStatuses] = useState(['PUBLISHED', 'DRAFT']);
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [dateOpen, setDateOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [failure, setFailure] = useState(null);
  const [ready, setReady] = useState(false);

  const reload = () => listProjects()
    .then((rows) => {
      setAllRows(rows);
      setFailure(null);
    })
    .catch(setFailure)
    .finally(() => setReady(true));

  useEffect(() => {
    reload();
  }, []);

  const counts = useMemo(() => statusCounts(allRows), [allRows]);
  const rows = useMemo(() => listHalaman({
    search,
    year,
    months,
    statuses,
    order,
    source: allRows,
  }), [allRows, search, year, months, statuses, order]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const start = (safePage - 1) * PAGE_SIZE;
  const visible = rows.slice(start, start + PAGE_SIZE);
  const from = rows.length === 0 ? 0 : start + 1;
  const to = start + visible.length;

  const go = (next) => setPage(Math.min(pageCount, Math.max(1, next)));

  if (!ready) return <AdminLoading />;

  if (failure) {
    return <RequestFailedPage error={failure} onRetry={reload} />;
  }

  return (
    <div className="d-flex flex-column gap-6 w-100 max-w-7xl mx-auto">
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-4">
        <div>
          <h1 className="text-2xl fw-bold text-slate-900 tracking-tight">Daftar Portofolio</h1>
          {loadError ? <p className="mt-1 text-xs text-red-600">{loadError}</p> : null}
        </div>
        <div className="d-flex align-items-center gap-3">
          <div className="d-none d-sm-flex align-items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs fw-medium text-slate-600">
            <span className="w-2 h-2 rounded-full bg-slate-700" />
            <span>Total {counts.ALL - counts.TRASH} Portofolio</span>
          </div>
          <button type="button" onClick={() => setCreateOpen(true)} className="cursor-pointer d-inline-flex align-items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover-bg-slate-800 text-white fw-medium text-sm shadow-sm shadow-slate-900/20">
            <Icon name="add" className="text-[18px]" />
            Tambah Portofolio Baru
          </button>
        </div>
      </div>

      <div className="position-relative z-10 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-3.5 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
        <div className="position-relative flex-fill">
          <Icon name="search" className="position-absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]" />
          <input
            value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1); }}
            className="w-100 bg-slate-50 hover-bg-slate-100/70 focus-bg-white text-slate-800 text-sm rounded-xl pl-10 pr-10 py-2 border border-transparent focus-border-slate-800 focus-outline-none transition-all"
            placeholder="Cari berdasarkan judul atau slug..."
            type="text"
          />
          <button type="button" onClick={() => { setSearch(''); setPage(1); }} className="cursor-pointer position-absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover-text-slate-600">
            <Icon name="close" className="text-[16px]" />
          </button>
        </div>
        <div className="d-flex align-items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDateOpen(true)}
            className="cursor-pointer d-inline-flex align-items-center gap-2 bg-blue-50/80 hover-bg-blue-100/80 text-blue-900 text-xs fw-medium px-3.5 py-2 rounded-xl border border-blue-200 ring-2 ring-blue-600/15"
          >
            <Icon name="calendar_today" className="text-blue-600 text-[16px]" />
            <span className="fw-semibold">{dateLabel(year, months)}</span>
            <Icon name="expand_more" className="text-blue-700 text-[16px]" />
          </button>
          <button
            type="button"
            onClick={() => setStatusOpen(true)}
            className="cursor-pointer d-inline-flex align-items-center gap-2 bg-slate-50 hover-bg-slate-100 text-slate-700 text-xs fw-medium px-3.5 py-2 rounded-xl border border-slate-200/80"
          >
            <span className="w-2 h-2 rounded-full bg-slate-500" />
            <span>{statusLabel(statuses)}</span>
            <Icon name="expand_more" className="text-slate-400 text-[16px]" />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden d-flex flex-column">
        <div className="w-100 overflow-x-auto">
          <table className="w-100 text-start border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 text-xs fw-semibold text-uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 w-14 text-center font-mono text-slate-500">No</th>
                <th className="py-3.5 px-4 text-slate-800">Judul Portofolio</th>
                <th className="py-3.5 px-4 text-slate-800">URL Path</th>
                <th className="py-3.5 px-4 text-slate-800">Status</th>
                <th className="py-3.5 px-4 text-slate-800">
                  <button type="button" onClick={() => { setOrder((value) => (value === 'desc' ? 'asc' : 'desc')); setPage(1); }} className="cursor-pointer d-flex align-items-center gap-1 hover-text-slate-900">
                    Tanggal
                    <Icon name={order === 'desc' ? 'arrow_downward' : 'arrow_upward'} className="text-[15px]" />
                  </button>
                </th>
                <th className="py-3.5 px-4 text-end text-slate-800">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm text-slate-800">
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <Icon name="work" className="text-4xl text-slate-300" />
                    <p className="mt-2 fw-semibold text-slate-700">Belum ada portofolio</p>
                    <p className="text-xs text-slate-500 mt-1">Ubah filter, atau tambah portofolio baru.</p>
                  </td>
                </tr>
              ) : visible.map((item, index) => {
                const view = statusView(item);
                const when = formatIdDate(pageDate(item));
                return (
                  <tr key={item.id} className="hover-bg-slate-50/80 transition-colors group">
                    <td className="py-3.5 px-4 text-center font-mono text-xs fw-semibold text-slate-500">{start + index + 1}</td>
                    <td className="py-3.5 px-4">
                      <div className="d-flex flex-column">
                        <Link to={`/admin/portofolio/${encodeURIComponent(item.slug)}`} className="fw-medium text-slate-900 group-hover-text-blue-700 transition-colors text-truncate max-w-xs">
                          {item.title}
                        </Link>
                        <span className="text-[11px] font-mono text-slate-500 mt-0.5">ID: {String(item.id).slice(0, 8)}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="d-inline-flex align-items-center px-2 py-0.5 rounded-md font-mono text-xs bg-slate-100 text-slate-700 border border-slate-200">/{item.slug}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        disabled={Boolean(item.deleted_at)}
                        title={item.deleted_at ? view.label : item.status === 'PUBLISHED' ? 'Klik untuk jadikan draf' : 'Klik untuk terbitkan'}
                        onClick={async () => {
                          if (item.deleted_at) return;
                          const next = item.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
                          try {
                            const full = await getProject(item.slug);
                            await updateProject(item.id, { ...full, status: next });
                            setLoadError('');
                            reload();
                          } catch (error) {
                            setLoadError(error.message);
                          }
                        }}
                        className={`d-inline-flex align-items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs fw-medium border ${view.badge} ${item.deleted_at ? '' : 'cursor-pointer hover-brightness-95'}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${view.dot}`} />
                        {view.label}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-xs fw-medium text-slate-600 text-nowrap">{when}</td>
                    <td className="py-3.5 px-4 text-end text-nowrap">
                      <div className="d-flex align-items-center justify-content-end gap-1">
                        <Link to={`/admin/portofolio/${encodeURIComponent(item.slug)}`} title="Edit" className="p-1.5 rounded-lg text-slate-600 hover-text-slate-900 hover-bg-slate-100">
                          <Icon name="edit" className="text-[18px]" />
                        </Link>
                        <a href="/portofolio" target="_blank" rel="noreferrer" title="Buka URL" className="p-1.5 rounded-lg text-slate-600 hover-text-slate-900 hover-bg-slate-100">
                          <Icon name="open_in_new" className="text-[18px]" />
                        </a>
                        <button type="button" title="Hapus" onClick={() => setPendingDelete(item)} className="cursor-pointer p-1.5 rounded-lg text-slate-600 hover-text-red-600 hover-bg-red-50">
                          <Icon name="delete" className="text-[18px]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-sm-between gap-4 px-5 py-3.5 bg-slate-50/70 border-t border-slate-200">
          <span className="text-xs text-slate-500">{from}–{to} dari {rows.length} item</span>
          <div className="d-flex align-items-center gap-3 align-self-end align-self-sm-auto">
            <span className="text-xs text-slate-500 fw-medium">{safePage} dari {pageCount}</span>
            <div className="d-flex align-items-center gap-1">
              <PageButton label="«" onClick={() => go(1)} disabled={safePage === 1} />
              <PageButton label="‹" onClick={() => go(safePage - 1)} disabled={safePage === 1} />
              {Array.from({ length: pageCount }, (_, index) => index + 1).slice(0, 6).map((number) => (
                <button
                  key={number}
                  type="button"
                  onClick={() => go(number)}
                  className={number === safePage
                    ? 'cursor-pointer w-7 h-7 rounded-lg bg-slate-900 text-white font-mono text-xs fw-semibold'
                    : 'cursor-pointer w-7 h-7 rounded-lg text-slate-600 hover-bg-slate-200/70 font-mono text-xs'}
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

      <ProjectCreateModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => {
          setLoadError('');
          reload();
        }}
      />
      <DateFilterModal
        open={dateOpen}
        year={year}
        months={months}
        onClose={() => setDateOpen(false)}
        onApply={(nextYear, nextMonths) => {
          setYear(nextYear);
          setMonths(nextMonths);
          setPage(1);
          setDateOpen(false);
        }}
      />
      <StatusFilterModal
        open={statusOpen}
        selected={statuses}
        counts={counts}
        onClose={() => setStatusOpen(false)}
        onApply={(next) => {
          setStatuses(next);
          setPage(1);
          setStatusOpen(false);
        }}
      />
      <DeleteModal
        open={Boolean(pendingDelete)}
        page={pendingDelete}
        title="Hapus Portofolio Ini?"
        note="Portofolio ini akan dihapus dari database."
        onClose={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return;
          try {
            await deleteProject(pendingDelete.id);
            setLoadError('');
            setPendingDelete(null);
            reload();
          } catch (error) {
            setLoadError(error.message);
            setPendingDelete(null);
          }
        }}
      />
    </div>
  );
}

function PageButton({ label, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="cursor-pointer w-7 h-7 rounded-lg text-slate-600 hover-bg-slate-200/70 disabled-text-slate-300 disabled-hover-bg-transparent text-xs fw-bold"
    >
      {label}
    </button>
  );
}
