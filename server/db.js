import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool, types } = pg;

types.setTypeParser(20, (value) => Number(value));
types.setTypeParser(1082, (value) => value);
types.setTypeParser(1114, (value) => new Date(value).toISOString());
types.setTypeParser(1184, (value) => new Date(value).toISOString());
types.setTypeParser(114, (value) => value);
types.setTypeParser(3802, (value) => value);

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tables = ['users', 'pages', 'posts', 'images', 'pdfs', 'nav'];

let pool;

function loadEnvFile() {
  const file = join(root, '.env');
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const index = trimmed.indexOf('=');
    if (index < 1) continue;
    const key = trimmed.slice(0, index).trim();
    if (process.env[key]) continue;
    let value = trimmed.slice(index + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

function databaseName(url) {
  const name = decodeURIComponent(new URL(url).pathname.replace(/^\//, ''));
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) {
    throw new Error('nama database tidak valid');
  }
  return name;
}

async function query(text, params = []) {
  try {
    return await pool.query(text, params);
  } catch (error) {
    if (error?.code !== '23505') throw error;
    const conflict = new Error('unique');
    conflict.code = 'UNIQUE';
    throw conflict;
  }
}

async function one(text, params) {
  const result = await query(text, params);
  return result.rows[0] || null;
}

async function many(text, params) {
  const result = await query(text, params);
  return result.rows;
}

async function ensureDatabase(connectionString) {
  const name = databaseName(connectionString);
  const adminUrl = new URL(connectionString);
  adminUrl.pathname = '/postgres';
  const client = new pg.Client({ connectionString: adminUrl.toString() });
  await client.connect();
  try {
    const found = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);
    if (!found.rowCount) await client.query(`CREATE DATABASE ${name}`);
  } finally {
    await client.end();
  }
}

function jsonValue(table, value) {
  const fallback = table === 'posts' ? '[]' : '{}';
  if (value === null || value === undefined || value === '') return fallback;
  try {
    JSON.parse(value);
    return value;
  } catch {
    return fallback;
  }
}

async function migrateSqlite(client) {
  const file = join(root, 'db', 'app.db');
  if (!existsSync(file)) return;
  const existing = await client.query('SELECT COUNT(id) AS total FROM users');
  if (Number(existing.rows[0].total) > 0) return;

  const sqlite = new DatabaseSync(file, { readOnly: true });
  try {
    const plan = [
      { table: 'users', columns: ['id', 'username', 'password'], key: 'id' },
      { table: 'pages', columns: ['id', 'slug', 'title', 'status', 'body', 'updated_at'], key: 'id', json: ['body'] },
      { table: 'posts', columns: ['id', 'slug', 'title', 'excerpt', 'date', 'body'], key: 'id', json: ['body'] },
      { table: 'images', columns: ['id', 'name', 'path'], key: 'id' },
      { table: 'pdfs', columns: ['id', 'name', 'path'], key: 'id' },
      { table: 'nav', columns: ['key', 'body', 'updated_at'], key: 'key', json: ['body'] },
    ];
    for (const item of plan) {
      if (!tables.includes(item.table)) continue;
      const present = sqlite.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?").get(item.table);
      if (!present) continue;
      const rows = sqlite.prepare(`SELECT ${item.columns.join(', ')} FROM ${item.table}`).all();
      const jsonColumns = item.json || [];
      for (const row of rows) {
        const params = item.columns.map((column) => {
          if (jsonColumns.includes(column)) return jsonValue(item.table, row[column]);
          if (column === 'excerpt') return row[column] || '';
          return row[column];
        });
        const values = item.columns.map((column, index) => (
          jsonColumns.includes(column) ? `$${index + 1}::jsonb` : `$${index + 1}`
        )).join(', ');
        await client.query(
          `INSERT INTO ${item.table} (${item.columns.join(', ')}) VALUES (${values}) ON CONFLICT (${item.key}) DO NOTHING`,
          params,
        );
      }
      if (item.key !== 'id' || !rows.length) continue;
      await client.query(
        `SELECT setval(pg_get_serial_sequence('${item.table}', 'id'), (SELECT MAX(id) FROM ${item.table}))`,
      );
    }
  } finally {
    sqlite.close();
  }
}

export async function setup() {
  loadEnvFile();
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL belum diisi. Contoh: postgres://pengguna:kata-sandi@127.0.0.1:5432/portofolio');
  }
  const connectionString = process.env.DATABASE_URL;
  let lastError;
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      await ensureDatabase(connectionString);
      lastError = null;
      break;
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
  if (lastError) throw lastError;
  pool = new Pool({ connectionString });
  const schema = readFileSync(join(root, 'db', 'postgres.sql'), 'utf8');
  const ddl = schema.split(/^-- queries\s*$/m)[0];
  await pool.query(ddl);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await migrateSqlite(client);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function findUserById(id) {
  return one('SELECT id, username FROM users WHERE id = $1', [id]);
}

export async function findUserByUsername(username) {
  return one('SELECT id, username, password FROM users WHERE username = $1', [username]);
}

export async function insertUser(username, password) {
  await query('INSERT INTO users (username, password) VALUES ($1, $2)', [username, password]);
}

export async function countPosts() {
  const row = await one('SELECT COUNT(id) AS total FROM posts');
  return Number(row.total);
}

export async function listPosts() {
  return many('SELECT id, slug, title, excerpt, date::text AS date, featured, body::text AS body FROM posts ORDER BY date DESC, id DESC');
}

export async function findPostById(id) {
  return one('SELECT id, slug, title, excerpt, date::text AS date, body::text AS body FROM posts WHERE id = $1', [id]);
}

export async function findPostBySlug(slug) {
  return one('SELECT id, slug, title, excerpt, date::text AS date, featured, body::text AS body FROM posts WHERE slug = $1', [slug]);
}

export async function insertPost(post) {
  return one(
    'INSERT INTO posts (slug, title, excerpt, date, body) VALUES ($1, $2, $3, $4, $5::jsonb) RETURNING id, slug, title, excerpt, date::text AS date, body::text AS body',
    [post.slug, post.title, post.excerpt, post.date, post.body],
  );
}

export async function updatePost(id, post) {
  return one(
    'UPDATE posts SET slug = $1, title = $2, excerpt = $3, date = $4, body = $5::jsonb WHERE id = $6 RETURNING id, slug, title, excerpt, date::text AS date, featured, body::text AS body',
    [post.slug, post.title, post.excerpt, post.date, post.body, id],
  );
}

export async function setFeaturedPost(slug, featured) {
  await query('UPDATE posts SET featured = false');
  if (!featured) return findPostBySlug(slug);
  await query('UPDATE posts SET featured = true WHERE slug = $1', [slug]);
  return findPostBySlug(slug);
}

export async function deletePostBySlug(slug) {
  const result = await query('DELETE FROM posts WHERE slug = $1', [slug]);
  return result.rowCount > 0;
}

export async function listPages() {
  return many('SELECT id, slug, title, status, updated_at FROM pages ORDER BY updated_at DESC');
}

export async function listPagesByStatus(status) {
  return many('SELECT id, slug, title, status, updated_at FROM pages WHERE status = $1 ORDER BY updated_at DESC', [status]);
}

export async function findPageBySlug(slug) {
  return one('SELECT id, slug, title, status, body::text AS body, updated_at FROM pages WHERE slug = $1', [slug]);
}

export async function findPageById(id) {
  return one('SELECT id FROM pages WHERE id = $1', [id]);
}

export async function insertPage(page) {
  return one(
    'INSERT INTO pages (slug, title, status, body, updated_at) VALUES ($1, $2, $3, $4::jsonb, $5) RETURNING id, slug, title, status, body::text AS body, updated_at',
    [page.slug, page.title, page.status, page.body, page.updated_at],
  );
}

export async function updatePage(id, page) {
  return one(
    'UPDATE pages SET slug = $1, title = $2, status = $3, body = $4::jsonb, updated_at = $5 WHERE id = $6 RETURNING id, slug, title, status, body::text AS body, updated_at',
    [page.slug, page.title, page.status, page.body, page.updated_at, id],
  );
}

export async function deletePageById(id) {
  const result = await query('DELETE FROM pages WHERE id = $1', [id]);
  return result.rowCount > 0;
}

export async function listProjects() {
  return many('SELECT id, slug, title, status, body::text AS body, updated_at FROM projects ORDER BY updated_at DESC');
}

export async function listProjectsByStatus(status) {
  return many('SELECT id, slug, title, status, body::text AS body, updated_at FROM projects WHERE status = $1 ORDER BY updated_at DESC', [status]);
}

export async function findProjectBySlug(slug) {
  return one('SELECT id, slug, title, status, body::text AS body, updated_at FROM projects WHERE slug = $1', [slug]);
}

export async function findProjectById(id) {
  return one('SELECT id FROM projects WHERE id = $1', [id]);
}

export async function insertProject(project) {
  return one(
    'INSERT INTO projects (slug, title, status, body, updated_at) VALUES ($1, $2, $3, $4::jsonb, $5) RETURNING id, slug, title, status, body::text AS body, updated_at',
    [project.slug, project.title, project.status, project.body, project.updated_at],
  );
}

export async function updateProject(id, project) {
  return one(
    'UPDATE projects SET slug = $1, title = $2, status = $3, body = $4::jsonb, updated_at = $5 WHERE id = $6 RETURNING id, slug, title, status, body::text AS body, updated_at',
    [project.slug, project.title, project.status, project.body, project.updated_at, id],
  );
}

export async function deleteProjectById(id) {
  const result = await query('DELETE FROM projects WHERE id = $1', [id]);
  return result.rowCount > 0;
}

export async function listImages() {
  return many('SELECT id, name, path FROM images ORDER BY id DESC');
}

export async function findImageById(id) {
  return one('SELECT id, name, path FROM images WHERE id = $1', [id]);
}

export async function insertImage(image) {
  return one(
    'INSERT INTO images (name, path) VALUES ($1, $2) RETURNING id, name, path',
    [image.name, image.path],
  );
}

export async function updateImage(id, image) {
  return one(
    'UPDATE images SET name = $1, path = $2 WHERE id = $3 RETURNING id, name, path',
    [image.name, image.path, id],
  );
}

export async function deleteImageById(id) {
  const result = await query('DELETE FROM images WHERE id = $1', [id]);
  return result.rowCount > 0;
}

export async function listPdfs() {
  return many('SELECT id, name, path FROM pdfs ORDER BY id DESC');
}

export async function findPdfById(id) {
  return one('SELECT id, name, path FROM pdfs WHERE id = $1', [id]);
}

export async function insertPdf(file) {
  return one(
    'INSERT INTO pdfs (name, path) VALUES ($1, $2) RETURNING id, name, path',
    [file.name, file.path],
  );
}

export async function updatePdf(id, file) {
  return one(
    'UPDATE pdfs SET name = $1, path = $2 WHERE id = $3 RETURNING id, name, path',
    [file.name, file.path, id],
  );
}

export async function deletePdfById(id) {
  const result = await query('DELETE FROM pdfs WHERE id = $1', [id]);
  return result.rowCount > 0;
}

export async function readNav() {
  const rows = await many("SELECT key, body::text AS body FROM nav WHERE key IN ('menu', 'footer', 'header', 'about', 'social')");
  const data = { menu: [], footer: [], header: null, about: '', social: [] };
  for (const row of rows) {
    if (!Object.prototype.hasOwnProperty.call(data, row.key)) continue;
    try {
      data[row.key] = JSON.parse(row.body);
    } catch {
      data[row.key] = row.key === 'header' ? null : [];
    }
  }
  return data;
}

export async function saveNavItem(key, body, updatedAt) {
  await query(
    'INSERT INTO nav (key, body, updated_at) VALUES ($1, $2::jsonb, $3) ON CONFLICT (key) DO UPDATE SET body = EXCLUDED.body, updated_at = EXCLUDED.updated_at',
    [key, body, updatedAt],
  );
}

export async function seedPosts(posts) {
  for (const post of posts) {
    await query(
      'INSERT INTO posts (slug, title, excerpt, date, body) VALUES ($1, $2, $3, $4, $5::jsonb) ON CONFLICT (slug) DO NOTHING',
      [post.slug, post.title, post.excerpt || '', post.date, JSON.stringify(post.paragraphs || [])],
    );
  }
}

export function readSeedPosts() {
  const source = readFileSync(join(root, 'src', 'blog', 'posts.js'), 'utf8');
  const start = source.indexOf('export const posts = ');
  const body = source.slice(start + 'export const posts = '.length);
  const end = body.indexOf('\n];');
  return Function('cover', `"use strict"; return (${body.slice(0, end + 2)});`)('');
}
