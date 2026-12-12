import { useEffect, useRef, useState } from 'react';

const MAX_SLIDES = 3;

function slideStride(scroller) {
  const slide = scroller.firstElementChild;
  if (!slide) return scroller.offsetWidth;
  const gap = parseFloat(getComputedStyle(scroller).columnGap) || 0;
  return slide.getBoundingClientRect().width + gap;
}

function slidesOf(scroller) {
  return [...scroller.children].filter((node) => node instanceof HTMLElement && node.offsetWidth > 8);
}

export function SnapDots({ rootRef }) {
  const [count, setCount] = useState(0);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    const scroller = root?.querySelector('.snap-row, .snap-list');
    if (!scroller) return undefined;

    const read = () => {
      const slides = slidesOf(scroller);
      const overflows = scroller.scrollWidth > scroller.clientWidth + 8;
      const step = slideStride(scroller);
      const index = step ? Math.round(scroller.scrollLeft / step) : 0;
      setCount(overflows ? slides.length : 0);
      setCurrent(Math.min(Math.max(index, 0), Math.max(slides.length - 1, 0)));
    };

    read();
    scroller.addEventListener('scroll', read, { passive: true });
    const observer = new MutationObserver(read);
    observer.observe(scroller, { childList: true });
    window.addEventListener('resize', read);
    return () => {
      scroller.removeEventListener('scroll', read);
      observer.disconnect();
      window.removeEventListener('resize', read);
    };
  }, [rootRef]);

  const goTo = (index) => {
    const scroller = rootRef.current?.querySelector('.snap-row, .snap-list');
    if (!scroller) return;
    scroller.scrollTo({ left: index * slideStride(scroller), behavior: 'smooth' });
  };

  if (count < 2) return null;

  return (
    <div className="mt-4 d-flex justify-content-center gap-2 d-md-none">
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          onClick={() => goTo(index)}
          aria-label={`Geser ke item ${index + 1}`}
          className={`cursor-pointer h-2 rounded-lg transition-[width,background-color] duration-300 ${current === index ? 'w-6 bg-neutral-900 dark-bg-zinc-100' : 'w-2 bg-neutral-300 dark-bg-white/25'}`}
        />
      ))}
    </div>
  );
}

export function SnapFrame({ children }) {
  const rootRef = useRef(null);
  return (
    <div ref={rootRef}>
      {children}
      <SnapDots rootRef={rootRef} />
    </div>
  );
}

export function MobileSnap({ items, renderItem }) {
  const slides = (items || []).slice(0, MAX_SLIDES);
  const [current, setCurrent] = useState(0);
  const scrollerRef = useRef(null);

  const onScroll = (event) => {
    const step = slideStride(event.currentTarget);
    if (!step) return;
    const next = Math.round(event.currentTarget.scrollLeft / step);
    setCurrent(Math.min(Math.max(next, 0), slides.length - 1));
  };

  const goTo = (index) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollTo({ left: index * slideStride(scroller), behavior: 'smooth' });
  };

  if (slides.length === 0) return null;

  return (
    <div className="d-md-none">
      <div
        ref={scrollerRef}
        onScroll={onScroll}
        className="d-flex flex-nowrap align-items-stretch gap-4 overflow-x-auto overflow-y-hidden scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((item, index) => (
          <div key={item.id || item.title || index} className="d-flex flex-column w-100 min-w-full flex-shrink-0 snap-start">
            {renderItem(item, index)}
          </div>
        ))}
      </div>
      {slides.length > 1 ? (
        <div className="mt-4 d-flex justify-content-center gap-2">
          {slides.map((item, index) => (
            <button
              key={item.id || item.title || index}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Geser ke item ${index + 1}`}
              className={`cursor-pointer h-2 rounded-lg transition-[width,background-color] duration-300 ${current === index ? 'w-6 bg-neutral-900 dark-bg-zinc-100' : 'w-2 bg-neutral-300'}`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
