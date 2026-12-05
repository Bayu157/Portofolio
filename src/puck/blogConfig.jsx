import { cloneElement, isValidElement, useContext, useRef } from 'react';
import { useFrameFix } from './frameFix.js';
import { PageMotion } from './motion.jsx';
import ImageField from './ImageField.jsx';
import ImageArticle, { ArticleCoverScope } from '../component/blog/ArticleImage.jsx';
import ParagraphArticle from '../component/blog/ArticleParagraph.jsx';
import CodeSnapshot, { CODE_LANGUAGES } from '../component/blog/CodeSnapshot.jsx';
import { blogPageComponents } from './blogPageBlocks.jsx';
import { siteComponents } from './siteBlocks.jsx';
import { portfolioComponents } from './portfolioBlocks.jsx';
import { formatPostDate } from '../blog/posts.js';
import { hasPuckData } from '../cms/localStore.js';
import { useMediaUrl } from '../cms/useCms.js';


function DateField({ value, onChange }) {
  return (
    <input
      type="date"
      value={value || ''}
      onChange={(event) => onChange(event.target.value)}
      className="w-100 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700"
    />
  );
}

function CoverField({ value, onChange }) {
  return <ImageField value={value || ''} onChange={onChange} />;
}

function BlogParagraph({ paragraf }) {
  const text = String(paragraf || '');
  const published = useContext(PageMotion);
  if (!text.trim()) {
    if (published) return null;
    return <p className="mw-100 wrap-anywhere break-words text-base fw-normal leading-relaxed text-neutral-400 md-text-lg">Tulis paragraf di sini.</p>;
  }
  return <ParagraphArticle data={{ paragraf: text }} />;
}

function BlogCode({ filename, language, code }) {
  return <CodeSnapshot filename={filename} language={language} code={code} />;
}

function BlogImage({ image, alt, caption }) {
  const src = useMediaUrl(image);
  const published = useContext(PageMotion);
  if (!src) {
    if (published) return null;
    return (
      <div className="mb-8 d-flex h-48 w-100 align-items-center justify-content-center rounded-lg border border-dashed border-neutral-300 text-sm text-neutral-600 dark-border-white/15 dark-text-zinc-400">
        Pilih gambar
      </div>
    );
  }
  return <ImageArticle data={{ image: src, alt: alt || caption || 'Gambar tulisan', caption: caption || '' }} />;
}

function BlogList({ style, items }) {
  const rows = (Array.isArray(items) ? items : [])
    .map((item) => String(item?.text || '').trim())
    .filter(Boolean);
  const published = useContext(PageMotion);
  if (!rows.length) {
    if (published) return null;
    return <p className="my-6 text-base text-neutral-400 md-text-lg">Tambahkan butir daftar.</p>;
  }
  const numbered = style === 'number';
  const Tag = numbered ? 'ol' : 'ul';
  return (
    <Tag className={`min-w-0 mw-100 space-y-1.5 pl-6 text-base leading-relaxed wrap-anywhere break-words text-neutral-800 marker-text-neutral-500 dark-text-white dark-marker-text-white md-text-lg ${numbered ? 'list-decimal' : 'list-disc'}`}>
      {rows.map((text, index) => (
        <li key={`${index}-${text}`} className="min-w-0 wrap-anywhere break-words pl-1">{text}</li>
      ))}
    </Tag>
  );
}

function BlogCanvas({ title, date, children }) {
  const frame = useRef(null);
  useFrameFix(frame);
  const heading = title || 'Judul tulisan';
  return (
    <div ref={frame} className="bg-transparent px-5 pb-20 pt-2 text-neutral-900 dark-text-zinc-100 md-px-48 md-pb-12 md-pt-3">
      <article className="d-flex min-w-0 mw-100 flex-column overflow-x-clip">
        <h1 className="mw-100 wrap-anywhere break-words text-2xl fw-bold leading-tight tracking-tight text-neutral-950 dark-text-zinc-50 sm-text-3xl md-text-4xl">{heading}</h1>
        <div className="mt-5 border-b border-neutral-300 pb-5 dark-border-white/15">
          <p className="d-inline-flex align-items-center gap-1.5 text-xs text-uppercase tracking-tight text-neutral-800 dark-text-white sm-text-sm">
            <span className="material-symbols-outlined text-[16px]">calendar_month</span>
            {formatPostDate(date)}
          </p>
        </div>
        <div className="mt-8 d-flex flex-column gap-8">
          <ArticleCoverScope titles={[heading]}>
            {isValidElement(children)
              ? cloneElement(children, {
                className: [children.props.className, 'd-flex min-w-0 mw-100 flex-column gap-8'].filter(Boolean).join(' '),
                style: { ...children.props.style, height: 'auto' },
              })
              : children}
          </ArticleCoverScope>
        </div>
      </article>
    </div>
  );
}

const imageField = {
  type: 'custom',
  label: 'Gambar',
  render: ({ value, onChange }) => <ImageField value={value || ''} onChange={onChange} />,
};

export function postHasContent(post) {
  if (hasPuckData(post?.content)) return true;
  return Array.isArray(post?.paragraphs) && post.paragraphs.some((item) => String(item || '').trim());
}

