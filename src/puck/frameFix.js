import { useEffect } from 'react';

export function useFrameFix(ref) {
  useEffect(() => {
    const doc = ref.current?.ownerDocument;
    if (!doc || doc === document) return undefined;
    const root = doc.documentElement;
    let dark = true;
    try {
      dark = localStorage.getItem('theme') !== 'light';
    } catch {
      dark = true;
    }
    root.classList.toggle('dark', dark);
    root.setAttribute('data-bs-theme', dark ? 'dark' : 'light');
    const style = doc.createElement('style');
    style.textContent = `
      html { overflow-x: clip !important; overflow-y: auto !important; }
      body, #root { overflow: visible !important; }
      body::before { transform: none !important; }
      main { overflow: visible !important; }
      [class*="DropZone"] { height: auto !important; }
      article, p, li, h1, h2, h3, h4, figcaption { overflow-wrap: anywhere; word-break: break-word; max-width: 100%; }
      pre, code, .vscode-snapshot { overflow-wrap: normal; word-break: normal; }
    `;
    doc.head.appendChild(style);
    return () => style.remove();
  }, []);
}
