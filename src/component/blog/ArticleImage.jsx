import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const CoverScopeContext = createContext(null);

function normalizeText(value) {
  return String(value || '').replace(/\s+/g, ' ').trim().toLowerCase();
}

export function ArticleCoverScope({ title = '', titles = [], children }) {
  const count = useRef(0);
  count.current = 0;
  const allTitles = [title, ...(Array.isArray(titles) ? titles : [])].filter(Boolean);
  const value = useMemo(
    () => ({
      titles: allTitles,
      register() {
        count.current += 1;
        return count.current;
      },
    }),
    [allTitles.join('\u0001')],
  );
  return <CoverScopeContext.Provider value={value}>{children}</CoverScopeContext.Provider>;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function ImageZoom({ src, alt, onClose, mobileOnly = true, zClass = 'z-[80]', zIndex }) {
  const frameRef = useRef(null);
  const imageRef = useRef(null);
  const scaleRef = useRef(1);
  const offsetRef = useRef({ x: 0, y: 0 });
  const pointers = useRef(new Map());
  const gesture = useRef(null);
  const moved = useRef(false);
  const lastTap = useRef(0);
  const onCloseRef = useRef(onClose);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  onCloseRef.current = onClose;

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    let closedByPop = false;
    let pushed = false;
    if (!window.history.state?.__imageZoomModal) {
      window.history.pushState({ ...(window.history.state || {}), __imageZoomModal: true }, '', window.location.href);
      pushed = true;
    }
    const onPop = () => {
      if (!window.history.state?.__imageZoomModal) {
        closedByPop = true;
        onCloseRef.current();
      }
    };
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.stopImmediatePropagation?.();
        onCloseRef.current();
      }
    };
    const media = window.matchMedia('(min-width: 768px)');
    const onMedia = () => {
      if (mobileOnly && media.matches) onCloseRef.current();
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('keydown', onKey, true);
    media.addEventListener('change', onMedia);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('keydown', onKey, true);
      media.removeEventListener('change', onMedia);
      if (pushed && !closedByPop && window.history.state?.__imageZoomModal) {
        window.history.back();
      }
    };
  }, [mobileOnly]);

  const limitOffset = (next, nextScale) => {
    const frame = frameRef.current?.getBoundingClientRect();
    const image = imageRef.current?.getBoundingClientRect();
    if (!frame || !image || nextScale <= 1) return { x: 0, y: 0 };
    const baseW = image.width / (scaleRef.current || 1);
    const baseH = image.height / (scaleRef.current || 1);
    const maxX = Math.max(0, (baseW * nextScale - frame.width) / 2);
    const maxY = Math.max(0, (baseH * nextScale - frame.height) / 2);
    return {
      x: clamp(next.x, -maxX, maxX),
      y: clamp(next.y, -maxY, maxY),
    };
  };

  const applyZoom = (nextScale, nextOffset = offsetRef.current) => {
    const value = clamp(nextScale, MIN_SCALE, MAX_SCALE);
    const limited = limitOffset(nextOffset, value);
    scaleRef.current = value;
    offsetRef.current = limited;
    setScale(value);
    setOffset(limited);
  };

  const onPointerDown = (event) => {
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDragging(true);
    moved.current = false;
    const points = [...pointers.current.values()];
    if (points.length >= 2) {
      gesture.current = {
        type: 'pinch',
        dist: Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y),
        scale: scaleRef.current,
      };
      return;
    }
    gesture.current = {
      type: 'pan',
      x: event.clientX,
      y: event.clientY,
      ox: offsetRef.current.x,
      oy: offsetRef.current.y,
    };
  };

  const onPointerMove = (event) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const points = [...pointers.current.values()];
    if (points.length >= 2 && gesture.current?.type === 'pinch') {
      const dist = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
      if (Math.abs(dist - gesture.current.dist) > 8) moved.current = true;
      applyZoom(gesture.current.scale * (dist / gesture.current.dist), offsetRef.current);
      return;
    }
    if (gesture.current?.type !== 'pan' || scaleRef.current <= 1) return;
    const dx = event.clientX - gesture.current.x;
    const dy = event.clientY - gesture.current.y;
    if (Math.hypot(dx, dy) > 6) moved.current = true;
    applyZoom(scaleRef.current, { x: gesture.current.ox + dx, y: gesture.current.oy + dy });
  };

  const onPointerUp = (event) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size >= 2) return;
    if (pointers.current.size === 1) {
      const [point] = pointers.current.values();
      gesture.current = {
        type: 'pan',
        x: point.x,
        y: point.y,
        ox: offsetRef.current.x,
        oy: offsetRef.current.y,
      };
      return;
    }
    const tapped = !moved.current;
    const now = Date.now();
    if (tapped && now - lastTap.current < 280) {
      applyZoom(scaleRef.current > 1 ? 1 : 2);
      lastTap.current = 0;
    } else if (tapped) {
      lastTap.current = now;
    }
    gesture.current = null;
    setDragging(false);
  };

  return createPortal(
    <div
      className={`position-fixed inset-0 ${zClass} bg-black ${mobileOnly ? 'd-md-none' : ''}`}
      style={zIndex != null ? { zIndex } : undefined}
      role="dialog"
      aria-modal="true"
      aria-label="Gambar"
    >
      <div className="position-absolute inset-x-0 top-0 z-10 d-flex align-items-center justify-content-between px-3 py-3">
        <button type="button" onClick={onClose} aria-label="Tutup gambar" className="cursor-pointer d-flex h-10 w-10 align-items-center justify-content-center rounded-lg bg-white/15 text-white">
          <span className="material-symbols-outlined">close</span>
        </button>
        <div className="d-flex align-items-center gap-1 rounded-lg bg-white/15 p-1">
          <button type="button" onClick={() => applyZoom(scaleRef.current - 0.5)} disabled={scale <= MIN_SCALE} aria-label="Perkecil" className="cursor-pointer d-flex h-10 w-10 align-items-center justify-content-center rounded-lg text-white disabled-opacity-40">
            <span className="material-symbols-outlined">remove</span>
          </button>
          <span className="min-w-12 text-center text-xs fw-medium text-white">{Math.round(scale * 100)}%</span>
          <button type="button" onClick={() => applyZoom(scaleRef.current + 0.5)} disabled={scale >= MAX_SCALE} aria-label="Perbesar" className="cursor-pointer d-flex h-10 w-10 align-items-center justify-content-center rounded-lg text-white disabled-opacity-40">
            <span className="material-symbols-outlined">add</span>
          </button>
        </div>
      </div>
      <div
        ref={frameRef}
        className="d-flex h-100 w-100 align-items-center justify-content-center overflow-hidden touch-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <img
          ref={imageRef}
          src={src}
          alt={alt}
          draggable={false}
          className="max-h-[82%] max-w-[94%] user-select-none object-contain"
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
            transition: dragging ? 'none' : 'transform 180ms ease',
          }}
        />
      </div>
    </div>,
    document.body,
  );
}

