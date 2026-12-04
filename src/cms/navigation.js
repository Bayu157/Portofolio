export function isExternalHref(href) {
  const value = String(href || '').trim();
  return /^https?:\/\//i.test(value) || value.startsWith('mailto:') || value.startsWith('tel:') || value.startsWith('//');
}

export function toExternalHref(href) {
  const value = String(href || '').trim();
  if (!value || value === '#') return '#';
  if (isExternalHref(value)) return value;
  return `https://${value.replace(/^\/+/, '')}`;
}

export function toPublicPath(href) {
  const value = String(href || '').trim();
  if (!value || value === '#') return value || '#';
  if (isExternalHref(value)) return value;
  let path = value.split(/[?#]/)[0];
  if (!path.startsWith('/')) path = `/${path}`;
  if (path.length > 1) path = path.replace(/\/+$/, '');
  return path || '/';
}

export function toNavHref(href, kind = 'internal') {
  return kind === 'external' ? toExternalHref(href) : toPublicPath(href);
}

export function cmsPagePath(slug) {
  return `/halaman/${String(slug || '').replace(/^\/+/, '')}`;
}

export function slugifyKey(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || `menu-${Date.now()}`;
}

export function getGroupPaths(group) {
  if (!group) return [];
  if (group.type === 'dropdown') return [...(group.items || [])];
  if (group.href) return [{ label: group.label, href: toPublicPath(group.href), iconName: 'link' }];
  return [];
}

export function normalizeNavGroup(group) {
  const key = group.key || group.id || slugifyKey(group.label);
  const label = group.label || 'Menu';
  if (group.type === 'link') {
    return {
      key,
      label,
      type: 'link',
      href: toPublicPath(group.href || getGroupPaths(group)[0]?.href || '#'),
      iconName: group.iconName || 'link',
    };
  }
  const items = (group.type === 'dropdown' ? group.items : getGroupPaths(group)) || [];
  return {
    key,
    label,
    type: 'dropdown',
    items: items.map((item) => ({
      label: item.label,
      href: toPublicPath(item.href),
      iconName: item.iconName || 'link',
    })),
  };
}

export function normalizeNav(list = []) {
  return (Array.isArray(list) ? list : []).map(normalizeNavGroup);
}

export function normalizeFooter(list = []) {
  return (Array.isArray(list) ? list : []).map((column) => ({
    id: column.id || `col-${Date.now()}`,
    footer_title: column.footer_title || column.title || column.label || 'Kolom',
    footer_children_item: (column.footer_children_item || column.links || []).map((child) => ({
      footer_child_title: child.footer_child_title || child.label || 'Tautan',
      footer_child_link: child.footer_child_link || child.href || '#',
    })),
  }));
}

export function footerToGroups(footerNav = []) {
  return normalizeFooter(footerNav).map((column) => ({
    key: column.id,
    label: column.footer_title,
    type: 'dropdown',
    items: column.footer_children_item.map((child) => ({
      label: child.footer_child_title,
      href: child.footer_child_link,
    })),
  }));
}

const SOCIAL_ICONS = new Set(['website', 'github', 'twitter', 'email', 'linkedin', 'instagram', 'youtube']);

export const defaultAboutText = 'Software engineer yang membangun web yang rapi, modern, dan nyaman dipakai.';

export function normalizeAbout(value) {
  return String(value || '').trim().slice(0, 400);
}

export function normalizeSocial(list = []) {
  return (Array.isArray(list) ? list : []).slice(0, 8).map((item) => ({
    label: String(item?.label || 'Sosial').trim().slice(0, 40) || 'Sosial',
    url: String(item?.url || item?.href || '#').trim().slice(0, 500) || '#',
    icon: SOCIAL_ICONS.has(item?.icon) ? item.icon : 'website',
  }));
}

export function reorderList(list, fromIndex, toIndex) {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= list.length || toIndex >= list.length) {
    return list;
  }
  const next = list.slice();
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}
