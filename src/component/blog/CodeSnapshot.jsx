import { useEffect, useState } from 'react';
import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';

const LANGS = {
  javascript: () => import('@shikijs/langs/javascript'),
  jsx: () => import('@shikijs/langs/jsx'),
  typescript: () => import('@shikijs/langs/typescript'),
  tsx: () => import('@shikijs/langs/tsx'),
  css: () => import('@shikijs/langs/css'),
  html: () => import('@shikijs/langs/html'),
  json: () => import('@shikijs/langs/json'),
  bash: () => import('@shikijs/langs/bash'),
  python: () => import('@shikijs/langs/python'),
  markdown: () => import('@shikijs/langs/markdown'),
};

export const CODE_LANGUAGES = [
  { label: 'JavaScript', value: 'javascript' },
  { label: 'JSX', value: 'jsx' },
  { label: 'TypeScript', value: 'typescript' },
  { label: 'TSX', value: 'tsx' },
  { label: 'CSS', value: 'css' },
  { label: 'HTML', value: 'html' },
  { label: 'JSON', value: 'json' },
  { label: 'Bash', value: 'bash' },
  { label: 'Python', value: 'python' },
  { label: 'Markdown', value: 'markdown' },
];

let highlighterPromise;

function getHighlighter() {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighterCore({
      themes: [import('@shikijs/themes/dark-plus')],
      langs: Object.values(LANGS).map((load) => load()),
      engine: createJavaScriptRegexEngine(),
    });
  }
  return highlighterPromise;
}

export default function CodeSnapshot({ code = '', language = 'javascript', filename = '' }) {
  const source = String(code || '').replace(/^\n+|\n+$/g, '');
  const lang = LANGS[language] ? language : 'javascript';
  const [html, setHtml] = useState('');
  const label = filename.trim() || CODE_LANGUAGES.find((item) => item.value === lang)?.label || lang;

  useEffect(() => {
    if (!source) {
      setHtml('');
      return undefined;
    }
    let stop = false;
    getHighlighter()
      .then((highlighter) => {
        if (stop) return;
        setHtml(highlighter.codeToHtml(source, { lang, theme: 'dark-plus' }));
      })
      .catch(() => {
        if (!stop) setHtml('');
      });
    return () => {
      stop = true;
    };
  }, [source, lang]);

  return (
    <figure className="overflow-hidden rounded-lg border border-black/50 bg-[#1e1e1e] text-start shadow-[0_18px_40px_rgba(0,0,0,0.28)]">
      <div className="d-flex h-9 align-items-end bg-[#252526]">
        <div className="d-flex h-8 align-items-center gap-2 rounded-t-md border-x border-t border-white/10 bg-[#1e1e1e] px-3 text-xs text-[#cccccc]">
          <span className="max-w-[16rem] text-truncate fw-medium">{label}</span>
        </div>
      </div>
      {html ? (
        <div className="vscode-snapshot overflow-x-auto py-3 text-[13px] leading-6" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre className="overflow-x-auto px-4 py-4 font-mono text-[13px] leading-6 text-[#d4d4d4]">
          {source || 'Tulis kode di sini.'}
        </pre>
      )}
    </figure>
  );
}
