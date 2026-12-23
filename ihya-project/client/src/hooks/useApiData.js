import { useCallback, useEffect, useRef, useState } from 'react';
import { subscribe } from '../services/api.js';

/**
 * Loads data from an api.js function and keeps it fresh.
 * When demo data changes (in this tab or another), it reloads quietly,
 * without showing the loading state again.
 */
export default function useApiData(load, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const loadRef = useRef(load);
  loadRef.current = load;

  const run = useCallback(async (quiet) => {
    if (!quiet) setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await loadRef.current();
      setState({ data, error: null, loading: false });
    } catch (error) {
      setState((s) => ({ data: quiet ? s.data : null, error, loading: false }));
    }
  }, []);

  useEffect(() => {
    let alive = true;
    const go = (quiet) => alive && run(quiet);
    go(false);
    const off = subscribe(() => go(true));
    return () => {
      alive = false;
      off();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { ...state, reload: () => run(true) };
}
