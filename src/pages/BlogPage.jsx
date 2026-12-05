import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigationType, useSearchParams } from 'react-router-dom';
import ContentLayout from '../component/layout/ContentLayout.jsx';
import BlogDateFilter, { blogDateLabel } from '../component/blog/BlogDateFilter.jsx';
import { ListCard } from '../component/blog/ListCard.jsx';
import Pagination from '../component/blog/Pagination.jsx';
import { consumeBlogListScroll, peekBlogListScroll, rememberBlogListScroll, scrollBlogTop } from '../blog/listScroll.js';
import { listPosts } from '../cms/api.js';
import { useMediaUrl } from '../cms/useCms.js';
import {
  BLOG_COVER,
  formatPostDate,
  postMonth,
  postYear,
  posts,
} from '../blog/posts.js';

const PER_PAGE = 6;

function BlogHeroSkeleton() {
  return (
    <div className="position-relative h-58 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-200 dark-border-white/10 dark-bg-white/10 md-h-94" aria-hidden="true">
      <div className="position-absolute inset-x-0 bottom-0 d-flex flex-column gap-2 p-5 sm-p-8">
        <div className="h-3 w-32 animate-pulse rounded bg-white/70 dark-bg-white/15" />
        <div className="h-6 w-4/5 max-w-3xl animate-pulse rounded bg-white/80 dark-bg-white/20 sm-h-8" />
        <div className="h-6 w-1/2 max-w-xl animate-pulse rounded bg-white/80 dark-bg-white/20 sm-h-8" />
      </div>
    </div>
  );
}

function MobileFilterSkeleton() {
  return (
    <div className="mb-4 d-flex align-items-center gap-2 d-lg-none" aria-hidden="true">
      <div className="h-[42px] min-w-0 flex-fill animate-pulse rounded-lg bg-neutral-200 dark-bg-white/10" />
      <div className="h-11 w-11 flex-shrink-0 animate-pulse rounded-lg bg-neutral-200 dark-bg-white/10" />
    </div>
  );
}

function PaginationSkeleton() {
  return (
    <div className="mt-2 d-flex align-items-center justify-content-center gap-1.5 px-1 pb-8 md-mt-4" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="h-9 w-9 animate-pulse rounded-lg bg-neutral-200 dark-bg-white/10" />
      ))}
    </div>
  );
}

export function BlogHero({ post }) {
  const raw = post?.cover || post?.image || BLOG_COVER;
  const resolved = useMediaUrl(raw);
  const imageSrc = resolved || (String(raw).startsWith('local:') ? BLOG_COVER : raw) || BLOG_COVER;
  if (!post) return null;

  return (
    <Link to={`/blog/${post.slug}`} onClick={rememberBlogListScroll} className="position-relative d-block h-58 md-h-94 overflow-hidden rounded-lg border border-white/10 bg-[#161616] ">
      {imageSrc ? <img src={imageSrc} alt="" className="h-100 w-100 object-cover" /> : null}
      <div className="position-absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
      <div className="position-absolute inset-x-0 bottom-0 d-flex flex-column gap-2 p-5 sm-p-8">
        <p className="text-xs fw-medium text-uppercase tracking-[0.16em] text-white">{formatPostDate(post.date)}</p>
        <h2 className="max-w-3xl text-xl fw-bold leading-tight text-white sm-text-3xl">{post.title}</h2>
      </div>
    </Link>
  );
}

