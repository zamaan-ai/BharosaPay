import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Small data-fetching hook with loading/error state and a manual `refetch`.
 *
 * Usage:
 *   const { data, error, isLoading, refetch } = useFetch(fetchHealth);
 *
 * The fetcher is stored in a ref so you can pass a new function on every
 * render without triggering duplicate requests.
 */
export function useFetch(fetcher, { immediate = true } = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(immediate);

  const fetcherRef = useRef(fetcher);
  const requestIdRef = useRef(0);
  const isMountedRef = useRef(true);

  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  const execute = useCallback(async () => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    setIsLoading(true);
    setError(null);

    try {
      const result = await fetcherRef.current();

      if (isMountedRef.current && requestIdRef.current === requestId) {
        setData(result);
      }

      return result;
    } catch (fetchError) {
      if (isMountedRef.current && requestIdRef.current === requestId) {
        setError(fetchError);
      }

      return null;
    } finally {
      if (isMountedRef.current && requestIdRef.current === requestId) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;

    if (immediate) {
      execute();
    }

    return () => {
      isMountedRef.current = false;
      requestIdRef.current += 1;
    };
  }, [execute, immediate]);

  return { data, error, isLoading, refetch: execute };
}

export default useFetch;