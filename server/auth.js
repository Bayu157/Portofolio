import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { findUserById } from './db.js';

const secret = process.env.JWT_SECRET || 'portofolio-dev-secret';
const week = 7 * 24 * 60 * 60;

export function hashPassword(value) {
  return createHash('sha256').update(String(value)).digest('hex');
}

export function sameHash(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && timingSafeEqual(a, b);
}

function signToken(user) {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({
    sub: user.id,
    username: user.username,
    iat: now,
    exp: now + week,
  })).toString('base64url');
  const data = `${header}.${body}`;
  const signature = createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${signature}`;
}

function readToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  const [header, body, signature] = parts;
  const expected = createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  const actual = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (actual.length !== wanted.length || !timingSafeEqual(actual, wanted)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload?.sub || !payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

function readCookie(request, name) {
  const header = request.headers.cookie || '';
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index < 0) continue;
    if (part.slice(0, index).trim() !== name) continue;
    try {
      return decodeURIComponent(part.slice(index + 1).trim());
    } catch {
      return '';
    }
  }
  return '';
}

function cookie(token, secure = false) {
  const flags = ['HttpOnly', 'SameSite=Lax', 'Path=/'];
  if (secure) flags.push('Secure');
  const base = flags.join('; ');
  if (!token) return `token=; ${base}; Max-Age=0`;
  return `token=${token}; ${base}; Max-Age=${week}`;
}

export async function currentUser(request) {
  const payload = readToken(readCookie(request, 'token'));
  if (!payload) return null;
  return findUserById(payload.sub);
}

export function sessionCookie(user, secure = false) {
  return cookie(signToken(user), secure);
}

export function clearCookie(secure = false) {
  return cookie('', secure);
}

export function requestIsSecure(request) {
  return Boolean(request.socket?.encrypted) || request.headers['x-forwarded-proto'] === 'https';
}
