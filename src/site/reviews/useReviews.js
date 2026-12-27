import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api';

const EMPTY = { product: null, items: [], page: 0, pages: 0, total: 0, summary: null, products: {} };

/**
 * Published reviews, newest first: all of them or those of one store product. `more()` adds the next page.
 * If the API can't be reached there is nothing to show, and the page works without them.
 */
export function useReviews({ product = '', enabled = true } = {}) {
  const [data, setData] = useState(EMPTY);
  const [loadingMore, setLoadingMore] = useState(false);
  const request = useRef(null);

  const load = useCallback(
    (page) => {
      request.current?.abort();
      const controller = new AbortController();
      request.current = controller;
      const query = new URLSearchParams({ page: String(page), ...(product ? { product } : {}) });
      return api(`/api/public/reviews?${query}`, { auth: false, signal: controller.signal })
        .then((next) => setData((prev) => ({ ...next, product, items: page > 1 ? [...prev.items, ...next.items] : next.items })))
        .catch(() => {});
    },
    [product],
  );

  useEffect(() => {
    if (!enabled) return undefined;
    load(1);
    return () => request.current?.abort();
  }, [load, enabled]);

  const more = () => {
    setLoadingMore(true);
    load(data.page + 1).finally(() => setLoadingMore(false));
  };

  // While another product loads, the previous list stays on screen (dimmed)
  return { ...data, stale: data.product !== null && data.product !== product, hasMore: data.page < data.pages, more, loadingMore };
}
