import { deletePdfById, findPdfById, insertPdf, listPdfs, updatePdf } from '../db.js';
import { jsonBody, send } from '../http.js';
import { check, emptyQuerySchema, idSchema, imageSchema } from '../validate.js';

async function list(_request, response) {
  send(response, 200, await listPdfs());
}

async function create(request, response) {
  const body = check(imageSchema, await jsonBody(request));
  if (body.error) {
    send(response, 400, body.error);
    return;
  }
  send(response, 201, await insertPdf(body.data));
}

async function get(_request, response, params) {
  const id = check(idSchema, params[0]);
  if (id.error) {
    send(response, 400, id.error);
    return;
  }
  const row = await findPdfById(id.data);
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
  if (!(await findPdfById(id.data))) {
    send(response, 404, { error: 'tidak ditemukan' });
    return;
  }
  send(response, 200, await updatePdf(id.data, body.data));
}

async function remove(_request, response, params) {
  const id = check(idSchema, params[0]);
  if (id.error) {
    send(response, 400, id.error);
    return;
  }
  const gone = await deletePdfById(id.data);
  send(response, gone ? 200 : 404, gone ? { ok: true } : { error: 'tidak ditemukan' });
}

export const pdfRoutes = [
  { method: 'GET', path: '/api/pdfs', query: emptyQuerySchema, run: list },
  { method: 'POST', path: '/api/pdfs', auth: true, run: create },
  { method: 'GET', pattern: /^\/api\/pdfs\/([^/]+)$/, query: emptyQuerySchema, run: get },
  { method: 'PUT', pattern: /^\/api\/pdfs\/([^/]+)$/, auth: true, run: update },
  { method: 'DELETE', pattern: /^\/api\/pdfs\/([^/]+)$/, auth: true, run: remove },
];
