import { currentUser } from '../auth.js';
import { deleteProjectById, findProjectById, findProjectBySlug, insertProject, listProjects, listProjectsByStatus, updateProject } from '../db.js';
import { jsonBody, send } from '../http.js';
import { check, emptyQuerySchema, idSchema, pageQuerySchema, projectSchema, slugSchema } from '../validate.js';

function projectRow(row, withBody) {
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
  const rows = status ? await listProjectsByStatus(status) : await listProjects();
  send(response, 200, rows.map((row) => projectRow(row, true)));
}

async function create(request, response) {
  const body = check(projectSchema, await jsonBody(request));
  if (body.error) {
    send(response, 400, body.error);
    return;
  }
  const project = { ...body.data, updated_at: new Date().toISOString() };
  send(response, 201, projectRow(await insertProject(project), true));
}

async function get(request, response, params) {
  const slug = check(slugSchema, params[0]);
  if (slug.error) {
    send(response, 400, slug.error);
    return;
  }
  const row = await findProjectBySlug(slug.data);
  if (!row || (row.status !== 'published' && !(await currentUser(request)))) {
    send(response, 404, { error: 'tidak ditemukan' });
    return;
  }
  send(response, 200, projectRow(row, true));
}

async function update(request, response, params) {
  const id = check(idSchema, params[0]);
  if (id.error) {
    send(response, 400, id.error);
    return;
  }
  const body = check(projectSchema, await jsonBody(request));
  if (body.error) {
    send(response, 400, body.error);
    return;
  }
  if (!(await findProjectById(id.data))) {
    send(response, 404, { error: 'tidak ditemukan' });
    return;
  }
  const project = { ...body.data, updated_at: new Date().toISOString() };
  send(response, 200, projectRow(await updateProject(id.data, project), true));
}

async function remove(_request, response, params) {
  const id = check(idSchema, params[0]);
  if (id.error) {
    send(response, 400, id.error);
    return;
  }
  const gone = await deleteProjectById(id.data);
  send(response, gone ? 200 : 404, gone ? { ok: true } : { error: 'tidak ditemukan' });
}

export const projectRoutes = [
  { method: 'GET', path: '/api/projects', query: pageQuerySchema, run: list },
  { method: 'POST', path: '/api/projects', auth: true, run: create },
  { method: 'GET', pattern: /^\/api\/projects\/([^/]+)$/, query: emptyQuerySchema, run: get },
  { method: 'PUT', pattern: /^\/api\/projects\/([^/]+)$/, auth: true, run: update },
  { method: 'DELETE', pattern: /^\/api\/projects\/([^/]+)$/, auth: true, run: remove },
];
