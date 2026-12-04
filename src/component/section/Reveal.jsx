import { useEffect, useRef, useState } from 'react';

const pending = new Map();
let listening = false;

function shownEnough(node) {
  const rect = node.getBoundingClientRect();
  const height = window.innerHeight || document.documentElement.clientHeight;
  return rect.bottom > 0 && rect.top < height * 0.94;
}

function flush() {
  let step = 0;
  pending.forEach((show, node) => {
    if (!node.isConnected || !shownEnough(node)) return;
    pending.delete(node);
    if (!node.style.animationDelay) {
      const wait = Math.min(step, 3) * 70;
      if (wait) node.style.animationDelay = `${wait}ms`;
    }
    step += 1;
    show();
  });
}

function watch() {
  if (listening) return;
  listening = true;
  window.addEventListener('scroll', flush, { passive: true, capture: true });
  window.addEventListener('resize', flush, { passive: true });
}

export default function Reveal({ as: Tag = 'div', delay = 0, className = '', children }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true);
      return undefined;
    }
    let alive = true;
    const show = () => {
      if (!alive) return;
      requestAnimationFrame(() => {
        if (alive) setShown(true);
      });
    };
    pending.set(node, show);
    watch();
    const frame = requestAnimationFrame(flush);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      pending.delete(node);
    };
  }, []);

  return (
    <Tag
      ref={ref}
      className={['reveal', shown ? 'is-visible' : '', className].filter(Boolean).join(' ')}
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
