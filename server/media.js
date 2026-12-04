import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const folder = join(dirname(fileURLToPath(import.meta.url)), '..', 'uploads');
const allowed = new Set(['webp', 'png', 'jpg', 'jpeg', 'gif']);

function fileName(raw) {
  const name = String(raw || '').replace(/\\/g, '/').split('/').pop() || '';
  if (!/^[a-f0-9-]{36}\.(webp|png|jpe?g|gif)$/i.test(name)) return '';
  return name;
}

export async function saveUpload(buffer, ext = 'webp') {
  const kind = allowed.has(String(ext).toLowerCase()) ? String(ext).toLowerCase() : 'webp';
  await mkdir(folder, { recursive: true });
  const name = `${randomUUID()}.${kind}`;
  await writeFile(join(folder, name), buffer);
  return `/api/media/${name}`;
}

export async function readUpload(raw) {
  const name = fileName(raw);
  if (!name) return null;
  try {
    return { name, data: await readFile(join(folder, name)) };
  } catch {
    return null;
  }
}

export function mediaType(name) {
  if (/\.png$/i.test(name)) return 'image/png';
  if (/\.gif$/i.test(name)) return 'image/gif';
  if (/\.jpe?g$/i.test(name)) return 'image/jpeg';
  return 'image/webp';
}
