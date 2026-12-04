const DB_NAME = 'portofolio-cms';
const STORE = 'files';

let dbPromise;

function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  return dbPromise;
}

function requestDone(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function putFile(id, blob) {
  const db = await openDb();
  const tx = db.transaction(STORE, 'readwrite');
  await requestDone(tx.objectStore(STORE).put(blob, id));
}

export async function getFile(id) {
  const db = await openDb();
  const tx = db.transaction(STORE, 'readonly');
  return requestDone(tx.objectStore(STORE).get(id));
}

export async function deleteFile(id) {
  const db = await openDb();
  const tx = db.transaction(STORE, 'readwrite');
  await requestDone(tx.objectStore(STORE).delete(id));
}

const urlCache = new Map();

export async function resolveMediaUrl(path) {
  if (!path) return '';
  if (!String(path).startsWith('local:')) return path;
  const id = String(path).slice('local:'.length);
  if (urlCache.has(id)) return urlCache.get(id);
  const blob = await getFile(id);
  if (!blob) return '';
  const url = URL.createObjectURL(blob);
  urlCache.set(id, url);
  return url;
}

export function dropMediaUrl(id) {
  const url = urlCache.get(id);
  if (url) URL.revokeObjectURL(url);
  urlCache.delete(id);
}
