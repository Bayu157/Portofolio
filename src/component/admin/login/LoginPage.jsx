import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login as signIn, me } from '../../../cms/api.js';
import { Icon, Modal } from '../ui.jsx';

const fieldClass = 'w-100 rounded-full border border-slate-400 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition-colors placeholder-text-slate-600 focus-border-slate-800';
const GUARD_KEY = 'portofolio_cms_login_guard';
const GUARD_RESET = 'portofolio_cms_login_guard_reset';
const MAX_ATTEMPTS = 5;
const LOCK_MS = 45 * 60 * 1000;

try {
  if (!localStorage.getItem(GUARD_RESET)) {
    localStorage.removeItem(GUARD_KEY);
    localStorage.setItem(GUARD_RESET, '1');
  }
} catch {
  // penyimpanan lokal tidak tersedia
}

function readGuard() {
  try {
    const raw = localStorage.getItem(GUARD_KEY);
    if (!raw) return { fails: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw);
    return {
      fails: Number(parsed.fails) || 0,
      lockedUntil: Number(parsed.lockedUntil) || 0,
    };
  } catch {
    return { fails: 0, lockedUntil: 0 };
  }
}

function writeGuard(guard) {
  localStorage.setItem(GUARD_KEY, JSON.stringify(guard));
}

