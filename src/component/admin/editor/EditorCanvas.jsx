import { useState } from 'react';
import { Puck, createUsePuck } from '@puckeditor/core';
import '@puckeditor/core/puck.css';
import { Icon } from '../ui.jsx';

const VIEWPORTS = [
  { width: 390, label: 'Mobile', icon: 'smartphone' },
  { width: '100%', label: 'Desktop', icon: 'desktop_windows' },
];

const PUCK_VIEWPORTS = VIEWPORTS.map(({ width, label }) => ({ width, height: 'auto', label }));
const DEFAULT_VIEWPORT = { width: '100%', height: 'auto' };
const usePuckStore = createUsePuck();

function DeviceSwitcher() {
  const currentWidth = usePuckStore((state) => state.appState?.ui?.viewports?.current?.width);
  const viewports = usePuckStore((state) => state.appState?.ui?.viewports);
  const dispatch = usePuckStore((state) => state.dispatch);

  const setViewport = (width) => {
    dispatch({
      type: 'setUi',
      ui: {
        viewports: {
          ...viewports,
          current: { width, height: 'auto' },
        },
      },
      recordHistory: false,
    });
  };

  return (
    <div className="d-flex align-items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
      {VIEWPORTS.map(({ width, label, icon }) => {
        const active = currentWidth === width;
        return (
          <button
            key={String(width)}
            type="button"
            title={label}
            onClick={() => setViewport(width)}
            className={`cursor-pointer d-flex align-items-center gap-1.5 rounded px-3 py-1 text-xs fw-semibold ${
              active ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover-text-slate-800'
            }`}
          >
            <Icon name={icon} className="text-[16px]" />
            <span className="d-none xl-inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

function headerToggle(children) {
  const inner = children?.props?.children;
  return Array.isArray(inner?.props?.children) ? inner.props.children[0] : null;
}

export default function EditorCanvas({
  config,
  data,
  onChange,
  onPublish,
  slug = '',
  onBack,
  backLabel = 'Kembali',
  onNext,
  nextLabel = 'Simpan Perubahan',
  isSubmitting = false,
}) {
  const [currentData, setCurrentData] = useState(data);

  const updateData = (next) => {
    setCurrentData(next);
    onChange?.(next);
  };

  return (
    <div className="page-editor d-flex h-100 min-h-0 w-100 flex-fill flex-column overflow-hidden bg-white">
      <style>{`
        .page-editor [class*="PuckLayout-inner"] {
          --puck-frame-width: minmax(0, 1fr);
          --puck-sidebar-left-width: minmax(160px, 18vw);
          --puck-sidebar-right-width: minmax(200px, 20vw);
        }
        .page-editor [class*="PuckCanvas"],
        .page-editor [class*="PuckCanvas-inner"] {
          min-width: 0;
          width: 100%;
        }
        .page-editor [class*="PuckComponent"] {
          min-width: 0;
          max-width: 100%;
        }
        .page-editor [class*="_Input_"] {
          display: block;
          width: 100%;
        }
        .page-editor article p,
        .page-editor article li,
        .page-editor article h1,
        .page-editor article h2,
        .page-editor article h3 {
          overflow-wrap: anywhere;
          word-break: break-word;
          max-width: 100%;
        }
        .page-editor pre,
        .page-editor code,
        .page-editor .vscode-snapshot {
          overflow-wrap: normal;
          word-break: normal;
        }
      `}</style>
      <Puck
        config={config}
        data={data}
        onChange={updateData}
        onPublish={(next) => {
          updateData(next);
          onPublish?.(next);
        }}
        iframe={{ enabled: true, waitForStyles: true, syncHostStyles: true }}
        viewports={PUCK_VIEWPORTS}
        ui={{
          viewports: {
            current: DEFAULT_VIEWPORT,
            options: PUCK_VIEWPORTS,
            controlsVisible: false,
          },
        }}
        overrides={{
          header: ({ children }) => (
            <header className="z-20 d-grid h-14 flex-shrink-0 grid-cols-[1fr_auto_1fr] align-items-center gap-3 border-b border-slate-200 bg-white px-4">
              <div className="d-flex min-w-0 align-items-center justify-content-start gap-3">
                {headerToggle(children)}
                {slug ? (
                  <code title={`/${slug}`} className="max-w-[min(100%,28rem)] text-truncate rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-700">
                    /{slug}
                  </code>
                ) : null}
              </div>
              <DeviceSwitcher />
              <div className="d-flex align-items-center justify-content-end gap-2">
                {onBack ? (
                  <button
                    type="button"
                    onClick={onBack}
                    className="cursor-pointer d-inline-flex h-9 flex-shrink-0 align-items-center gap-1.5 text-nowrap rounded-lg border border-slate-200 bg-white px-3 text-sm fw-medium text-slate-700 hover-bg-slate-50"
                  >
                    <Icon name="arrow_back" className="text-[18px]" />
                    {backLabel}
                  </button>
                ) : null}
                {onNext ? (
                  <button
                    type="button"
                    onClick={() => onNext(currentData)}
                    disabled={isSubmitting}
                    className="cursor-pointer d-inline-flex h-9 flex-shrink-0 align-items-center gap-1.5 text-nowrap rounded-lg bg-blue-600 px-3.5 text-sm fw-semibold text-white hover-bg-blue-700 disabled-opacity-50"
                  >
                    <Icon name="save" className="text-[18px]" />
                    {nextLabel}
                  </button>
                ) : null}
              </div>
            </header>
          ),
        }}
      />
    </div>
  );
}