function dummyBlocks(post) {
  const paragraphs = (post?.paragraphs || []).map((paragraf, index) => ({
    type: 'Paragraf',
    props: { id: `paragraf-${index + 1}`, paragraf },
  }));
  const snippets = (post?.snippets || []).map((snippet, index) => ({
    type: 'Kode',
    props: {
      id: `kode-${index + 1}`,
      filename: snippet.filename || '',
      language: snippet.language || 'jsx',
      code: snippet.code || '',
    },
  }));
  const images = (post?.images || []).map((image, index) => ({
    type: 'Gambar',
    props: {
      id: `gambar-${index + 1}`,
      image: image.src || image.image || '',
      alt: image.alt || '',
      caption: image.caption || '',
    },
  }));
  const lists = (post?.lists || []).map((list, index) => ({
    type: 'Daftar',
    props: {
      id: `daftar-${index + 1}`,
      style: list.style === 'number' ? 'number' : 'bullet',
      items: (list.items || []).map((item) => (
        typeof item === 'string' ? { text: item } : { text: item?.text || '' }
      )),
    },
  }));
  const extras = [...snippets, ...images, ...lists];
  if (!extras.length) return paragraphs;
  return [...paragraphs.slice(0, 1), ...extras, ...paragraphs.slice(1)];
}

export function postToPuck(post) {
  const stored = post?.content;
  const props = stored?.root?.props || {};
  if (stored && Array.isArray(stored.content)) {
    return {
      root: {
        props: {
          title: post.title || props.title || '',
          date: String(post.date || props.date || '').slice(0, 10),
          excerpt: post.excerpt || props.excerpt || '',
          cover: props.cover || post.cover || '',
        },
      },
      content: stored.content,
    };
  }
  return {
    root: {
      props: {
        title: post?.title || '',
        date: String(post?.date || '').slice(0, 10),
        excerpt: post?.excerpt || '',
        cover: post?.cover || '',
      },
    },
    content: dummyBlocks(post),
  };
}

export function puckToPost(data, post) {
  const props = data?.root?.props || {};
  const blocks = Array.isArray(data?.content) ? data.content : [];
  const paragraphs = blocks
    .filter((block) => block?.type === 'Paragraf')
    .map((block) => String(block.props?.paragraf || '').trim())
    .filter(Boolean);
  const title = String(props.title || post.title || '').trim();
  const date = String(props.date || post.date || '').slice(0, 10);
  const excerpt = String(props.excerpt || '').trim() || String(paragraphs[0] || '').slice(0, 500);
  return {
    title,
    slug: post.slug,
    excerpt,
    date,
    paragraphs,
    content: {
      root: { props: { title, date, excerpt, cover: props.cover || '' } },
      content: blocks,
    },
  };
}

export const blogPuckConfig = {
  root: {
    fields: {
      title: { type: 'text', label: 'Judul' },
      date: { type: 'custom', label: 'Tanggal', render: DateField },
      excerpt: { type: 'textarea', label: 'Ringkasan' },
      cover: { type: 'custom', label: 'Gambar sampul', render: CoverField },
    },
    defaultProps: {
      title: 'Judul tulisan',
      date: '',
      excerpt: '',
      cover: '',
    },
    render: BlogCanvas,
  },
  categories: {
    tulisan: {
      title: 'Tulisan',
      components: ['Paragraf', 'Gambar', 'Daftar', 'Kode'],
      defaultExpanded: true,
    },
  },
  components: {
    Paragraf: {
      label: 'Paragraf',
      fields: {
        paragraf: { type: 'textarea', label: 'Teks' },
      },
      defaultProps: { paragraf: '' },
      render: BlogParagraph,
    },
    Kode: {
      label: 'Cuplikan kode',
      fields: {
        filename: { type: 'text', label: 'Nama file' },
        language: {
          type: 'select',
          label: 'Bahasa',
          options: CODE_LANGUAGES,
        },
        code: { type: 'textarea', label: 'Kode' },
      },
      defaultProps: {
        filename: 'App.jsx',
        language: 'jsx',
        code: 'export default function App() {\n  return <h1>Halo</h1>;\n}',
      },
      render: BlogCode,
    },
    Daftar: {
      label: 'Daftar',
      fields: {
        style: {
          type: 'select',
          label: 'Jenis',
          options: [
            { label: 'Poin', value: 'bullet' },
            { label: 'Nomor', value: 'number' },
          ],
        },
        items: {
          type: 'array',
          label: 'Butir',
          arrayFields: {
            text: { type: 'text', label: 'Teks' },
          },
          defaultItemProps: { text: 'Butir baru' },
          getItemSummary: (item) => item.text || 'Butir',
        },
      },
      defaultProps: {
        style: 'bullet',
        items: [
          { text: 'Butir pertama' },
          { text: 'Butir kedua' },
          { text: 'Butir ketiga' },
        ],
      },
      render: BlogList,
    },
    Gambar: {
      label: 'Gambar',
      fields: {
        image: imageField,
        alt: { type: 'text', label: 'Teks alternatif' },
        caption: { type: 'text', label: 'Keterangan' },
      },
      defaultProps: { image: '', alt: '', caption: '' },
      render: BlogImage,
    },
    ...blogPageComponents,
    ...siteComponents,
    SiteFooter: portfolioComponents.SiteFooter,
  },
};
