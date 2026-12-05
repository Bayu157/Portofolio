import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DropZone } from '@puckeditor/core';
import { ListCard } from '../component/blog/ListCard.jsx';
import Pagination from '../component/blog/Pagination.jsx';
import { listPosts } from '../cms/api.js';
import { scrollBlogTop } from '../blog/listScroll.js';
import { BLOG_COVER, formatPostDate, postMonth, postYear, posts } from '../blog/posts.js';
import { BlogHero, FilterFields, MobileFilterBar } from '../pages/BlogPage.jsx';
import { Motion } from './motion.jsx';

const BlogState = createContext(null);
const PER_PAGE = 6;

function cardsOf(items) {
  return items.map((post) => ({
    ...post,
    description: post.excerpt || post.description || '',
    image: post.cover || post.image || BLOG_COVER,
    date: formatPostDate(post.date),
  }));
}

function BlogProvider({ children }) {
  const [rows, setRows] = useState(posts);
  const [search, setSearch] = useState('');
  const [year, setYear] = useState('');
  const [months, setMonths] = useState([]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let stop = false;
    listPosts()
      .then((next) => {
        if (!stop && Array.isArray(next) && next.length) setRows(next);
      })
      .catch(() => {});
    return () => {
      stop = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((post) => {
      const haystack = `${post.title} ${post.excerpt || ''}`.toLowerCase();
      if (query && !haystack.includes(query)) return false;
      if (year && String(postYear(post.date)) !== String(year)) return false;
      if (months.length && !months.includes(Number(postMonth(post.date)))) return false;
      return true;
    });
  }, [rows, search, year, months]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const value = {
    search,
    year,
    months,
    page: current,
    totalPages,
    featured: rows.find((post) => post.featured) || rows[0] || null,
    visible: filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE),
    setSearch: (next) => {
      setSearch(next);
      setPage(1);
    },
    setDate: (next) => {
      setYear(next?.year || '');
      setMonths(next?.months || []);
      setPage(1);
    },
    setPage,
    reset: () => {
      setSearch('');
      setYear('');
      setMonths([]);
      setPage(1);
    },
  };
  return <BlogState.Provider value={value}>{children}</BlogState.Provider>;
}

function BlogFilterPanel() {
  const blog = useContext(BlogState);
  const [search, setSearch] = useState('');
  const [year, setYear] = useState('');
  const [months, setMonths] = useState([]);
  const currentSearch = blog ? blog.search : search;
  const currentYear = blog ? blog.year : year;
  const currentMonths = blog ? blog.months : months;

  return (
    <div className="card-surface overflow-hidden rounded-lg">
      <div className="d-flex align-items-center gap-2 border-b border-neutral-200 px-5 py-4 dark-border-white/10">
        <span className="material-symbols-outlined text-[20px] text-neutral-800 dark-text-zinc-200">filter_alt</span>
        <h2 className="text-sm fw-bold text-uppercase tracking-wider text-neutral-900 dark-text-zinc-100">Filter Blog</h2>
      </div>
      <div className="p-5">
        <FilterFields
          search={currentSearch}
          year={currentYear}
          months={currentMonths}
          onApply={(next) => {
            if (blog) {
              blog.setSearch(next.search || '');
              blog.setDate(next);
              return;
            }
            setSearch(next.search || '');
            setYear(next.year || '');
            setMonths(next.months || []);
          }}
          onReset={() => {
            if (blog) {
              blog.reset();
              return;
            }
            setSearch('');
            setYear('');
            setMonths([]);
          }}
        />
      </div>
    </div>
  );
}

function BlogMobileFilterBlock() {
  const blog = useContext(BlogState);
  const [search, setSearch] = useState('');
  const [year, setYear] = useState('');
  const [months, setMonths] = useState([]);
  return (
    <MobileFilterBar
      search={blog ? blog.search : search}
      year={blog ? blog.year : year}
      months={blog ? blog.months : months}
      onSearch={(value) => (blog ? blog.setSearch(value) : setSearch(value))}
      onApply={(next) => (blog ? blog.setDate(next) : (setYear(next.year || ''), setMonths(next.months || [])))}
    />
  );
}

