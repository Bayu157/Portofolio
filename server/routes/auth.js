import { clearCookie, currentUser, hashPassword, requestIsSecure, sameHash, sessionCookie } from '../auth.js';
import { findUserByUsername } from '../db.js';
import { jsonBody, send } from '../http.js';
import { check, loginSchema } from '../validate.js';

async function login(request, response) {
  const body = check(loginSchema, await jsonBody(request));
  if (body.error) {
    send(response, 400, body.error);
    return;
  }
  const row = await findUserByUsername(body.data.username);
  const digest = hashPassword(body.data.password);
  const ok = row ? sameHash(row.password, digest) : sameHash(hashPassword('unused-login'), digest);
  if (!row || !ok) {
    send(response, 401, { error: 'username atau kata sandi salah' });
    return;
  }
  send(response, 200, { id: row.id, username: row.username }, { 'set-cookie': sessionCookie(row) });
}

function logout(_request, response) {
  send(response, 200, { ok: true }, { 'set-cookie': clearCookie() });
}

async function me(request, response) {
  const user = await currentUser(request);
  send(response, 200, { id: user.id, username: user.username });
}

export const authRoutes = [
  { method: 'POST', path: '/api/login', run: login },
  { method: 'POST', path: '/api/logout', run: logout },
  { method: 'GET', path: '/api/me', auth: true, run: me },
];
