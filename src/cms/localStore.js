import { deleteFile, dropMediaUrl, putFile } from './idb.js';
import { pageDate, todayDate } from './format.js';

const STORAGE_KEY = 'portofolio_cms_v1';

export const JENIS = ['news', 'opini', 'kepakaran', 'pengumuman', 'agenda', 'vidio'];
export const DEFAULT_JENIS = 'news';

function emptyState() {
  return {
    gambar: [],
    pdf: [],
    halaman: [],
    users: [],
    chrome: [],
    blobSizes: {},
  };
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw);
    return { ...emptyState(), ...parsed };
  } catch {
    return emptyState();
  }
}

const store = globalThis.__portofolioCmsStore || (globalThis.__portofolioCmsStore = {
  state: load(),
  listeners: new Set(),
});

function commit(next) {
  store.state = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store.state));
  store.listeners.forEach((listener) => listener());
}

export function subscribe(listener) {
  store.listeners.add(listener);
  return () => store.listeners.delete(listener);
}

export function getSnapshot() {
  return store.state;
}

function nowIso() {
  return new Date().toISOString();
}

function uuid() {
  return crypto.randomUUID();
}

export function emptyPuck(title = 'Judul Halaman') {
  return {
    root: { props: { title } },
    content: [],
  };
}

export function normalizePuckData(value, title) {
  if (value?.root && Array.isArray(value.content)) return value;
  if (value?.appState?.data?.root && Array.isArray(value.appState.data.content)) {
    return value.appState.data;
  }
  return emptyPuck(title);
}

export function hasPuckData(value) {
  const data = value?.root && Array.isArray(value.content)
    ? value
    : value?.appState?.data;
  return Boolean(data?.root && Array.isArray(data.content) && data.content.length > 0);
}

export function countHalaman() {
  return store.state.halaman.filter((row) => !row.deleted_at).length;
}

export function mediaBytes() {
  const images = Object.values(store.state.blobSizes).reduce((sum, size) => sum + (Number(size) || 0), 0);
  const pdfs = store.state.pdf.reduce((sum, row) => sum + (Number(row.size_bytes) || 0), 0);
  return images + pdfs;
}

export function listHalaman(params = {}) {
  const {
    search = '',
    year = null,
    months = null,
    statuses = null,
    order = 'desc',
    source = null,
  } = params;

  let rows = (source || store.state.halaman).map((row) => ({ ...row }));

  if (Array.isArray(statuses)) {
    rows = rows.filter((row) => {
      if (row.deleted_at) return statuses.includes('TRASH');
      if (row.status === 'PUBLISHED') return statuses.includes('PUBLISHED');
      if (row.status === 'DRAFT') return statuses.includes('DRAFT');
      return false;
    });
  } else {
    rows = rows.filter((row) => !row.deleted_at);
  }

  if (year) {
    rows = rows.filter((row) => {
      const date = pageDate(row);
      if (!date || date.getFullYear() !== Number(year)) return false;
      if (Array.isArray(months) && months.length > 0) {
        return months.includes(date.getMonth() + 1);
      }
      return true;
    });
  }

  const query = String(search).trim().toLowerCase();
  if (query) {
    rows = rows.filter((row) =>
      String(row.title || '').toLowerCase().includes(query)
      || String(row.slug || '').toLowerCase().includes(query),
    );
  }

  rows.sort((a, b) => {
    const left = pageDate(a)?.getTime() || 0;
    const right = pageDate(b)?.getTime() || 0;
    return order === 'asc' ? left - right : right - left;
  });

  return rows;
}

export function getHalaman(idOrSlug) {
  if (!idOrSlug) return null;
  const key = String(idOrSlug);
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key);
  const row = store.state.halaman.find((item) => (
    isUuid ? item.id === key : item.slug === key && item.jenis === DEFAULT_JENIS
  ));
  return row ? { ...row } : null;
}