function BlogListBlock({ count = 6 }) {
  const blog = useContext(BlogState);
  const total = Math.max(1, Number(count) || PER_PAGE);
  const source = blog ? blog.visible : posts.slice(0, total);
  return <ListCard articles={cardsOf(source)} basePath="blog" emptyLabel={source.length ? '' : 'Tidak ada data ditemukan.'} />;
}

function BlogPaginationBlock({ totalPages = 2 }) {
  const blog = useContext(BlogState);
  const [page, setPage] = useState(1);
  const total = blog ? blog.totalPages : Math.max(1, Number(totalPages) || 1);
  const current = blog ? blog.page : Math.min(page, total);
  const changePage = (next) => {
    if (next === current) return;
    (blog ? blog.setPage : setPage)(next);
    scrollBlogTop();
  };
  return (
    <Pagination
      currentPage={current}
      setCurrentPage={changePage}
      totalPages={total}
      visiblePages={3}
    />
  );
}

function BlogFrame() {
  return (
    <BlogProvider>
    <div className="d-flex flex-column gap-4 pb-8 pt-2 md-pt-4">
      <Motion>
        <DropZone zone="hero" allow={['HeroBlog']} style={{ height: 'auto' }} minEmptyHeight="180px" />
      </Motion>
      <div className="d-flex flex-column gap-8 flex-lg-row">
        <Motion delay={80} className="min-w-0 flex-fill">
          <DropZone zone="daftar" allow={['CariBlog', 'DaftarTulisan', 'PaginasiBlog']} className="d-flex flex-column gap-6" style={{ height: 'auto' }} minEmptyHeight="240px" />
        </Motion>
        <aside className="d-none w-72 flex-shrink-0 align-self-start d-lg-block">
          <DropZone zone="filter" allow={['FilterBlog']} style={{ height: 'auto' }} minEmptyHeight="160px" />
        </aside>
      </div>
    </div>
    </BlogProvider>
  );
}

export const blogPageComponents = {
  BingkaiBlog: {
    label: 'Kerangka blog',
    fields: {},
    defaultProps: {},
    render: BlogFrame,
  },
  HeroBlog: {
    label: 'Hero blog',
    fields: {
      title: { type: 'text', label: 'Judul' },
      date: { type: 'text', label: 'Tanggal' },
      slug: { type: 'text', label: 'Slug' },
    },
    defaultProps: {
      title: posts[0]?.title || 'Judul tulisan',
      date: posts[0]?.date || '',
      slug: posts[0]?.slug || '',
    },
    render: BlogHeroBlock,
  },
  FilterBlog: {
    label: 'Filter blog',
    fields: {},
    defaultProps: {},
    render: BlogFilterPanel,
  },
  CariBlog: {
    label: 'Cari blog',
    fields: {},
    defaultProps: {},
    render: BlogMobileFilterBlock,
  },
  DaftarTulisan: {
    label: 'Daftar tulisan',
    fields: {
      count: { type: 'number', label: 'Jumlah kartu', min: 1, max: 12 },
    },
    defaultProps: { count: 6 },
    render: BlogListBlock,
  },
  PaginasiBlog: {
    label: 'Paginasi blog',
    fields: {
      totalPages: { type: 'number', label: 'Jumlah halaman', min: 1, max: 20 },
    },
    defaultProps: { totalPages: 2 },
    render: BlogPaginationBlock,
  },
};

function BlogHeroBlock({ title, date, slug }) {
  const blog = useContext(BlogState);
  const featured = blog?.featured;
  const post = featured
    ? { title: featured.title, date: String(featured.date || '').slice(0, 10), slug: featured.slug, cover: featured.cover || featured.image || '' }
    : { title, date, slug };
  return <BlogHero post={post} />;
}

export const blogPageComponentNames = ['BingkaiBlog', 'HeroBlog', 'CariBlog', 'FilterBlog', 'DaftarTulisan', 'PaginasiBlog'];
