export const MONTHS = [
  { value: 1, name: 'Januari', short: 'Jan' },
  { value: 2, name: 'Februari', short: 'Feb' },
  { value: 3, name: 'Maret', short: 'Mar' },
  { value: 4, name: 'April', short: 'Apr' },
  { value: 5, name: 'Mei', short: 'Mei' },
  { value: 6, name: 'Juni', short: 'Jun' },
  { value: 7, name: 'Juli', short: 'Jul' },
  { value: 8, name: 'Agustus', short: 'Agu' },
  { value: 9, name: 'September', short: 'Sep' },
  { value: 10, name: 'Oktober', short: 'Okt' },
  { value: 11, name: 'November', short: 'Nov' },
  { value: 12, name: 'Desember', short: 'Des' },
];

export function todayDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function parseCmsDate(value) {
  if (!value) return null;
  const raw = String(value);
  const date = new Date(raw.length === 10 ? `${raw}T00:00:00` : raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatIdDate(value) {
  const date = parseCmsDate(value);
  if (!date) return '—';
  const month = MONTHS[date.getMonth()];
  return `${date.getDate()} ${month.short} ${date.getFullYear()}`;
}

export function formatBytes(bytes) {
  const size = Number(bytes) || 0;
  if (size <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = size;
  let index = 0;
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024;
    index += 1;
  }
  const digits = value >= 10 || index === 0 ? 0 : 1;
  return `${value.toFixed(digits)} ${units[index]}`;
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function pageDate(row) {
  return parseCmsDate(row?.publish_date || row?.updated_at || row?.created_at);
}

export function statusView(row) {
  if (row?.deleted_at) {
    return {
      label: 'Trash',
      badge: 'bg-red-50 text-red-700 border-red-200',
      dot: 'bg-red-500',
    };
  }
  if (row?.status === 'PUBLISHED') {
    return {
      label: 'Published',
      badge: 'bg-blue-50 text-blue-700 border-blue-200',
      dot: 'bg-blue-600',
    };
  }
  return {
    label: 'Draft',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  };
}