export default function ImageArticle({ data, hideCaption = false, cover = false }) {
  const [open, setOpen] = useState(false);
  const imageUrl = data?.image || data?.img || data?.url || data?.src;
  const scope = useContext(CoverScopeContext);
  const order = useRef(0);
  if (scope && imageUrl && order.current === 0) {
    order.current = scope.register();
  }

  const rawCaption = String(data?.caption || '').trim();
  const rawAlt = String(data?.alt || '').trim();
  const captionIsTitle = Boolean(
    rawCaption && (scope?.titles || []).some((item) => normalizeText(rawCaption) === normalizeText(item)),
  );
  const captionIsAlt = Boolean(rawCaption && rawAlt && normalizeText(rawCaption) === normalizeText(rawAlt));
  const showCaption = !hideCaption && !data?.hideCaption && order.current !== 1 && !captionIsTitle && !captionIsAlt;
  const caption = showCaption ? rawCaption : '';

  if (!imageUrl) return null;

  const alt = data.alt || rawCaption || 'Gambar tulisan';

  const frameClass = cover
    ? 'h-72 w-100 overflow-hidden rounded-sm shadow-sm md-h-[28rem] md-rounded-lg lg-h-[32rem]'
    : 'w-100 overflow-hidden rounded-sm shadow-sm md-rounded-lg';
  const imageClass = cover
    ? 'h-100 w-100 object-cover object-center'
    : 'h-auto w-100 object-cover object-center';

  return (
    <div className="min-w-0 w-100 mw-100">
      <div className={frameClass}>
        <button type="button" onClick={() => setOpen(true)} aria-label="Buka gambar" className="cursor-pointer d-block h-100 w-100 d-md-none">
          <img alt={alt} src={imageUrl} className={imageClass} />
        </button>
        <img alt={alt} src={imageUrl} className={`d-none d-md-block ${imageClass}`} />
      </div>
      {caption ? (
        <div className="d-flex align-items-center justify-content-center px-2 py-2 text-center text-xs fst-italic wrap-anywhere break-words text-neutral-800 dark-text-white md-text-sm">
          {caption}
        </div>
      ) : null}
      {open ? <ImageZoom src={imageUrl} alt={alt} onClose={() => setOpen(false)} /> : null}
    </div>
  );
}
