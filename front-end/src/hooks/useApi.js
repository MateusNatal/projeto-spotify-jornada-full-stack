import { useCallback, useEffect, useState } from "react";

/**
 * Executa uma chamada assíncrona e expõe { data, error, loading, retry }.
 * Refaz a chamada quando `key` muda e ignora respostas de chamadas antigas.
 */
export function useApi(fetcher, key) {
  const [state, setState] = useState({ key: null, data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    fetcher().then(
      (data) => active && setState({ key, data, error: null }),
      (error) => active && setState({ key, data: null, error }),
    );
    return () => {
      active = false;
    };
    // `fetcher` muda a cada render; `key` é o que identifica a chamada.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);

  const retry = useCallback(() => {
    setState({ key: null, data: null, error: null });
    setAttempt((n) => n + 1);
  }, []);

  const current = state.key === key;
  return {
    data: current ? state.data : null,
    error: current ? state.error : null,
    loading: !current,
    retry,
  };
}
