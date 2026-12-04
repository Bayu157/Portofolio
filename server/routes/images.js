import { deleteImageById, findImageById, insertImage, listImages, updateImage } from '../db.js';
import { jsonBody, readBuffer, send } from '../http.js';
import { mediaType, readUpload, saveUpload } from '../media.js';
import { check, emptyQuerySchema, idSchema, imageSchema } from '../validate.js';

async function list(_request, response) {
  send(response, 200, await listImages());
}

async function create(request, response) {
  const body = check(imageSchema, await jsonBody(request));
  if (body.error) {
    send(response, 400, body.error);
    return;
  }
  send(response, 201, await insertImage(body.data));
}

async function get(_request, response, params) {
  const id = check(idSchema, params[0]);
  if (id.error) {
    send(response, 400, id.error);
    return;
  }
  const row = await findImageById(id.data);
  send(response, row ? 200 : 404, row || { error: 'tidak ditemukan' });
}

async function update(request, response, params) {
  const id = check(idSchema, params[0]);
  if (id.error) {
    send(response, 400, id.error);
    return;
  }
  const body = check(imageSchema, await jsonBody(request));
  if (body.error) {
    send(response, 400, body.error);
    return;
  }
  if (!(await findImageById(id.data))) {
    send(response, 404, { error: 'tidak ditemukan' });
    return;
  }
  send(response, 200, await updateImage(id.data, body.data));
}

async function remove(_request, response, params) {
  const id = check(idSchema, params[0]);
  if (id.error) {
    send(response, 400, id.error);
    return;
  }
  const gone = await deleteImageById(id.data);
  send(response, gone ? 200 : 404, gone ? { ok: true } : { error: 'tidak ditemukan' });
}

async function upload(request, response) {
  const type = String(request.headers['content-type'] || '');
  if (!type.startsWith('image/')) {
    send(response, 415, { error: 'berkas harus berupa gambar' });
    return;
  }
  const buffer = await readBuffer(request);
  if (!buffer.length) {
    send(response, 400, { error: 'berkas kosong' });
    return;
  }
  const ext = type.includes('png') ? 'png' : type.includes('gif') ? 'gif' : type.includes('jpeg') || type.includes('jpg') ? 'jpg' : 'webp';
  const path = await saveUpload(buffer, ext);
  const rawName = String(request.headers['x-file-name'] || 'gambar.webp').replace(/[^\w.\- ]+/g, '').slice(0, 200) || 'gambar.webp';
  send(response, 201, await insertImage({ name: rawName, path }));
}

async function media(_request, response, params) {
  const file = await readUpload(params[0]);
  if (!file) {
    send(response, 404, { error: 'tidak ditemukan' });
    return;
  }
  response.writeHead(200, {
    'content-type': mediaType(file.name),
    'cache-control': 'public, max-age=31536000, immutable',
  });
  response.end(file.data);
}

export const imageRoutes = [
  { method: 'GET', path: '/api/images', query: emptyQuerySchema, run: list },
  { method: 'POST', path: '/api/images', auth: true, run: create },
  { method: 'POST', path: '/api/images/file', auth: true, run: upload },
  { method: 'GET', pattern: /^\/api\/media\/([^/]+)$/, run: media },
  { method: 'GET', pattern: /^\/api\/images\/([^/]+)$/, query: emptyQuerySchema, run: get },
  { method: 'PUT', pattern: /^\/api\/images\/([^/]+)$/, auth: true, run: update },
  { method: 'DELETE', pattern: /^\/api\/images\/([^/]+)$/, auth: true, run: remove },
];
