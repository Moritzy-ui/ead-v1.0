import { useState, useEffect, useRef, useCallback } from 'react';
import { Dish } from '@/types/dish';

const PAGE_SIZE = 12;

interface UseInfiniteScrollOptions {
  items: Dish[];
}

interface UseInfiniteScrollResult {
  visible: Dish[];
  isLoadingMore: boolean;
  hasMore: boolean;
  observerRef: React.RefObject<HTMLDivElement>;
  reset: () => void;
}

export function useInfiniteScroll({ items }: UseInfiniteScrollOptions): UseInfiniteScrollResult {
  const [page, setPage]               = useState(1);
  const [isLoadingMore, setIsLoading] = useState(false);
  const observerRef                   = useRef<HTMLDivElement>(null);

  // Сброс при смене входного массива (фильтры / поиск)
  const reset = useCallback(() => setPage(1), []);
  useEffect(() => { reset(); }, [items, reset]);

  const totalVisible = page * PAGE_SIZE;
  const visible      = items.slice(0, totalVisible);
  const hasMore      = totalVisible < items.length;

  // IntersectionObserver — триггер появился во вьюпорте
  useEffect(() => {
    if (!hasMore) return;

    const el = observerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isLoadingMore) {
          // Имитируем небольшую задержку загрузки для плавности
          setIsLoading(true);
          setTimeout(() => {
            setPage(prev => prev + 1);
            setIsLoading(false);
          }, 400);
        }
      },
      { rootMargin: '200px', threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, visible.length]);

  return { visible, isLoadingMore, hasMore, observerRef, reset };
}
