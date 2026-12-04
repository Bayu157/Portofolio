import { z } from 'zod';

export const slugSchema = z.string().trim().min(1, 'wajib diisi').max(80, 'terlalu panjang').regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'hanya huruf kecil, angka, dan tanda hubung');

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'gunakan YYYY-MM-DD').refine((value) => {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}, 'tanggal tidak valid');

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'wajib diisi').max(100, 'terlalu panjang'),
  password: z.string().min(1, 'wajib diisi').max(200, 'terlalu panjang'),
}).strict();

export const pageSchema = z.object({
  title: z.string().trim().min(1, 'wajib diisi').max(200, 'terlalu panjang'),
  slug: slugSchema,
  status: z.enum(['draft', 'published']).default('draft'),
  body: z.string().max(200000, 'terlalu panjang').optional().default(''),
}).strict();

const puckBlock = z.object({
  type: z.string().trim().min(1, 'wajib diisi').max(40, 'terlalu panjang'),
  props: z.record(z.string(), z.any()),
}).passthrough();

const puckContent = z.object({
  root: z.object({
    props: z.record(z.string(), z.any()).optional(),
  }).passthrough().optional(),
  content: z.array(puckBlock).max(100, 'terlalu banyak'),
}).passthrough();

export const postSchema = z.object({
  title: z.string().trim().min(1, 'wajib diisi').max(200, 'terlalu panjang'),
  slug: slugSchema,
  excerpt: z.string().trim().max(500, 'terlalu panjang').optional().default(''),
  date: dateSchema,
  paragraphs: z.array(z.string().max(20000, 'terlalu panjang')).max(100, 'terlalu banyak').optional().default([]),
  content: puckContent.optional(),
}).strict();

export const imageSchema = z.object({
  name: z.string().trim().min(1, 'wajib diisi').max(200, 'terlalu panjang'),
  path: z.string().trim().min(1, 'wajib diisi').max(500, 'terlalu panjang'),
}).strict();

export const pageQuerySchema = z.object({
  status: z.enum(['draft', 'published']).optional(),
}).strict();

export const projectSchema = pageSchema;

const navLink = z.object({
  label: z.string().trim().min(1, 'wajib diisi').max(80, 'terlalu panjang'),
  href: z.string().trim().min(1, 'wajib diisi').max(500, 'terlalu panjang'),
  iconName: z.string().trim().max(40, 'terlalu panjang').optional(),
}).strict();

const navGroup = z.discriminatedUnion('type', [
  z.object({
    key: z.string().trim().min(1, 'wajib diisi').max(80, 'terlalu panjang'),
    label: z.string().trim().min(1, 'wajib diisi').max(80, 'terlalu panjang'),
    type: z.literal('link'),
    href: z.string().trim().min(1, 'wajib diisi').max(500, 'terlalu panjang'),
    iconName: z.string().trim().max(40, 'terlalu panjang').optional(),
  }).strict(),
  z.object({
    key: z.string().trim().min(1, 'wajib diisi').max(80, 'terlalu panjang'),
    label: z.string().trim().min(1, 'wajib diisi').max(80, 'terlalu panjang'),
    type: z.literal('dropdown'),
    items: z.array(navLink).max(30, 'terlalu banyak'),
    iconName: z.string().trim().max(40, 'terlalu panjang').optional(),
  }).strict(),
]);

const footerColumn = z.object({
  id: z.string().trim().min(1, 'wajib diisi').max(80, 'terlalu panjang'),
  footer_title: z.string().trim().min(1, 'wajib diisi').max(80, 'terlalu panjang'),
  footer_children_item: z.array(z.object({
    footer_child_title: z.string().trim().min(1, 'wajib diisi').max(80, 'terlalu panjang'),
    footer_child_link: z.string().trim().min(1, 'wajib diisi').max(500, 'terlalu panjang'),
  }).strict()).max(30, 'terlalu banyak'),
}).strict();

const headerBlock = z.object({
  type: z.string().trim().min(1, 'wajib diisi').max(80, 'terlalu panjang'),
  props: z.record(z.string(), z.any()),
}).passthrough();

const socialLink = z.object({
  label: z.string().trim().min(1, 'wajib diisi').max(40, 'terlalu panjang'),
  url: z.string().trim().min(1, 'wajib diisi').max(500, 'terlalu panjang'),
  icon: z.enum(['website', 'github', 'twitter', 'email', 'linkedin', 'instagram', 'youtube']),
}).strict();

export const navSchema = z.object({
  menu: z.array(navGroup).max(20, 'terlalu banyak').optional(),
  footer: z.array(footerColumn).max(12, 'terlalu banyak').optional(),
  about: z.string().trim().max(400, 'terlalu panjang').optional(),
  social: z.array(socialLink).max(8, 'terlalu banyak').optional(),
  header: z.object({
    root: z.object({ props: z.record(z.string(), z.any()).optional() }).passthrough(),
    content: z.array(headerBlock).max(20, 'terlalu banyak'),
  }).passthrough().nullable().optional(),
}).strict();

export const emptyQuerySchema = z.object({}).strict();
export const idSchema = z.coerce.number().int().positive('id tidak valid');

export function check(schema, value) {
  const result = schema.safeParse(value);
  if (result.success) return { data: result.data };
  const flat = result.error.flatten();
  const error = { error: 'input tidak valid', fields: flat.fieldErrors };
  if (flat.formErrors.length) error.form = flat.formErrors;
  return { error };
}
