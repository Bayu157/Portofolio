import { Link } from 'react-router-dom';
import { rememberBlogListScroll } from '../../blog/listScroll.js';
import { BLOG_COVER } from '../../blog/posts.js';
import { useMediaUrl } from '../../cms/useCms.js';

function Card({ article, basePath = 'blog' }) {
  const title = article?.title || '';
  const description = article?.description || article?.excerpt || '';
  const href = article?.slug ? `/${basePath}/${article.slug}` : '#';
  const raw = article?.cover || article?.image || BLOG_COVER;
  const resolved = useMediaUrl(raw);
  const imageSrc = resolved || (String(raw).startsWith('local:') ? BLOG_COVER : raw) || BLOG_COVER;
  if (!article) return null;

  return (
    <Link to={href} onClick={() => { if (basePath === 'blog') rememberBlogListScroll(); }} className="group d-flex h-32 w-100 align-items-center gap-4 rounded-none px-0 transition-colors active-bg-neutral-100 md-h-40 md-gap-6 md-rounded-lg dark-active-bg-white/5">
        <div className="position-relative h-24 w-32 min-h-24 min-w-32 flex-shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-200 dark-border-white/15 dark-bg-white/15 md-h-[7.5rem] md-min-h-[7.5rem] md-w-[180px] md-min-w-[180px]">
          <img src={imageSrc} alt={title || 'Tulisan'} className="position-absolute inset-0 d-block h-100 w-100 object-cover object-center" />
        </div>
        <div className="d-flex min-w-0 flex-fill flex-column justify-content-center gap-1">
          <h3 className="line-clamp-2 break-words pb-px text-sm fw-bold leading-snug text-neutral-950 transition-colors group-hover-text-neutral-600 md-text-base dark-text-white dark-group-hover-text-white">
            {title}
          </h3>
          {description ? (
            <p className="line-clamp-2 break-words pb-px text-xs leading-normal text-neutral-600 md-text-sm dark-text-white">{description}</p>
          ) : null}
          <div className="mt-1 d-flex align-items-center gap-3 text-[11px] fw-medium tracking-wider text-neutral-500 md-text-xs dark-text-white">
            {article.date ? (
              <span className="d-flex min-w-0 align-items-center gap-1.5 text-uppercase">
                <span className="material-symbols-outlined flex-shrink-0 text-[14px]">calendar_month</span>
                <span className="text-truncate">{article.date}</span>
              </span>
            ) : null}
            {article.views != null ? (
              <span className="d-flex flex-shrink-0 align-items-center gap-1 tabular-nums">
                <span className="material-symbols-outlined flex-shrink-0 text-[14px]">visibility</span>
                {Number(article.views || 0).toLocaleString('id-ID')}
              </span>
            ) : null}
          </div>
        </div>
    </Link>
  );
}

function ListCardSkeleton() {
  const bar = 'animate-pulse rounded bg-neutral-200 dark-bg-white/10';
  return (
    <div className="d-flex h-32 w-100 align-items-center gap-4 md-h-40 md-gap-6">
        <div className={`${bar} h-24 w-32 flex-shrink-0 rounded-lg md-h-[7.5rem] md-w-[180px]`} />
        <div className="d-flex min-w-0 flex-fill flex-column justify-content-center gap-1">
          <div className={`${bar} mb-1 h-5 w-11/12 md-h-6`} />
          <div className={`${bar} mb-1 h-5 w-2/3 md-h-6`} />
          <div className={`${bar} mb-1 h-3.5 w-100 md-h-5`} />
          <div className={`${bar} mb-1 h-3.5 w-4/5 md-h-5`} />
          <div className="d-flex align-items-center gap-3">
            <div className={`${bar} h-3 w-28`} />
            <div className={`${bar} h-3 w-10`} />
          </div>
        </div>
    </div>
  );
}

const listClass = 'mb-6 d-flex h-[48rem] flex-column divide-y divide-neutral-200 md-mb-2 md-h-[60rem] md-divide-y-0 dark-divide-white/10';

export function ListCard({ articles = [], isLoading = false, skeletonCount = 6, basePath = 'blog', emptyLabel = 'Tidak ada data ditemukan.' }) {
  if (isLoading) {
    return (
      <div className={listClass}>
        {Array.from({ length: skeletonCount }, (_, index) => (
          <ListCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (!articles.length) {
    if (!emptyLabel) return <div className={listClass} />;
    return <div className={`${listClass} align-items-center justify-content-center text-center text-sm text-neutral-700 dark-text-white`}>{emptyLabel}</div>;
  }

  return (
    <div className={listClass}>
      {articles.map((article, index) => (
        <Card key={article.id || article.slug || index} article={article} basePath={basePath} />
      ))}
    </div>
  );
}
