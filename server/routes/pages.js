import { currentUser } from '../auth.js';
import { deletePageById, findPageById, findPageBySlug, insertPage, listPages, listPagesByStatus, updatePage } from '../db.js';
import { jsonBody, send } from '../http.js';
import { check, emptyQuerySchema, idSchema, pageQuerySchema, pageSchema, slugSchema } from '../validate.js';

function pageRow(row, withBody) {
  const data = {
    id: row.id,
    slug: row.slug,
    title: row.title,
    status: row.status,
    updated_at: row.updated_at,
  };
  if (withBody) data.body = row.body || '';
  return data;
}

async function list(request, response, _params, query) {
  const user = await currentUser(request);
  if (!user && query.status === 'draft') {
    send(response, 401, { error: 'login diperlukan' });
    return;
  }
  const status = query.status || (user ? '' : 'published');
  const rows = status ? await listPagesByStatus(status) : await listPages();
  send(response, 200, rows.map((row) => pageRow(row, false)));
}

async function create(request, response) {
  const body = check(pageSchema, await jsonBody(request));
  if (body.error) {
    send(response, 400, body.error);
    return;
  }
  const page = { ...body.data, updated_at: new Date().toISOString() };
  send(response, 201, pageRow(await insertPage(page), true));
}

async function get(request, response, params) {
  const slug = check(slugSchema, params[0]);
  if (slug.error) {
    send(response, 400, slug.error);
    return;
  }
  const row = await findPageBySlug(slug.data);
  if (!row || (row.status !== 'published' && !(await currentUser(request)))) {
    send(response, 404, { error: 'tidak ditemukan' });
    return;
  }
  send(response, 200, pageRow(row, true));
}

async function update(request, response, params) {
  const id = check(idSchema, params[0]);
  if (id.error) {
    send(response, 400, id.error);
    return;
  }
  const body = check(pageSchema, await jsonBody(request));
  if (body.error) {
    send(response, 400, body.error);
    return;
  }
  if (!(await findPageById(id.data))) {
    send(response, 404, { error: 'tidak ditemukan' });
    return;
  }
  const page = { ...body.data, updated_at: new Date().toISOString() };
  send(response, 200, pageRow(await updatePage(id.data, page), true));
}

async function remove(_request, response, params) {
  const id = check(idSchema, params[0]);
  if (id.error) {
    send(response, 400, id.error);
    return;
  }
  const gone = await deletePageById(id.data);
  send(response, gone ? 200 : 404, gone ? { ok: true } : { error: 'tidak ditemukan' });
}

export const pageRoutes = [
  { method: 'GET', path: '/api/pages', query: pageQuerySchema, run: list },
  { method: 'POST', path: '/api/pages', auth: true, run: create },
  { method: 'GET', pattern: /^\/api\/pages\/([^/]+)$/, query: emptyQuerySchema, run: get },
  { method: 'PUT', pattern: /^\/api\/pages\/([^/]+)$/, auth: true, run: update },
  { method: 'DELETE', pattern: /^\/api\/pages\/([^/]+)$/, auth: true, run: remove },
];
