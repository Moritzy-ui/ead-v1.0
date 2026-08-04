import { useState, useEffect, useCallback } from 'react';
import { Dish } from '@/types/dish';
import { searchDishes } from '@/api/recipes';

export function useDishes(initialQuery: string = '') {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async (query: string) => {
    setLoading(true);
    setError(null);
    try {
      const results = await searchDishes(query);
      setDishes(results);
    } catch {
      setError('Failed to load dishes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch(initialQuery);
  }, [fetch, initialQuery]);

  return { dishes, loading, error, refetch: fetch };
}