export function FilterFields({ search, year, months, onApply, onReset, showSearch = true }) {
  const [draftSearch, setDraftSearch] = useState(search);
  const [draftYear, setDraftYear] = useState(year);
  const [draftMonths, setDraftMonths] = useState(months);
  const [dateOpen, setDateOpen] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    onApply({ search: showSearch ? draftSearch : search, year: draftYear, months: draftMonths });
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      {showSearch ? (
        <div>
          <label className="mb-1.5 d-block text-xs fw-semibold text-uppercase tracking-wider text-neutral-800 dark-text-white" htmlFor="blog-search">Cari tulisan</label>
          <div className="position-relative">
            <span className="material-symbols-outlined pe-none position-absolute left-2.5 top-1/2 -translate-y-1/2 text-[18px] text-neutral-800 dark-text-white">search</span>
            <input id="blog-search" value={draftSearch} onChange={(event) => setDraftSearch(event.target.value)} placeholder="Cari tulisan" className="w-100 rounded-lg border border-neutral-300 bg-white py-2.5 pl-9 pr-3 text-sm text-neutral-900 outline-none placeholder-text-neutral-400 focus-border-neutral-900 dark-border-white/15 dark-bg-zinc-950 dark-text-white dark-placeholder-text-zinc-500 dark-focus-border-zinc-200" />
          </div>
        </div>
      ) : null}
      <div>
        <span className="mb-1.5 d-block text-xs fw-semibold text-uppercase tracking-wider text-neutral-800 dark-text-white">Filter tanggal</span>
        <button type="button" onClick={() => setDateOpen(true)} className="cursor-pointer d-flex w-100 align-items-center justify-content-between rounded-lg border border-neutral-300 dark-border-white/15 bg-white dark-bg-zinc-900 px-3 py-2.5 text-start text-sm text-neutral-900 dark-text-white">
          <span className="d-inline-flex min-w-0 align-items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-neutral-800 dark-text-white">calendar_today</span>
            <span className="text-truncate">{blogDateLabel(draftYear, draftMonths)}</span>
          </span>
          <span className="material-symbols-outlined text-[18px] text-neutral-800 dark-text-white">expand_more</span>
        </button>
      </div>
      <div className="d-flex gap-2">
        <button
          type="button"
          onClick={() => {
            setDraftSearch('');
            setDraftYear('');
            setDraftMonths([]);
            onReset();
          }}
          className="cursor-pointer flex-fill rounded-lg border border-neutral-300 dark-border-white/15 bg-white dark-bg-zinc-900 px-3 py-2.5 text-sm fw-medium text-neutral-800 dark-text-white hover-bg-neutral-100 dark-hover-bg-white/10"
        >
          Reset
        </button>
        <button type="submit" className="cursor-pointer flex-fill rounded-lg bg-neutral-900 dark-bg-zinc-100 px-3 py-2.5 text-sm fw-medium text-white dark-text-zinc-950 hover-bg-neutral-800 dark-hover-bg-zinc-200">Terapkan</button>
      </div>
      <BlogDateFilter
        open={dateOpen}
        year={draftYear}
        months={draftMonths}
        onClose={() => setDateOpen(false)}
        onApply={(nextYear, nextMonths) => {
          setDraftYear(nextYear);
          setDraftMonths(nextMonths);
        }}
        onReset={() => {
          setDraftYear('');
          setDraftMonths([]);
          onApply({ search: showSearch ? draftSearch : search, year: '', months: [] });
        }}
      />
    </form>
  );
}

