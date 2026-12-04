let savedScroll = null;
let scrollJob = 0;

function holdPageHeight(scroller) {
  const root = document.documentElement;
  const previousHtml = root.style.scrollBehavior;
  const previousBody = document.body.style.scrollBehavior;
  const previousMin = root.style.minHeight;
  root.style.minHeight = `${scroller.scrollHeight}px`;
  return () => {
    root.style.minHeight = previousMin;
    root.style.scrollBehavior = previousHtml;
    document.body.style.scrollBehavior = previousBody;
  };
}

export function scrollBlogTop() {
  const scroller = document.scrollingElement || document.documentElement;
  const start = scroller.scrollTop || 0;
  if (start <= 0) return;
  const job = ++scrollJob;
  const restore = holdPageHeight(scroller);
  const finish = () => {
    if (job !== scrollJob) return;
    restore();
  };
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    scroller.scrollTop = 0;
    finish();
    return;
  }
  const mobile = window.matchMedia('(max-width: 767px)').matches;
  if (mobile) {
    const root = document.documentElement;
    root.style.scrollBehavior = 'smooth';
    document.body.style.scrollBehavior = 'smooth';
    window.requestAnimationFrame(() => {
      if (job !== scrollJob) return;
      scroller.scrollTo({ top: 0, behavior: 'smooth' });
      const started = performance.now();
      const watch = () => {
        if (job !== scrollJob) return;
        if (scroller.scrollTop <= 1 || performance.now() - started > 700) finish();
        else window.requestAnimationFrame(watch);
      };
      window.requestAnimationFrame(watch);
    });
    return;
  }
  const root = document.documentElement;
  root.style.scrollBehavior = 'auto';
  document.body.style.scrollBehavior = 'auto';
  const duration = 380;
  const startTime = performance.now();
  const step = (now) => {
    if (job !== scrollJob) return;
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - (1 - progress) ** 3;
    scroller.scrollTop = start * (1 - eased);
    if (progress < 1) window.requestAnimationFrame(step);
    else finish();
  };
  window.requestAnimationFrame(step);
}


export function rememberBlogListScroll() {
  savedScroll = window.scrollY;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
}

export function peekBlogListScroll() {
  return savedScroll;
}

export function consumeBlogListScroll() {
  const value = savedScroll;
  savedScroll = null;
  return value;
}