export function saveHalaman(payload, id) {
  const jenis = payload.jenis || DEFAULT_JENIS;
  const slug = String(payload.slug || '').trim();
  if (!slug) throw new Error('Slug wajib diisi.');
  if (!JENIS.includes(jenis)) throw new Error('Jenis halaman tidak dikenal.');

  const clash = store.state.halaman.find((item) => (
    item.jenis === jenis && item.slug === slug && item.id !== id
  ));
  if (clash) throw new Error('Slug sudah dipakai untuk jenis ini.');

  if (id) {
    const index = store.state.halaman.findIndex((item) => item.id === id);
    if (index < 0) throw new Error('Halaman tidak ditemukan.');
    const previous = store.state.halaman[index];
    const next = {
      ...previous,
      ...payload,
      id: previous.id,
      jenis,
      slug,
      title: payload.title ?? previous.title,
      status: payload.status || previous.status,
      highlight: payload.highlight ?? previous.highlight,
      views: payload.views ?? previous.views,
      updated_at: nowIso(),
    };
    const halaman = store.state.halaman.slice();
    halaman[index] = next;
    commit({ ...store.state, halaman });
    return { ...next };
  }

  const title = payload.title || slug;
  const row = {
    id: uuid(),
    jenis,
    slug,
    title,
    excerpt: payload.excerpt ?? null,
    author: payload.author ?? null,
    status: payload.status || 'DRAFT',
    highlight: Boolean(payload.highlight),
    cover_gambar_id: payload.cover_gambar_id ?? null,
    publish_date: payload.publish_date || todayDate(),
    views: Number(payload.views) || 0,
    puck_data: payload.puck_data || emptyPuck(title),
    created_at: nowIso(),
    updated_at: nowIso(),
    deleted_at: null,
  };
  commit({ ...store.state, halaman: [row, ...store.state.halaman] });
  return { ...row };
}

export function deleteHalaman(id) {
  const row = store.state.halaman.find((item) => item.id === id);
  if (!row) return null;
  if (row.deleted_at) {
    commit({ ...store.state, halaman: store.state.halaman.filter((item) => item.id !== id) });
    return null;
  }
  const halaman = store.state.halaman.map((item) => (
    item.id === id ? { ...item, deleted_at: nowIso(), updated_at: nowIso() } : item
  ));
  commit({ ...store.state, halaman });
  return halaman.find((item) => item.id === id);
}

export function selectChrome(state) {
  const chrome = Array.isArray(state?.chrome) ? state.chrome : [];
  const navigation = chrome.find((row) => row.chrome_key === 'navigation');
  const footer = chrome.find((row) => row.chrome_key === 'footer');
  const headerPuck = chrome.find((row) => row.chrome_key === 'header_puck');
  return {
    navigation: Array.isArray(navigation?.payload) ? navigation.payload : [],
    footer: Array.isArray(footer?.payload) ? footer.payload : [],
    header_puck: headerPuck?.payload && typeof headerPuck.payload === 'object' ? headerPuck.payload : null,
  };
}

export function getChrome() {
  return selectChrome(store.state);
}

export function saveChrome(partial) {
  const chrome = store.state.chrome.slice();
  const touch = (key, payload) => {
    const row = { chrome_key: key, payload, updated_at: nowIso() };
    const index = chrome.findIndex((item) => item.chrome_key === key);
    if (index >= 0) chrome[index] = row;
    else chrome.push(row);
  };
  if (Object.prototype.hasOwnProperty.call(partial, 'navigation')) {
    touch('navigation', partial.navigation);
  }
  if (Object.prototype.hasOwnProperty.call(partial, 'footer')) {
    touch('footer', partial.footer);
  }
  if (Object.prototype.hasOwnProperty.call(partial, 'header_puck')) {
    touch('header_puck', partial.header_puck);
  }
  commit({ ...store.state, chrome });
  return getChrome();
}

function matchName(rows, search) {
  const query = String(search || '').trim().toLowerCase();
  const next = query
    ? rows.filter((row) => String(row.original_name || '').toLowerCase().includes(query))
    : rows.slice();
  next.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  return next;
}

