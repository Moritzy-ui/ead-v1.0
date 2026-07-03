import { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useDishes } from '@/hooks/useDishes';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { DishGrid } from '@/features/dishes/DishGrid';
import { DishSkeletonGrid } from '@/features/dishes/DishSkeleton';
import { IngredientSearch, MatchType } from '@/features/search/IngredientSearch';
import { Filters } from '@/features/search/Filters';
import { PremiumHero } from '@/features/hero/PremiumHero';
import { Loader2, RefreshCw } from 'lucide-react';

export function Home() {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedArea, setSelectedArea]         = useState('');
  const [sortOrder, setSortOrder]               = useState<'default' | 'az' | 'za'>('default');
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [matchType, setMatchType]               = useState<MatchType>('any');

  const filtersRef = useRef<HTMLElement>(null);

  // Все блюда для каталога и Hero — один запрос на оба
  const { dishes, loading, error, refetch } = useDishes('');
  const allDishes = dishes;

  // Фильтрация + сортировка + фильтр по ингредиентам (клиентский)
  const filtered = useMemo(() => {
    let result = dishes;
    if (selectedCategory) result = result.filter(d => d.category === selectedCategory);
    if (selectedArea)     result = result.filter(d => d.area === selectedArea);

    // Фильтр по ингредиентам: ANY (хотя бы один) или ALL (все)
    if (selectedIngredients.length > 0) {
      const required = selectedIngredients.map(n => n.toLowerCase());
      if (matchType === 'all') {
        result = result.filter(d =>
          required.every(req => d.ingredients.some(ing => ing.toLowerCase() === req))
        );
      } else {
        result = result.filter(d =>
          required.some(req => d.ingredients.some(ing => ing.toLowerCase() === req))
        );
      }
    }

    if (sortOrder === 'az') result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    if (sortOrder === 'za') result = [...result].sort((a, b) => b.name.localeCompare(a.name));
    return result;
  }, [dishes, selectedCategory, selectedArea, selectedIngredients, sortOrder]);

  const categories = useMemo(() => [...new Set(dishes.map(d => d.category))].sort(), [dishes]);
  const areas      = useMemo(() => [...new Set(dishes.map(d => d.area))].sort(), [dishes]);

  // Уникальные ингредиенты ТОЛЬКО из уже загруженных блюд — гарантируют результат
  const availableIngredients = useMemo(() => {
    const set = new Set<string>();
    allDishes.forEach(dish => {
      dish.ingredients.forEach(ing => {
        if (ing && ing.trim()) set.add(ing.trim());
      });
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allDishes]);

  // Infinite scroll поверх отфильтрованного массива
  const { visible, isLoadingMore, hasMore, observerRef } = useInfiniteScroll({ items: filtered });

  return (
    <div className="min-h-screen">
      {/* Premium Hero Slider */}
      {allDishes.length > 0 && (
        <PremiumHero
          dishes={allDishes}
          onScrollToFilters={() => filtersRef.current?.scrollIntoView({ behavior: 'smooth' })}
        />
      )}

      {/* Filters Section */}
      <section ref={filtersRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="space-y-4"
        >
          <IngredientSearch
              availableIngredients={availableIngredients}
              selectedIngredients={selectedIngredients}
              onSelectionChange={setSelectedIngredients}
              matchType={matchType}
              onMatchTypeChange={setMatchType}
            />
          <Filters
            categories={categories}
            areas={areas}
            selectedCategory={selectedCategory}
            selectedArea={selectedArea}
            sortOrder={sortOrder}
            onCategoryChange={(v) => { setSelectedCategory(v); }}
            onAreaChange={(v)     => { setSelectedArea(v); }}
            onSortChange={setSortOrder}
          />
        </motion.div>
      </section>

      {/* Dishes Catalog */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-28">

        {/* Первичная загрузка */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="animate-spin text-brand-500" size={40} />
          </div>
        )}

        {/* Ошибка */}
        {error && (
          <div className="text-center py-20">
            <p className="text-zinc-500 mb-4">{t('error.title')}</p>
            <button
              onClick={() => refetch('')}
              className="flex items-center gap-2 mx-auto px-5 py-2 rounded-xl
                         bg-brand-500 text-white hover:bg-brand-600 transition-colors"
            >
              <RefreshCw size={16} />
              {t('error.retry')}
            </button>
          </div>
        )}

        {/* Контент */}
        {!loading && !error && (
          <>
            <AnimatePresence mode="wait">
              {filtered.length === 0 ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-20 text-zinc-400 text-lg"
                >
                  {t('noResults')}
                </motion.div>
              ) : (
                <motion.div
                  key="grid"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {/* Сетка карточек с плавным появлением новых порций */}
                  <DishGrid dishes={visible} />

                  {/* Скелетоны следующей порции — пока грузится */}
                  {isLoadingMore && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6"
                    >
                      <DishSkeletonGrid count={4} />
                    </motion.div>
                  )}

                  {/* Конец списка */}
                  {!hasMore && visible.length > 0 && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center mt-12 text-sm text-zinc-400 dark:text-zinc-600"
                    >
                      {t('catalog.loaded', { count: visible.length })}
                    </motion.p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* IntersectionObserver триггер */}
            <div ref={observerRef} className="h-10 w-full" />
          </>
        )}
      </section>
    </div>
  );
}
