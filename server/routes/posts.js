import { deletePostBySlug, findPostBySlug, insertPost, listPosts, setFeaturedPost, updatePost } from '../db.js';
import { jsonBody, send } from '../http.js';
import { check, emptyQuerySchema, postSchema, slugSchema } from '../validate.js';

function paragraphText(block) {
  return block?.type === 'Paragraf' ? String(block.props?.paragraf || '').trim() : '';
}

function readBody(raw) {
  let parsed = [];
  try {
    parsed = JSON.parse(raw || '[]');
  } catch {
    parsed = [];
  }
  if (Array.isArray(parsed)) return { paragraphs: parsed, content: null };
  if (parsed && typeof parsed === 'object' && Array.isArray(parsed.content)) {
    return {
      paragraphs: parsed.content.map(paragraphText).filter(Boolean),
      content: parsed,
    };
  }
  return { paragraphs: [], content: null };
}

function postCover(content) {
  return String(content?.root?.props?.cover || '').trim();
}

function postRow(row) {
  const body = readBody(row.body);
  const cover = postCover(body.content);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt || '',
    date: row.date,
    featured: Boolean(row.featured),
    cover,
    image: cover,
    paragraphs: body.paragraphs,
    content: body.content,
  };
}

function saved(data) {
  return {
    slug: data.slug,
    title: data.title,
    excerpt: data.excerpt,
    date: data.date,
    body: JSON.stringify(data.content || data.paragraphs),
  };
}

async function list(_request, response) {
  send(response, 200, (await listPosts()).map(postRow));
}

async function create(request, response) {
  const body = check(postSchema, await jsonBody(request));
  if (body.error) {
    send(response, 400, body.error);
    return;
  }
  const row = await insertPost(saved(body.data));
  send(response, 201, postRow(row));
}

async function get(_request, response, params) {
  const slug = check(slugSchema, params[0]);
  if (slug.error) {
    send(response, 400, slug.error);
    return;
  }
  const row = await findPostBySlug(slug.data);
  send(response, row ? 200 : 404, row ? postRow(row) : { error: 'tidak ditemukan' });
}

async function update(request, response, params) {
  const slug = check(slugSchema, params[0]);
  if (slug.error) {
    send(response, 400, slug.error);
    return;
  }
  const body = check(postSchema, await jsonBody(request));
  if (body.error) {
    send(response, 400, body.error);
    return;
  }
  const current = await findPostBySlug(slug.data);
  if (!current) {
    send(response, 404, { error: 'tidak ditemukan' });
    return;
  }
  const row = await updatePost(current.id, saved(body.data));
  send(response, 200, postRow(row));
}

async function setUtama(request, response, params) {
  const slug = check(slugSchema, params[0]);
  if (slug.error) {
    send(response, 400, slug.error);
    return;
  }
  let featured = true;
  try {
    const body = await jsonBody(request);
    if (body && typeof body.featured === 'boolean') featured = body.featured;
  } catch {
    featured = true;
  }
  const current = await findPostBySlug(slug.data);
  if (!current) {
    send(response, 404, { error: 'tidak ditemukan' });
    return;
  }
  const row = await setFeaturedPost(slug.data, featured);
  send(response, 200, postRow(row));
}

async function remove(_request, response, params) {
  const slug = check(slugSchema, params[0]);
  if (slug.error) {
    send(response, 400, slug.error);
    return;
  }
  const gone = await deletePostBySlug(slug.data);
  send(response, gone ? 200 : 404, gone ? { ok: true } : { error: 'tidak ditemukan' });
}

export const postRoutes = [
  { method: 'GET', path: '/api/posts', query: emptyQuerySchema, run: list },
  { method: 'POST', path: '/api/posts', auth: true, run: create },
  { method: 'GET', pattern: /^\/api\/posts\/([^/]+)$/, query: emptyQuerySchema, run: get },
  { method: 'PUT', pattern: /^\/api\/posts\/([^/]+)\/utama$/, auth: true, run: setUtama },
  { method: 'PUT', pattern: /^\/api\/posts\/([^/]+)$/, auth: true, run: update },
  { method: 'DELETE', pattern: /^\/api\/posts\/([^/]+)$/, auth: true, run: remove },
];
