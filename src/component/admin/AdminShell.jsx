import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { listImages, listPages, listPdfs, listPosts, listProjects, logout, me } from '../../cms/api.js';
import { Icon, Modal } from './ui.jsx';

function itemClass(isActive, open) {
  const layout = open ? 'gap-3 px-3.5' : 'justify-content-center px-2';
  const color = isActive
    ? 'bg-blue-50/80 text-blue-700'
    : 'text-slate-600 hover-text-slate-900 hover-bg-slate-100/80';
  return `group d-flex align-items-center ${layout} py-2.5 rounded-xl fw-medium text-sm transition-all duration-150 ${color}`;
}

function MenuIcon({ name, active }) {
  return (
    <Icon
      name={name}
      className={`text-[20px] ${active ? 'text-blue-600' : 'text-slate-400 group-hover-text-blue-600'} transition-colors`}
    />
  );
}

function NavItem({ to, icon, label, badge, open }) {
  return (
    <NavLink to={to} title={open ? undefined : label} className={({ isActive }) => itemClass(isActive, open)}>
      {({ isActive }) => (
        <>
          <MenuIcon name={icon} active={isActive} />
          {open ? (
            <>
              <span className={isActive ? 'fw-semibold tracking-tight text-nowrap' : 'fw-medium tracking-tight text-nowrap'}>{label}</span>
              {badge != null ? (
                <span className={`ms-auto text-xs font-mono px-2 py-0.5 rounded-md border text-nowrap ${isActive ? 'bg-blue-100/70 text-blue-800 border-blue-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>{badge}</span>
              ) : null}
            </>
          ) : (
            <span className="visually-hidden">{label}</span>
          )}
        </>
      )}
    </NavLink>
  );
}

export default function AdminShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const [pages, setPages] = useState(0);
  const [projects, setProjects] = useState(0);
  const [posts, setPosts] = useState(0);
  const [media, setMedia] = useState(0);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(true);
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    let stop = false;
    me()
      .then((account) => {
        if (!stop) setUser(account);
      })
      .catch(() => {
        if (!stop) setUser(null);
      })
      .finally(() => {
        if (!stop) setReady(true);
      });
    return () => {
      stop = true;
    };
  }, []);

  useEffect(() => {
    if (ready && !user) navigate('/login', { replace: true });
  }, [ready, user, navigate]);

  useEffect(() => {
    if (!user) return undefined;
    listPages().then((rows) => setPages(rows.length)).catch(() => setPages(0));
    listProjects().then((rows) => setProjects(rows.length)).catch(() => setProjects(0));
    listPosts().then((rows) => setPosts(rows.length)).catch(() => setPosts(0));
    Promise.all([
      listImages().catch(() => []),
      listPdfs().catch(() => []),
    ]).then(([images, pdfs]) => setMedia(images.length + pdfs.length));
    return undefined;
  }, [location.pathname, user]);

  const signOut = async () => {
    try {
      await logout();
    } catch {
      setUser(null);
    }
    setUser(null);
    navigate('/login');
  };

  if (!ready || !user) return null;

  const initial = String(user.username || 'A').trim().charAt(0).toUpperCase();

  return (
    <div className="cms-admin min-vh-100 bg-[#f8fafc] text-slate-900 antialiased selection-bg-blue-600/20 selection-text-blue-700">
      <aside className={`position-fixed left-0 top-0 h-100 bg-white border-r border-slate-200/90 z-30 d-flex flex-column py-5 overflow-hidden transition-[width] duration-200 ease-out ${open ? 'w-64' : 'w-[4.5rem]'}`}>
        <div className={`mb-6 d-flex align-items-center ${open ? 'px-5 gap-3' : 'px-2 justify-content-center'}`}>
          {open ? (
            <>
              <div className="position-relative flex-shrink-0 d-flex align-items-center justify-content-center w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-cyan-500 p-[1px] shadow-sm shadow-blue-500/15">
                <div className="w-100 h-100 bg-blue-600 rounded-[11px] d-flex align-items-center justify-content-center">
                  <Icon name="hub" className="text-white text-xl" />
                </div>
              </div>
              <div className="min-w-0 d-flex flex-column">
                <div className="d-flex align-items-center gap-1.5">
                  <span className="font-display fw-bold text-slate-900 text-base tracking-tight leading-none text-nowrap">Nexus CMS</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono fw-semibold bg-blue-50 text-blue-700 border border-blue-200">PRO</span>
                </div>
                <span className="text-xs text-slate-500 fw-medium tracking-tight mt-1 text-nowrap">Studio Workspace</span>
              </div>
            </>
          ) : null}
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'Tutup sidebar' : 'Buka sidebar'}
            aria-expanded={open}
            title={open ? 'Tutup sidebar' : 'Buka sidebar'}
            className={`cursor-pointer flex-shrink-0 p-2 rounded-xl text-slate-500 hover-text-slate-900 hover-bg-slate-100 ${open ? 'ms-auto' : ''}`}
          >
            <Icon name={open ? 'left_panel_close' : 'left_panel_open'} className="text-[22px]" />
          </button>
        </div>

        {open ? (
          <div className="px-4 mb-2.5">
            <span className="px-3 text-[11px] fw-semibold text-uppercase tracking-wider text-slate-400 font-mono text-nowrap">Manajemen Konten</span>
          </div>
        ) : null}

        <nav className="d-flex flex-column gap-1 px-3">
          <NavItem to="/admin/navigasi" icon="alt_route" label="Navigasi" open={open} />
          <NavItem to="/admin/halaman" icon="description" label="Halaman" badge={pages} open={open} />
          <NavItem to="/admin/portofolio" icon="work" label="Portofolio" badge={projects} open={open} />
          <NavItem to="/admin/tulisan" icon="article" label="Tulisan" badge={posts} open={open} />
          <NavItem to="/admin/media" icon="perm_media" label="Media" badge={media} open={open} />
        </nav>
      </aside>

      <div className={`min-vh-100 transition-[padding] duration-200 ${open ? 'pl-64' : 'pl-[4.5rem]'}`}>
        <header className="position-sticky top-0 z-20 h-16 w-100 bg-white/95 backdrop-blur-md border-b border-slate-200/90 d-flex align-items-center justify-content-end px-8">
          <div className="d-flex align-items-center gap-3">
            <div className="h-4 w-px bg-slate-200" />
            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              className="cursor-pointer d-flex align-items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 hover-bg-slate-100"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-500 p-[1px] shadow-sm">
                <div className="w-100 h-100 rounded-full bg-blue-600 text-white text-xs fw-semibold d-flex align-items-center justify-content-center">{initial}</div>
              </div>
              <div className="d-none d-xl-flex flex-column text-start">
                <span className="text-xs fw-semibold text-slate-800 leading-none">{user.username}</span>
                <span className="text-[10px] text-slate-500 leading-none mt-1">Admin</span>
              </div>
            </button>
          </div>
        </header>
        <main className="w-100 px-8 py-8 position-relative min-h-[calc(100vh-4rem)]">
          <Outlet />
        </main>
        <Modal open={confirmLogout} onClose={() => setConfirmLogout(false)}>
          <div className="d-flex align-items-start justify-content-between gap-3">
            <h3 className="font-display text-lg fw-bold tracking-tight text-slate-900">Keluar</h3>
            <button type="button" onClick={() => setConfirmLogout(false)} aria-label="Tutup" className="cursor-pointer d-flex h-8 w-8 align-items-center justify-content-center rounded-full text-slate-400 hover-bg-slate-100 hover-text-slate-700">
              <Icon name="close" className="text-[20px]" />
            </button>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">Apakah yakin mau keluar?</p>
          <div className="mt-5 d-flex align-items-center justify-content-end gap-2 border-t border-slate-100 pt-4">
            <button type="button" onClick={() => setConfirmLogout(false)} className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs fw-semibold text-slate-700 hover-bg-slate-50">Batal</button>
            <button type="button" onClick={signOut} className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-xs fw-semibold text-white hover-bg-slate-800">Ya, keluar</button>
          </div>
        </Modal>
      </div>
    </div>
  );
}
