async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      ...options,
      credentials: 'include',
      headers: {
        ...(options.body ? { 'content-type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    const failure = new Error('Server tidak dapat dihubungi.');
    failure.cause = error;
    throw failure;
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const failure = new Error(data.error || 'Permintaan gagal.');
    failure.status = response.status;
    failure.fields = data.fields;
    throw failure;
  }
  return data;
}

function readPuck(body) {
  if (!body) return null;
  try {
    const value = JSON.parse(body);
    if (value?.root && Array.isArray(value.content)) return value;
    return null;
  } catch {
    return null;
  }
}

export function pageFromApi(row) {
  const status = String(row.status || '').toLowerCase() === 'published' ? 'PUBLISHED' : 'DRAFT';
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    status,
    updated_at: row.updated_at,
    publish_date: String(row.updated_at || '').slice(0, 10),
    puck_data: readPuck(row.body),
    deleted_at: null,
    jenis: 'news',
  };
}

function pageBody(page) {
  return {
    title: page.title,
    slug: page.slug,
    status: page.status === 'PUBLISHED' ? 'published' : 'draft',
    body: JSON.stringify(page.puck_data || {}),
  };
}

export function login(username, password) {
  return request('/api/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export function logout() {
  return request('/api/logout', { method: 'POST' });
}

export function me() {
  return request('/api/me');
}

export function listPosts() {
  return request('/api/posts');
}

export function getPost(slug) {
  return request(`/api/posts/${encodeURIComponent(slug)}`);
}

export function createPost(post) {
  return request('/api/posts', { method: 'POST', body: JSON.stringify(post) });
}

export function updatePost(slug, post) {
  return request(`/api/posts/${encodeURIComponent(slug)}`, { method: 'PUT', body: JSON.stringify(post) });
}

export function deletePost(slug) {
  return request(`/api/posts/${encodeURIComponent(slug)}`, { method: 'DELETE' });
}

export function setMainPost(slug, featured = true) {
  return request(`/api/posts/${encodeURIComponent(slug)}/utama`, {
    method: 'PUT',
    body: JSON.stringify({ featured: Boolean(featured) }),
  });
}

export function listPages() {
  return request('/api/pages').then((rows) => rows.map(pageFromApi));
}

export function getPage(slug) {
  return request(`/api/pages/${encodeURIComponent(slug)}`).then(pageFromApi);
}

export function createPage(page) {
  return request('/api/pages', {
    method: 'POST',
    body: JSON.stringify(pageBody(page)),
  }).then(pageFromApi);
}

export function updatePage(id, page) {
  return request(`/api/pages/${id}`, {
    method: 'PUT',
    body: JSON.stringify(pageBody(page)),
  }).then(pageFromApi);
}

export function deletePage(id) {
  return request(`/api/pages/${id}`, { method: 'DELETE' });
}

function readCard(body) {
  let value = {};
  try {
    value = JSON.parse(body || '{}') || {};
  } catch {
    value = {};
  }
  const tags = Array.isArray(value.tags)
    ? value.tags
      .map((tag) => ({ name: String(tag?.name || '').trim(), icon: String(tag?.icon || '').trim() }))
      .filter((tag) => tag.name)
    : [];
  return {
    badge: String(value.badge || ''),
    description: String(value.description || ''),
    imageUrl: String(value.imageUrl || ''),
    detailLabel: String(value.detailLabel || 'View Detail'),
    detailLink: {
      target: value.detailTarget === 'external' ? 'external' : 'internal',
      href: String(value.detailHref || ''),
    },
    tags,
  };
}

export function projectFromApi(row) {
  const status = String(row.status || '').toLowerCase() === 'published' ? 'PUBLISHED' : 'DRAFT';
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    status,
    updated_at: row.updated_at,
    publish_date: String(row.updated_at || '').slice(0, 10),
    deleted_at: null,
    ...readCard(row.body),
  };
}

function projectBody(project) {
  return {
    title: project.title,
    slug: project.slug,
    status: project.status === 'PUBLISHED' ? 'published' : 'draft',
    body: JSON.stringify({
      badge: project.badge || '',
      description: project.description || '',
      imageUrl: project.imageUrl || '',
      detailLabel: project.detailLabel || 'View Detail',
      detailHref: project.detailLink?.href || project.detailHref || '',
      detailTarget: project.detailLink?.target || project.detailTarget || 'internal',
      tags: project.tags || [],
    }),
  };
}

export function listProjects() {
  return request('/api/projects').then((rows) => rows.map(projectFromApi));
}

export function getProject(slug) {
  return request(`/api/projects/${encodeURIComponent(slug)}`).then(projectFromApi);
}

export function createProject(project) {
  return request('/api/projects', {
    method: 'POST',
    body: JSON.stringify(projectBody(project)),
  }).then(projectFromApi);
}

export function updateProject(id, project) {
  return request(`/api/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(projectBody(project)),
  }).then(projectFromApi);
}

export function deleteProject(id) {
  return request(`/api/projects/${id}`, { method: 'DELETE' });
}

export function listImages() {
  return request('/api/images').then((rows) => rows.map((row) => ({
    id: row.id,
    name: row.name,
    path: row.path,
    original_name: row.name,
  })));
}

export function createImage(image) {
  return request('/api/images', {
    method: 'POST',
    body: JSON.stringify(image),
  }).then((row) => ({
    id: row.id,
    name: row.name,
    path: row.path,
    original_name: row.name,
  }));
}

export function uploadImageFile(file) {
  return request('/api/images/file', {
    method: 'POST',
    headers: {
      'content-type': file.type || 'image/webp',
      'x-file-name': file.name || 'gambar.webp',
    },
    body: file,
  }).then((row) => ({
    id: row.id,
    name: row.name,
    path: row.path,
    original_name: row.name,
  }));
}

export function updateImage(id, image) {
  return request(`/api/images/${id}`, {
    method: 'PUT',
    body: JSON.stringify(image),
  }).then((row) => ({
    id: row.id,
    name: row.name,
    path: row.path,
    original_name: row.name,
  }));
}

export function getNav() {
  return request('/api/nav');
}

export function saveNav(nav) {
  return request('/api/nav', {
    method: 'PUT',
    body: JSON.stringify(nav),
  });
}

function fileFromApi(row) {
  return {
    id: row.id,
    name: row.name,
    path: row.path,
    original_name: row.name,
  };
}

export function listPdfs() {
  return request('/api/pdfs').then((rows) => rows.map(fileFromApi));
}

export function createPdf(file) {
  return request('/api/pdfs', { method: 'POST', body: JSON.stringify(file) }).then(fileFromApi);
}

export function updatePdf(id, file) {
  return request(`/api/pdfs/${id}`, { method: 'PUT', body: JSON.stringify(file) }).then(fileFromApi);
}

export function deletePdf(id) {
  return request(`/api/pdfs/${id}`, { method: 'DELETE' });
}

export function deleteImage(id) {
  return request(`/api/images/${id}`, { method: 'DELETE' });
}