export function listGambar(params = {}) {
  return matchName(store.state.gambar, params.search);
}

export function listPdf(params = {}) {
  return matchName(store.state.pdf, params.search);
}

export function blobSize(id) {
  return Number(store.state.blobSizes[id]) || 0;
}

export async function createGambar(file) {
  const id = uuid();
  await putFile(id, file);
  const row = {
    id,
    path: `local:${id}`,
    original_name: file.name || 'gambar',
    mime: file.type || 'image/jpeg',
    created_at: nowIso(),
    updated_at: nowIso(),
  };
  commit({
    ...store.state,
    gambar: [row, ...store.state.gambar],
    blobSizes: { ...store.state.blobSizes, [id]: file.size || 0 },
  });
  return { ...row };
}

export function patchGambar(id, payload) {
  const gambar = store.state.gambar.map((row) => (
    row.id === id
      ? { ...row, original_name: payload.original_name ?? row.original_name, updated_at: nowIso() }
      : row
  ));
  commit({ ...store.state, gambar });
  return gambar.find((row) => row.id === id) || null;
}

export async function deleteGambar(id) {
  await deleteFile(id);
  dropMediaUrl(id);
  const blobSizes = { ...store.state.blobSizes };
  delete blobSizes[id];
  const halaman = store.state.halaman.map((row) => (
    row.cover_gambar_id === id ? { ...row, cover_gambar_id: null } : row
  ));
  commit({
    ...store.state,
    gambar: store.state.gambar.filter((row) => row.id !== id),
    blobSizes,
    halaman,
  });
}

export async function createPdf(file) {
  const id = uuid();
  await putFile(id, file);
  const row = {
    id,
    path: `local:${id}`,
    original_name: file.name || 'dokumen.pdf',
    mime: file.type || 'application/pdf',
    size_bytes: file.size || 0,
    created_at: nowIso(),
  };
  commit({ ...store.state, pdf: [row, ...store.state.pdf] });
  return { ...row };
}

export function patchPdf(id, payload) {
  const pdf = store.state.pdf.map((row) => (
    row.id === id
      ? { ...row, original_name: payload.original_name ?? row.original_name }
      : row
  ));
  commit({ ...store.state, pdf });
  return pdf.find((row) => row.id === id) || null;
}

export async function deletePdf(id) {
  await deleteFile(id);
  dropMediaUrl(id);
  commit({ ...store.state, pdf: store.state.pdf.filter((row) => row.id !== id) });
}

const SESSION_KEY = 'portofolio_cms_session';

function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    name: user.name || user.username,
    role: user.role,
  };
}

async function digestPassword(salt, password) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function registerUser({ username, password, name }) {
  const clean = username.trim();
  const taken = store.state.users.some((user) => user.username.toLowerCase() === clean.toLowerCase());
  if (taken) throw new Error('Username sudah dipakai.');
  const salt = crypto.randomUUID();
  const user = {
    id: uuid(),
    username: clean,
    name: name.trim(),
    role: store.state.users.length === 0 ? 'superadmin' : 'editor',
    salt,
    password_hash: await digestPassword(salt, password),
    created_at: nowIso(),
    updated_at: nowIso(),
  };
  commit({ ...store.state, users: [...store.state.users, user] });
  return publicUser(user);
}

export async function loginUser(username, password) {
  const user = store.state.users.find((row) => row.username.toLowerCase() === username.trim().toLowerCase());
  if (!user) return null;
  const hash = await digestPassword(user.salt, password);
  if (hash !== user.password_hash) return null;
  return publicUser(user);
}

export function saveSession(user, remember) {
  const raw = JSON.stringify(user);
  sessionStorage.setItem(SESSION_KEY, raw);
  if (remember) localStorage.setItem(SESSION_KEY, raw);
  else localStorage.removeItem(SESSION_KEY);
}
