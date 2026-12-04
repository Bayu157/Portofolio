import { useEffect, useState, useSyncExternalStore } from 'react';
import { resolveMediaUrl } from './idb.js';
import { getSnapshot, subscribe } from './localStore.js';

export function useCmsSnapshot() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function useMediaUrl(path) {
  const [url, setUrl] = useState(() => (
    path && !String(path).startsWith('local:') ? path : ''
  ));

  useEffect(() => {
    let active = true;
    if (!path) {
      setUrl('');
      return undefined;
    }
    if (!String(path).startsWith('local:')) {
      setUrl(path);
      return undefined;
    }
    resolveMediaUrl(path).then((next) => {
      if (active) setUrl(next || '');
    });
    return () => {
      active = false;
    };
  }, [path]);

  return url;
}
