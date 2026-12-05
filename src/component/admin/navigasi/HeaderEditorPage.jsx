import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Puck, createUsePuck } from '@puckeditor/core';
import '@puckeditor/core/puck.css';
import { getNav, saveNav } from '../../../cms/api.js';
import { normalizePuckData } from '../../../cms/localStore.js';
import { DEFAULT_HEADER_PUCK_DATA, headerPuckConfig } from '../../../puck/headerConfig.jsx';
import RequestFailedPage from '../RequestFailedPage.jsx';
import { Icon } from '../ui.jsx';

const usePuckStore = createUsePuck();

function EditorBar() {
  const navigate = useNavigate();
  const data = usePuckStore((state) => state.appState.data);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const save = async () => {
    try {
      const next = normalizePuckData(data, 'Header');
      await saveNav({ header: next });
      setError('');
      setNotice('Tampilan header tersimpan');
    } catch (err) {
      setNotice('');
      setError(err.message || 'Gagal menyimpan');
    }
  };

  return (
    <header className="d-flex h-16 flex-shrink-0 align-items-center justify-content-between gap-4 border-b border-slate-200/90 bg-white px-5">
      <button type="button" onClick={() => navigate('/admin/navigasi')} className="cursor-pointer d-inline-flex align-items-center gap-1 text-xs fw-medium text-slate-500 hover-text-blue-700">
        <Icon name="arrow_back" className="text-[16px]" />
        Kembali ke Navigasi
      </button>
      <div className="min-w-0 text-center">
        <p className="text-truncate text-sm fw-semibold text-slate-900">Tampilan Header</p>
        <p className="font-mono text-[11px] text-slate-400">header</p>
      </div>
      <div className="d-flex align-items-center gap-2">
        {error ? <span className="text-xs text-red-600">{error}</span> : null}
        {notice ? <span className="text-xs text-blue-700">{notice}</span> : null}
        <button type="button" onClick={save} className="cursor-pointer rounded-xl bg-blue-600 px-3 py-2 text-xs fw-semibold text-white">
          Simpan Tampilan
        </button>
      </div>
    </header>
  );
}

export default function HeaderEditorPage() {
  const [initial, setInitial] = useState(null);
  const [failure, setFailure] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let stop = false;
    getNav().then((nav) => {
      if (stop) return;
      setFailure(null);
      setInitial(nav.header?.content ? nav.header : DEFAULT_HEADER_PUCK_DATA);
    }).catch((err) => {
      if (!stop) setFailure(err);
    });
    return () => {
      stop = true;
    };
  }, [attempt]);

  if (failure) {
    return (
      <RequestFailedPage
        fullScreen
        error={failure}
        onRetry={() => {
          setFailure(null);
          setAttempt((value) => value + 1);
        }}
        backTo="/admin/navigasi"
        backLabel="Kembali ke Navigasi"
      />
    );
  }

  if (!initial) {
    return <div className="cms-admin d-flex vh-100 align-items-center justify-content-center bg-[#f8fafc] text-sm text-slate-500">Memuat header...</div>;
  }

  return (
    <div className="cms-admin vh-100 bg-[#f8fafc] text-slate-900">
      <Puck
        config={headerPuckConfig}
        data={initial}
        iframe={{ enabled: false }}
        height="100vh"
        overrides={{ header: () => <EditorBar /> }}
      />
    </div>
  );
}
