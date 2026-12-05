import { useEffect, useRef, useState } from 'react';
import photo2 from '../../assets/images (1).jfif';
import photo3 from '../../assets/images (2).jfif';
import photo4 from '../../assets/images (3).jfif';
import photo5 from '../../assets/images (4).jfif';
import SectionHeading from './SectionHeading.jsx';

const PHOTOS = [photo2, photo3, photo4, photo5];

export default function GalleryCarousel({ index = '01', title = 'Gallery' }) {
  const drag = useRef({ x: 0, dx: 0, active: false });
  const [current, setCurrent] = useState(0);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [paused, setPaused] = useState(false);
  const count = PHOTOS.length;

  const go = (next) => {
    setCurrent(((next % count) + count) % count);
  };

  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer = 0;
    const start = () => {
      window.clearInterval(timer);
      if (!query.matches || reduced.matches || paused) return;
      timer = window.setInterval(() => {
        setCurrent((value) => (value + 1) % count);
      }, 4000);
    };
    start();
    query.addEventListener('change', start);
    return () => {
      window.clearInterval(timer);
      query.removeEventListener('change', start);
    };
  }, [paused, count]);

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' || event.target.closest('button')) return;
    drag.current = { x: event.clientX, dx: 0, active: true };
    setDragging(true);
    setPaused(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event) => {
    if (!drag.current.active) return;
    const dx = event.clientX - drag.current.x;
    drag.current.dx = dx;
    setOffset(dx);
  };

  const finishDrag = () => {
    if (!drag.current.active) return;
    const dx = drag.current.dx;
    drag.current.active = false;
    setOffset(0);
    setDragging(false);
    setPaused(false);
    if (dx <= -40) setCurrent((value) => (value + 1) % count);
    else if (dx >= 40) setCurrent((value) => (value - 1 + count) % count);
  };

  return (
    <section id="gallery" className="w-100 scroll-mt-20">
      <SectionHeading index={index} eyebrow={title} />

      <div
        className="group position-relative touch-pan-y overflow-hidden rounded-xl border border-neutral-200 dark-border-white/10 bg-neutral-100 dark-bg-white/10"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        <div
          className={`d-flex w-100 ${dragging ? '' : 'transition-transform duration-200 ease-out motion-reduce-transition-none'}`}
          style={{ transform: `translate3d(calc(-${current * 100}% + ${offset}px), 0, 0)` }}
        >
          {PHOTOS.map((src, photoIndex) => (
            <figure key={src} className="position-relative h-64 w-100 flex-shrink-0 sm-h-80 md-h-[36rem]">
              <img
                src={src}
                alt=""
                draggable={false}
                loading={photoIndex < 2 ? 'eager' : 'lazy'}
                decoding="async"
                className="pe-none h-100 w-100 object-cover"
              />
            </figure>
          ))}
        </div>

        <div className="pe-none position-absolute inset-x-0 bottom-3 d-flex justify-content-end px-3">
          <div className="pe-auto position-relative z-10 d-flex align-items-center gap-2 rounded-lg bg-black/35 px-2 py-1.5 backdrop-blur-sm">
            <span className="font-mono text-[11px] text-white/80">
              {String(current + 1).padStart(2, '0')}
            </span>
            <div className="d-flex align-items-center">
              {PHOTOS.map((src, photoIndex) => (
                <button
                  key={src}
                  type="button"
                  aria-label={`Foto ${photoIndex + 1}`}
                  aria-current={photoIndex === current ? 'true' : undefined}
                  onClick={() => go(photoIndex)}
                  className="cursor-pointer d-flex h-6 align-items-center px-1"
                >
                  <span className={`d-block h-1.5 rounded-lg ${photoIndex === current ? 'w-5 bg-white' : 'w-1.5 bg-white/45'}`} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-label="Foto sebelumnya"
          onClick={() => go(current - 1)}
          className="cursor-pointer position-absolute left-3 top-1/2 z-10 d-none h-9 w-9 -translate-y-1/2 align-items-center justify-content-center rounded-lg bg-white/90 dark-bg-zinc-800/90 text-neutral-900 dark-text-zinc-100 opacity-0 shadow-sm transition-opacity duration-200 pe-none group-hover-pointer-events-auto group-hover-opacity-100 d-md-flex"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        </button>
        <button
          type="button"
          aria-label="Foto berikutnya"
          onClick={() => go(current + 1)}
          className="cursor-pointer position-absolute right-3 top-1/2 z-10 d-none h-9 w-9 -translate-y-1/2 align-items-center justify-content-center rounded-lg bg-white/90 dark-bg-zinc-800/90 text-neutral-900 dark-text-zinc-100 opacity-0 shadow-sm transition-opacity duration-200 pe-none group-hover-pointer-events-auto group-hover-opacity-100 d-md-flex"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
        </button>
      </div>
    </section>
  );
}