function activeGuard() {
  const guard = readGuard();
  if (guard.lockedUntil && guard.lockedUntil <= Date.now()) {
    const fresh = { fails: 0, lockedUntil: 0 };
    writeGuard(fresh);
    return fresh;
  }
  return guard;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [login, setLogin] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [lockedOpen, setLockedOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let stop = false;
    me().then((account) => {
      if (!stop && account?.username) navigate('/admin/halaman', { replace: true });
    }).catch(() => {});
    return () => {
      stop = true;
    };
  }, [navigate]);

  const onLogin = async (event) => {
    event.preventDefault();
    setLoginError('');
    if (!login.username.trim() || !login.password) {
      setLoginError('Isi username dan kata sandi.');
      return;
    }
    const guard = activeGuard();
    if (guard.lockedUntil > Date.now()) {
      setLockedOpen(true);
      return;
    }
    setBusy(true);
    try {
      await signIn(login.username.trim(), login.password);
    } catch (error) {
      setBusy(false);
      if (error.status !== 401) {
        setLoginError(error.status ? 'Isi username dan kata sandi.' : error.message);
        return;
      }
      const fails = guard.fails + 1;
      if (fails >= MAX_ATTEMPTS) {
        writeGuard({ fails, lockedUntil: Date.now() + LOCK_MS });
        setLockedOpen(true);
        return;
      }
      writeGuard({ fails, lockedUntil: 0 });
      const left = MAX_ATTEMPTS - fails;
      setLoginError(`Username atau kata sandi salah. Sisa ${left} percobaan.`);
      return;
    }
    setBusy(false);
    writeGuard({ fails: 0, lockedUntil: 0 });
    localStorage.removeItem('portofolio_cms_session');
    sessionStorage.removeItem('portofolio_cms_session');
    navigate('/admin/halaman');
  };

  return (
    <div className="login-mesh position-relative min-vh-100 overflow-hidden">
      <div className="pe-none position-absolute inset-0" aria-hidden="true">
        <div className="login-grid position-absolute inset-0" />
        <div className="position-absolute -left-28 top-10 h-80 w-80 rounded-full border border-white/30" />
        <div className="position-absolute left-16 top-28 h-44 w-44 rounded-full border border-white/25" />
        <div className="position-absolute bottom-16 left-[8%] h-64 w-64 rounded-full border-[14px] border-white/15" />
        <div className="position-absolute bottom-28 left-[34%] h-20 w-20 rotate-12 rounded-2xl border border-white/40" />
        <div className="position-absolute left-[22%] top-[16%] h-14 w-14 rounded-xl bg-white/15" />
        <div className="position-absolute left-[8%] top-[62%] h-3 w-3 rounded-full bg-white" />
        <div className="position-absolute left-[12%] top-[66%] h-2 w-2 rounded-full bg-white/70" />
        <div className="position-absolute left-[6%] top-[68%] h-2 w-2 rounded-full bg-fuchsia-200" />
        <div className="position-absolute right-[46%] top-[22%] h-24 w-24 rounded-full bg-white/10" />
      </div>
      <section className="position-relative z-10 ms-auto d-flex min-vh-100 w-100 flex-column align-items-center justify-content-center bg-white px-8 py-10 shadow-[-24px_0_60px_-28px_rgba(30,10,60,0.45)] sm-px-12 md-w-2/5">
          <div className="position-absolute left-6 top-6 d-flex align-items-center gap-3 sm-left-8 sm-top-8">
            <div className="d-flex h-10 w-10 flex-shrink-0 align-items-center justify-content-center rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-cyan-500 p-[1px]">
              <div className="d-flex h-100 w-100 align-items-center justify-content-center rounded-[11px] bg-blue-600">
                <Icon name="hub" className="text-xl text-white" />
              </div>
            </div>
            <div>
              <p className="text-sm fw-bold leading-none tracking-tight text-slate-900">Nexus CMS</p>
              <p className="mt-1 text-xs text-slate-500">Studio Workspace</p>
            </div>
          </div>

          <div className="d-flex w-100 max-w-sm flex-column">
          <div className="mx-auto mb-8 d-flex h-16 w-16 align-items-center justify-content-center rounded-full border border-slate-400 text-slate-600">
            <Icon name="person" className="text-[32px]" />
          </div>

          <form onSubmit={onLogin} className="d-flex w-100 flex-column gap-3.5">
            <label className="position-relative d-block">
              <span className="visually-hidden">Username</span>
              <Icon name="person" className="position-absolute left-4 top-1/2 -translate-y-1/2 text-[18px] text-slate-600" />
              <input
                value={login.username}
                onChange={(event) => setLogin((value) => ({ ...value, username: event.target.value }))}
                className={fieldClass}
                placeholder="Username"
                autoComplete="username"
              />
            </label>
            <label className="position-relative d-block">
              <span className="visually-hidden">Kata sandi</span>
              <Icon name="lock" className="position-absolute left-4 top-1/2 -translate-y-1/2 text-[18px] text-slate-600" />
              <input
                value={login.password}
                onChange={(event) => setLogin((value) => ({ ...value, password: event.target.value }))}
                className={fieldClass}
                placeholder="Kata sandi"
                type="password"
                autoComplete="current-password"
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="cursor-pointer mt-2 rounded-full bg-[#2c2548] py-3 text-sm fw-semibold tracking-wide text-white transition-colors hover-bg-[#231d3b] disabled-opacity-60"
            >
              {busy ? 'Memeriksa...' : 'Masuk'}
            </button>
            {loginError ? (
              <p role="alert" className="d-flex align-items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs fw-medium leading-relaxed text-red-700">
                <Icon name="error" className="mt-0.5 flex-shrink-0 text-[16px]" />
                <span>{loginError}</span>
              </p>
            ) : null}
          </form>
          </div>
        </section>
        <Modal open={lockedOpen} onClose={() => setLockedOpen(false)}>
          <div className="d-flex align-items-start justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3.5">
              <div className="d-flex h-12 w-12 flex-shrink-0 align-items-center justify-content-center rounded-2xl border border-amber-100 bg-amber-50 text-amber-600">
                <Icon name="lock_clock" className="text-[26px]" />
              </div>
              <h2 className="text-lg fw-bold tracking-tight text-slate-900">Percobaan login mencapai batas</h2>
            </div>
            <button type="button" onClick={() => setLockedOpen(false)} className="cursor-pointer d-flex h-8 w-8 flex-shrink-0 align-items-center justify-content-center rounded-full text-slate-400 hover-bg-slate-100 hover-text-slate-700">
              <Icon name="close" className="text-[20px]" />
            </button>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            Username atau kata sandi salah sebanyak {MAX_ATTEMPTS} kali. Tunggu 45 menit sebelum mencoba masuk lagi.
          </p>
          <button
            type="button"
            onClick={() => setLockedOpen(false)}
            className="cursor-pointer mt-6 w-100 rounded-full bg-[#2c2548] py-3 text-sm fw-semibold text-white hover-bg-[#231d3b]"
          >
            Mengerti
          </button>
        </Modal>
    </div>
  );
}