export function MobileFilterBar({ search, year, months, onSearch, onApply }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(search);
  const active = Boolean(year);

  useEffect(() => {
    setDraft(search);
  }, [search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (draft !== search) onSearch(draft);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [draft, search, onSearch]);

  return (
    <>
      <div className="mb-2 md-mb-4 d-flex align-items-center gap-2 d-lg-none">
        <div className="position-relative min-w-0 flex-fill">
          <span className="material-symbols-outlined pe-none position-absolute left-2.5 top-1/2 -translate-y-1/2 text-[18px] text-neutral-800 dark-text-white">search</span>
          <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Cari tulisan" className="w-100 rounded-lg border border-neutral-300 bg-white py-2.5 pl-9 pr-3 text-sm text-neutral-900 outline-none placeholder-text-neutral-400 focus-border-neutral-900 dark-border-white/15 dark-bg-zinc-950 dark-text-white dark-placeholder-text-zinc-500 dark-focus-border-zinc-200" />
        </div>
        <button type="button" onClick={() => setOpen(true)} aria-label="Buka filter" className="cursor-pointer position-relative d-flex h-11 w-11 flex-shrink-0 align-items-center justify-content-center rounded-lg border border-neutral-300 dark-border-white/15 bg-white dark-bg-zinc-900 text-neutral-900 dark-text-white">
          <span className="material-symbols-outlined text-[20px]">filter_alt</span>
          {active ? <span className="position-absolute right-2 top-2 h-2 w-2 rounded-lg bg-neutral-900 dark-bg-zinc-100" /> : null}
        </button>
      </div>
      <BlogDateFilter
        open={open}
        year={year}
        months={months}
        onClose={() => setOpen(false)}
        onApply={(nextYear, nextMonths) => onApply({ year: nextYear, months: nextMonths })}
        onReset={() => onApply({ year: '', months: [] })}
      />
    </>
  );
}

function DesktopFilterSkeleton() {
  const bar = 'animate-pulse rounded bg-neutral-200 dark-bg-white/10';
  const field = 'animate-pulse rounded-lg bg-neutral-200 dark-bg-white/10';
  return (
    <div className="card-surface overflow-hidden rounded-lg" aria-hidden="true">
      <div className="d-flex align-items-center gap-2 border-b border-neutral-200 px-5 py-4 dark-border-white/10">
        <div className={`${bar} h-5 w-5`} />
        <div className={`${bar} h-3.5 w-24`} />
      </div>
      <div className="space-y-5 p-5">
        <div>
          <div className={`${bar} mb-1.5 h-3 w-20`} />
          <div className={`${field} h-[42px] w-100`} />
        </div>
        <div>
          <div className={`${bar} mb-1.5 h-3 w-24`} />
          <div className={`${field} h-[42px] w-100`} />
        </div>
        <div className="d-flex gap-2">
          <div className={`${field} h-[42px] flex-fill`} />
          <div className="h-[42px] flex-fill animate-pulse rounded-lg bg-neutral-300 dark-bg-white/20" />
        </div>
      </div>
    </div>
  );
}

function BlogList() {
  const navigationType = useNavigationType();
  const restoreTop = useRef(undefined);
  if (restoreTop.current === undefined) {
    restoreTop.current = navigationType === 'POP' ? peekBlogListScroll() : null;
  }
  const [params, setParams] = useSearchParams();
  const source = posts;
  const ready = true;
  const search = params.get('search') || '';
  const year = params.get('year') || '';
  const months = useMemo(() => (
    (params.get('months') || '').split(',').map((item) => Number(item)).filter((item) => item >= 1 && item <= 12)
  ), [params]);
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [heroPost, setHeroPost] = useState(source[0]);

  useEffect(() => {
    let stop = false;
    listPosts().then((rows) => {
      if (stop) return;
      const main = rows.find((post) => post.featured) || rows[0];
      if (main) setHeroPost({ ...main, date: String(main.date || '').slice(0, 10) });
    }).catch(() => {});
    return () => { stop = true; };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return source.filter((post) => {
      const haystack = `${post.title} ${post.excerpt}`.toLowerCase();
      if (query && !haystack.includes(query)) return false;
      if (year && postYear(post.date) !== year) return false;
      if (months.length && !months.includes(Number(postMonth(post.date)))) return false;
      return true;
    });
  }, [search, year, months, source]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE).map((post) => ({
    ...post,
    description: post.excerpt,
    image: post.cover || post.image || BLOG_COVER,
    date: formatPostDate(post.date),
  }));

  const writeParams = (next) => {
    const value = new URLSearchParams();
    if (next.search) value.set('search', next.search);
    if (next.year) value.set('year', next.year);
    if (next.months?.length) value.set('months', next.months.join(','));
    if (next.page > 1) value.set('page', String(next.page));
    setParams(value);
  };

  const changePage = (nextPage) => {
    if (nextPage === currentPage) return;
    writeParams({ search, year, months, page: nextPage });
    scrollBlogTop();
  };

  const [listLoading, setListLoading] = useState(restoreTop.current == null);
  const listKey = `${search}|${year}|${months.join(',')}|${currentPage}`;
  const listBusy = !ready || listLoading;
  const skipSkeleton = useRef(restoreTop.current != null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const previousBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    const saved = consumeBlogListScroll();
    const top = navigationType === 'POP' ? saved : null;
    const jump = () => {
      if (top == null) return;
      window.scrollTo({ top, left: 0, behavior: 'instant' });
    };
    jump();
    const frame = window.requestAnimationFrame(() => {
      jump();
      root.style.scrollBehavior = previousBehavior;
      if ('scrollRestoration' in history) history.scrollRestoration = 'auto';
    });
    return () => {
      window.cancelAnimationFrame(frame);
      root.style.scrollBehavior = previousBehavior;
    };
  }, [navigationType]);

  useEffect(() => {
    if (skipSkeleton.current) {
      skipSkeleton.current = false;
      return;
    }
    setListLoading(true);
    const timer = window.setTimeout(() => setListLoading(false), 450);
    return () => window.clearTimeout(timer);
  }, [listKey]);

  return (
    <div className="d-flex flex-column gap-4 pt-8 pb-8 md-pt-10">
      {listBusy ? <BlogHeroSkeleton /> : <BlogHero post={heroPost} />}
      <div className="d-flex flex-column gap-8 text-neutral-900 dark-text-white flex-lg-row">
        <div className="min-w-0 flex-fill">
          {listBusy ? <MobileFilterSkeleton /> : source.length > 0 ? (
            <MobileFilterBar
              search={search}
              year={year}
              months={months}
              onSearch={(value) => writeParams({ search: value, year, months, page: 1 })}
              onApply={(next) => writeParams({ search, ...next, page: 1 })}
            />
          ) : null}
          <ListCard articles={visible} basePath="blog" isLoading={listBusy} skeletonCount={PER_PAGE} emptyLabel={source.length === 0 ? '' : 'Tidak ada data ditemukan.'} />
          {listBusy ? <PaginationSkeleton /> : source.length > 0 ? <Pagination currentPage={currentPage} setCurrentPage={changePage} totalPages={totalPages} visiblePages={3} /> : null}
        </div>
        {listBusy || source.length > 0 ? (
          <aside className="d-none w-72 flex-shrink-0 align-self-start d-lg-block">
            {listBusy ? <DesktopFilterSkeleton /> : (
              <div className="card-surface overflow-hidden rounded-lg">
                <div className="d-flex align-items-center gap-2 border-b border-neutral-200 dark-border-white/10 px-5 py-4">
                  <span className="material-symbols-outlined text-[20px] text-neutral-800 dark-text-white">filter_alt</span>
                  <h2 className="text-sm fw-bold text-uppercase tracking-wider text-neutral-900 dark-text-white">Filter Blog</h2>
                </div>
                <div className="p-5">
                  <FilterFields
                    key={`${search}|${year}|${months.join(',')}`}
                    search={search}
                    year={year}
                    months={months}
                    onApply={(next) => writeParams({ ...next, page: 1 })}
                    onReset={() => writeParams({ search: '', year: '', months: [], page: 1 })}
                  />
                </div>
              </div>
            )}
          </aside>
        ) : null}
      </div>
    </div>
  );
}

export default function BlogPage() {
  return (
    <ContentLayout withAside={false} paddingClass="px-5 md-px-48">
      <BlogList />
    </ContentLayout>
  );
}
