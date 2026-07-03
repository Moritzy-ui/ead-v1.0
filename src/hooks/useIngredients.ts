import { useState, useEffect } from 'react';
import { IngredientItem } from '@/types/ingredient';

const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';
const CACHE_KEY = 'dfm_ingredients_v1';

// Получаем глобальный список всех ингредиентов напрямую
// Эндпоинт: list.php?i=list → { meals: [{ idIngredient, strIngredient, ... }] }
async function fetchAllIngredients(): Promise<IngredientItem[]> {
  const response = await fetch(`${BASE_URL}/list.php?i=list`);
  const data: {
    meals: Array<{ idIngredient: string; strIngredient: string }> | null;
  } = await response.json();

  if (!data.meals) return [];

  return data.meals
    .map(item => ({
      id: item.idIngredient,
      name: item.strIngredient, // чистое название: "Sugar", "Milk", "Egg" — без граммовок
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function useIngredients() {
  const [ingredients, setIngredients] = useState<IngredientItem[]>([]);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    // Проверяем sessionStorage — переживает HMR, сбрасывается при закрытии вкладки
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        setIngredients(JSON.parse(cached));
        setLoading(false);
        return;
      }
    } catch {
      // sessionStorage недоступен — продолжаем без кеша
    }

    let cancelled = false;

    fetchAllIngredients()
      .then(data => {
        if (cancelled) return;

        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify(data));
        } catch {
          // Кеш не критичен — молча игнорируем
        }

        setIngredients(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load ingredients:', err);
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  return { ingredients, loading };
}
