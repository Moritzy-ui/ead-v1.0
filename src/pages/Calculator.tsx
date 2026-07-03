import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useDishes } from '@/hooks/useDishes';
import { Dish } from '@/types/dish';
import { IngredientSearch, MatchType } from '@/features/search/IngredientSearch';
import { Loader2, ExternalLink, ChefHat } from 'lucide-react';

// ─── Карточка блюда калькулятора ──────────────────────────────────────────
interface CalcCardProps {
  dish: Dish;
  matched: number;
  total: number;
}

function CalcCard({ dish, matched, total }: CalcCardProps) {
  const { t }      = useTranslation();
  const pct        = Math.round((matched / total) * 100);
  const isComplete = matched === total;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`
        relative rounded-2xl overflow-hidden shadow-xl
        bg-white/10 dark:bg-black/5 backdrop-blur-lg
        border transition-all duration-300
        ${isComplete
          ? 'border-orange-500/60 shadow-orange-500/10'
          : 'border-white/20 dark:border-white/10'
        }
      `}
    >
      {/* Картинка */}
      <div className="relative h-44 overflow-hidden">
        <img
          src={dish.thumbnail}
          alt={dish.name}
          loading="lazy"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Индикатор совпадения */}
        <div className={`
          absolute top-2 right-2 px-2.5 py-1 rounded-full text-[11px] font-bold
          ${isComplete
            ? 'bg-orange-500 text-white'
            : 'bg-black/60 backdrop-blur-sm text-white border border-white/20'
          }
        `}>
          {matched}/{total}
        </div>
      </div>

      {/* Контент */}
      <div className="p-4">
        <h3 className="font-bold text-sm mb-1 line-clamp-1 text-zinc-900 dark:text-white">
          {dish.name}
        </h3>

        {/* Фиксированная высота — area может отсутствовать */}
        <div className="h-5 mb-2 flex items-center">
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-none">
            {dish.area ? `${dish.area} · ${dish.category}` : dish.category}
          </p>
        </div>

        {/* Прогресс-бар */}
        <div className="mb-3">
          <div className="flex justify-between text-[11px] text-zinc-500 mb-1">
            <span>{t('calc.match')}</span>
            <span className={isComplete ? 'text-orange-400 font-semibold' : ''}>
              {pct}%
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-white/10 dark:bg-zinc-700/50 overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${isComplete ? 'bg-orange-500' : 'bg-brand-500'}`}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Место для цены/порций в v2 */}
        {/* <div className="text-xs text-zinc-600">~$0.00 · 0 servings</div> */}

        <Link
          to={`/dish/${dish.id}`}
          className="flex items-center gap-1.5 text-xs font-semibold
                     text-brand-500 hover:text-brand-400 transition-colors"
        >
          <ExternalLink size={12} />
          {t('calc.viewRecipe')}
        </Link>
      </div>
    </motion.div>
  );
}

// ─── Страница ──────────────────────────────────────────────────────────────
export function Calculator() {
  const { t }                          = useTranslation();
  const [selectedIngredients, setSelected] = useState<string[]>([]);
  const [matchType, setMatchType]          = useState<MatchType>('any');
  const { dishes: allDishes, loading }     = useDishes('');

  // Уникальные ингредиенты из загруженных блюд
  const availableIngredients = useMemo(() => {
    const set = new Set<string>();
    allDishes.forEach(d =>
      d.ingredients.forEach(i => { if (i?.trim()) set.add(i.trim()); })
    );
    return Array.from(set).sort();
  }, [allDishes]);

  // Совпадения + сортировка по убыванию
  const scoredDishes = useMemo(() => {
    if (selectedIngredients.length === 0) return [];
    const selected = selectedIngredients.map(n => n.toLowerCase());

    return allDishes
      .map(dish => {
        const dishIng = dish.ingredients.map(i => i.toLowerCase());
        const matched = selected.filter(sel => dishIng.some(di => di === sel)).length;
        return { dish, matched, total: selectedIngredients.length };
      })
      .filter(item => item.matched > 0)
      .sort((a, b) => b.matched - a.matched);
  }, [allDishes, selectedIngredients]);

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Заголовок */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-2">
            <ChefHat className="text-brand-500" size={32} />
            <h1 className="text-4xl font-extrabold text-gradient">{t('calc.title')}</h1>
          </div>
          <p className="text-zinc-500 dark:text-zinc-400 text-lg">
            {t('calc.subtitle')}
          </p>
        </motion.div>

        {/* Поиск ингредиентов */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-10"
        >
          {loading ? (
            <div className="flex items-center gap-3 text-zinc-400">
              <Loader2 className="animate-spin text-brand-500" size={20} />
              <span>{t('loading')}</span>
            </div>
          ) : (
            <IngredientSearch
              availableIngredients={availableIngredients}
              selectedIngredients={selectedIngredients}
              onSelectionChange={setSelected}
              matchType={matchType}
              onMatchTypeChange={setMatchType}
              placeholderKey="search.ingredientPlaceholder"
            />
          )}
        </motion.div>

        {/* Результаты */}
        <AnimatePresence mode="wait">
          {selectedIngredients.length === 0 ? (
            <motion.div
              key="empty-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-20"
            >
              <div className="text-6xl mb-4">🥗</div>
              <p className="text-zinc-400 text-lg">{t('calc.empty')}</p>
            </motion.div>

          ) : scoredDishes.length === 0 ? (
            <motion.div
              key="no-results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-20"
            >
              <div className="text-6xl mb-4">😕</div>
              <p className="text-zinc-400 text-lg">{t('noResults')}</p>
            </motion.div>

          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Шапка результатов */}
              <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                <p className="text-sm text-zinc-500">
                  <span className="font-semibold text-zinc-900 dark:text-white">
                    {scoredDishes.length}
                  </span>{' '}
                  {t('calc.results', { count: scoredDishes.length })}
                </p>

                {scoredDishes[0].matched === scoredDishes[0].total && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold
                                   bg-orange-500/15 text-orange-400 border border-orange-500/30">
                    {t('calc.perfect')}
                  </span>
                )}
              </div>

              {/* Сетка */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {scoredDishes.map(({ dish, matched, total }, index) => (
                  <motion.div
                    key={dish.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                  >
                    <CalcCard dish={dish} matched={matched} total={total} />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
