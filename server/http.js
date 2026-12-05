import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { currentUser } from './auth.js';
import { check } from './validate.js';

const distDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');

const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jfif': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

function tryPublic(pathname, response) {
  if (pathname.startsWith('/api')) return false;
  if (!existsSync(distDir)) return false;
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return false;
  }
  if (decoded.includes('\0') || decoded.includes('..')) return false;
  const target = join(distDir, decoded === '/' ? 'index.html' : decoded.replace(/^\//, ''));
  const file = normalize(target);
  if (!file.startsWith(distDir)) return false;
  const sendFile = (path) => {
    response.writeHead(200, {
      'content-type': mimeTypes[extname(path).toLowerCase()] || 'application/octet-stream',
    });
    createReadStream(path).pipe(response);
    return true;
  };
  if (existsSync(file) && statSync(file).isFile()) return sendFile(file);
  const index = join(distDir, 'index.html');
  if (existsSync(index)) return sendFile(index);
  return false;
}

export function readBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    request.on('data', (chunk) => {
      size += chunk.length;
      if (size > 1_000_000) {
        reject(Object.assign(new Error('too large'), { status: 413 }));
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(Object.assign(error, { status: 400, payload: { error: 'json tidak valid' } }));
      }
    });
    request.on('error', reject);
  });
}

export function readBuffer(request, max = 8_000_000) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    request.on('data', (chunk) => {
      size += chunk.length;
      if (size > max) {
        reject(Object.assign(new Error('too large'), { status: 413, payload: { error: 'berkas terlalu besar' } }));
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on('end', () => resolve(Buffer.concat(chunks)));
    request.on('error', reject);
  });
}

export async function jsonBody(request) {
  const type = String(request.headers['content-type'] || '');
  if (!type.includes('application/json')) {
    throw Object.assign(new Error('type'), { status: 415, payload: { error: 'content-type harus application/json' } });
  }
  return readBody(request);
}

export function send(response, status, data, headers = {}) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...headers,
  });
  response.end(JSON.stringify(data));
}

export function queryData(url) {
  const data = {};
  for (const [key, value] of url.searchParams) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      return { error: { error: 'input tidak valid', fields: { [key]: ['hanya boleh satu nilai'] } } };
    }
    data[key] = value;
  }
  return { data };
}

export async function requireUser(request, response) {
  const user = await currentUser(request);
  if (!user) {
    send(response, 401, { error: 'login diperlukan' });
    return null;
  }
  return user;
}

function matchRoute(routes, method, pathname) {
  const found = [];
  for (const route of routes) {
    if (route.path) {
      if (route.path === pathname) found.push({ route, params: [] });
      continue;
    }
    const hit = pathname.match(route.pattern);
    if (hit) found.push({ route, params: hit.slice(1).map((value) => decodeURIComponent(value)) });
  }
  if (!found.length) return { missing: true };
  const chosen = found.find((item) => item.route.method === method);
  if (!chosen) return { method: false };
  return chosen;
}

export function listen(routes) {
  const server = createServer(async (request, response) => {
    const url = new URL(request.url, 'http://localhost');
    const chosen = matchRoute(routes, request.method, url.pathname);
    if (chosen.missing) {
      if ((request.method === 'GET' || request.method === 'HEAD') && tryPublic(url.pathname, response)) return;
      send(response, 404, { error: 'tidak ditemukan' });
      return;
    }
    if (chosen.method === false) {
      send(response, 405, { error: 'method tidak diizinkan' });
      return;
    }

    try {
      const route = chosen.route;
      let query = {};
      if (route.query) {
        const parsedQuery = queryData(url);
        if (parsedQuery.error) {
          send(response, 400, parsedQuery.error);
          return;
        }
        const checked = check(route.query, parsedQuery.data);
        if (checked.error) {
          send(response, 400, checked.error);
          return;
        }
        query = checked.data;
      }
      if (route.auth && !(await requireUser(request, response))) return;
      await route.run(request, response, chosen.params, query);
    } catch (error) {
      if (response.headersSent || response.writableEnded) return;
      if (error?.code === 'UNIQUE') {
        send(response, 409, { error: 'data sudah dipakai' });
        return;
      }
      if (error?.status) {
        send(response, error.status, error.payload || { error: 'permintaan ditolak' });
        return;
      }
      console.error(error);
      send(response, 500, { error: 'server error' });
    }
  });

  const port = Number(process.env.PORT) || 3001;
  server.listen(port, '0.0.0.0', () => {
    console.log(`api http://localhost:${port}`);
  });
}
