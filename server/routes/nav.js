import { readNav, saveNavItem } from '../db.js';
import { jsonBody, send } from '../http.js';
import { check, emptyQuerySchema, navSchema } from '../validate.js';

async function list(_request, response) {
  send(response, 200, await readNav());
}

async function update(request, response) {
  const body = check(navSchema, await jsonBody(request));
  if (body.error) {
    send(response, 400, body.error);
    return;
  }
  const now = new Date().toISOString();
  for (const key of ['menu', 'footer', 'header', 'about', 'social']) {
    if (body.data[key] !== undefined) {
      await saveNavItem(key, JSON.stringify(body.data[key]), now);
    }
  }
  send(response, 200, await readNav());
}

export const navRoutes = [
  { method: 'GET', path: '/api/nav', query: emptyQuerySchema, run: list },
  { method: 'PUT', path: '/api/nav', auth: true, run: update },
];
