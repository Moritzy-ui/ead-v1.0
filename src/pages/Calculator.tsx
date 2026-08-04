import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useDishes } from '@/hooks/useDishes';
import { Dish } from '@/types/dish';
import { IngredientSearch, MatchType } from '@/features/search/IngredientSearch';
import { useAiChef } from '@/features/ai/AiChefContext';
import { Loader2, ExternalLink, ChefHat, Sparkles, X } from 'lucide-react';

const popularCombinations = [
  ['Chicken', 'Rice', 'Onion'],
  ['Egg', 'Milk', 'Cheese'],
  ['Beef', 'Potato', 'Carrots'],
  ['Tomato', 'Cheese', 'Bread'],
];

interface CalcCardProps {
  dish: Dish;
  matched: number;
  total: number;
}

function CalcCard({ dish, matched, total }: CalcCardProps) {
  const { t } = useTranslation();
  const pct = Math.round((matched / total) * 100);
  const isComplete = matched === total;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative overflow-hidden rounded-2xl border bg-white/85 shadow-xl shadow-zinc-900/5 backdrop-blur-lg
                  transition-all duration-300 dark:bg-black/5 dark:shadow-black/20 ${
                    isComplete
                      ? 'border-orange-500/60 shadow-orange-500/10'
                      : 'border-zinc-200/80 dark:border-white/10'
                  }`}
    >
      <div className="relative h-44 overflow-hidden">
        <img
          src={dish.thumbnail}
          alt={dish.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        <div
          className={`absolute right-2 top-2 rounded-full px-2.5 py-1 text-[11px] font-bold ${
            isComplete
              ? 'bg-orange-500 text-white'
              : 'border border-white/20 bg-black/60 text-white backdrop-blur-sm'
          }`}
        >
          {matched}/{total}
        </div>
      </div>

      <div className="p-4">
        <h3 className="mb-1 line-clamp-1 text-sm font-bold text-zinc-900 dark:text-white">
          {dish.name}
        </h3>

        <div className="mb-2 flex h-5 items-center">
          <p className="text-xs leading-none text-zinc-500 dark:text-zinc-400">
            {dish.area ? `${dish.area} - ${dish.category}` : dish.category}
          </p>
        </div>

        <div className="mb-3">
          <div className="mb-1 flex justify-between text-[11px] text-zinc-500">
            <span>{t('calc.match')}</span>
            <span className={isComplete ? 'font-semibold text-orange-400' : ''}>
              {pct}%
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-zinc-200/80 dark:bg-zinc-700/50">
            <motion.div
              className={`h-full rounded-full ${isComplete ? 'bg-orange-500' : 'bg-brand-500'}`}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </div>
        </div>

        <Link
          to={`/dish/${dish.id}`}
          className="flex items-center gap-1.5 text-xs font-semibold text-brand-500 transition-colors hover:text-brand-400"
        >
          <ExternalLink size={12} />
          {t('calc.viewRecipe')}
        </Link>
      </div>
    </motion.div>
  );
}

interface SelectedIngredientPanelProps {
  selectedIngredients: string[];
  onRemove: (ingredient: string) => void;
  onClear: () => void;
  onAskAi: () => void;
}

function SelectedIngredientPanel({
  selectedIngredients,
  onRemove,
  onClear,
  onAskAi,
}: SelectedIngredientPanelProps) {
  const { t } = useTranslation();

  if (selectedIngredients.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-10 rounded-2xl border border-zinc-200/80 bg-white/85 p-4 shadow-lg shadow-zinc-900/5
                 dark:border-white/10 dark:bg-white/[0.04] dark:shadow-black/20"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-zinc-900 dark:text-white">
            {t('ai.selectedIngredients')}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {t('ai.selectedCount', { count: selectedIngredients.length })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onAskAi}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2 text-xs font-bold text-white
                       shadow-lg shadow-brand-500/20 transition-colors hover:bg-brand-600"
          >
            <Sparkles size={14} />
            {t('ai.askWithIngredients')}
          </button>
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-semibold
                       text-zinc-600 transition-colors hover:border-brand-300 hover:text-brand-600
                       dark:border-white/10 dark:text-zinc-400 dark:hover:text-brand-300"
          >
            <X size={13} />
            {t('ai.clearAll')}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {selectedIngredients.map(ingredient => (
          <span
            key={ingredient}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/30 bg-brand-50
                       px-3 py-1.5 text-xs font-semibold text-brand-700
                       dark:bg-brand-500/10 dark:text-brand-300"
          >
            {ingredient}
            <button
              type="button"
              onClick={() => onRemove(ingredient)}
              aria-label={`Remove ${ingredient}`}
              className="rounded-full text-brand-700/70 transition-colors hover:text-brand-900 dark:text-brand-300/70 dark:hover:text-white"
            >
              <X size={12} />
            </button>
          </span>
        ))}
      </div>
    </motion.div>
  );
}

interface FridgeEmptyStateProps {
  availableIngredients: string[];
  onSelectCombination: (ingredients: string[]) => void;
  onAskAi: () => void;
}

function FridgeEmptyState({ availableIngredients, onSelectCombination, onAskAi }: FridgeEmptyStateProps) {
  const { t } = useTranslation();

  const availableSet = useMemo(
    () => new Set(availableIngredients.map(ingredient => ingredient.toLowerCase())),
    [availableIngredients],
  );

  return (
    <motion.div
      key="empty-state"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="mx-auto max-w-3xl rounded-3xl border border-zinc-200/80 bg-white/85 px-6 py-10 text-center
                 shadow-xl shadow-zinc-900/5 dark:border-white/10 dark:bg-white/[0.04] dark:shadow-black/20"
    >
      <div className="mb-4 text-6xl">🥗</div>
      <p className="mx-auto mb-8 max-w-xl text-base text-zinc-600 dark:text-zinc-400">
        {t('ai.fridgeEmptyHint')}
      </p>

      <div className="mb-6">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
          {t('ai.popularCombinations')}
        </h2>
        <div className="flex flex-wrap justify-center gap-2">
          {popularCombinations.map(combo => {
            const found = combo.filter(ingredient => availableSet.has(ingredient.toLowerCase()));
            return (
              <button
                key={combo.join('-')}
                type="button"
                onClick={() => onSelectCombination(combo)}
                disabled={found.length === 0}
                className="rounded-full border border-brand-500/25 bg-brand-50 px-4 py-2 text-sm font-semibold
                           text-brand-700 transition-colors hover:border-brand-500/45 hover:bg-brand-100
                           disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400
                           dark:bg-brand-500/10 dark:text-brand-300 dark:disabled:border-white/10 dark:disabled:bg-white/[0.03]"
              >
                {combo.join(' + ')}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={onAskAi}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white
                   shadow-lg shadow-brand-500/20 transition-colors hover:bg-brand-600"
      >
        <Sparkles size={16} />
        {t('ai.askChef')}
      </button>
    </motion.div>
  );
}

export function Calculator() {
  const { t } = useTranslation();
  const {
    selectedIngredients,
    setSelectedIngredients,
    addSelectedIngredients,
    clearSelectedIngredients,
    openAiChef,
  } = useAiChef();
  const [matchType, setMatchType] = useState<MatchType>('any');
  const { dishes: allDishes, loading } = useDishes('');

  const availableIngredients = useMemo(() => {
    const set = new Set<string>();
    allDishes.forEach(dish => {
      dish.ingredients.forEach(ingredient => {
        if (ingredient?.trim()) set.add(ingredient.trim());
      });
    });
    return Array.from(set).sort();
  }, [allDishes]);

  const scoredDishes = useMemo(() => {
    if (selectedIngredients.length === 0) return [];
    const selected = selectedIngredients.map(name => name.toLowerCase());

    return allDishes
      .map(dish => {
        const dishIngredients = dish.ingredients.map(ingredient => ingredient.toLowerCase());
        const matched = selected.filter(name => dishIngredients.some(ingredient => ingredient === name)).length;
        return { dish, matched, total: selectedIngredients.length };
      })
      .filter(item => item.matched > 0)
      .sort((a, b) => b.matched - a.matched);
  }, [allDishes, selectedIngredients]);

  const selectCombination = (ingredients: string[]) => {
    const byName = new Map(availableIngredients.map(ingredient => [ingredient.toLowerCase(), ingredient]));
    addSelectedIngredients(
      ingredients
        .map(ingredient => byName.get(ingredient.toLowerCase()))
        .filter((ingredient): ingredient is string => Boolean(ingredient)),
    );
  };

  const askAiWithIngredients = () => {
    openAiChef(t('ai.promptWhatCanICook'));
  };

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="mb-2 flex items-center gap-3">
            <ChefHat className="text-brand-500" size={32} />
            <h1 className="text-4xl font-extrabold text-gradient">{t('calc.title')}</h1>
          </div>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            {t('calc.subtitle')}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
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
              onSelectionChange={setSelectedIngredients}
              matchType={matchType}
              onMatchTypeChange={setMatchType}
              placeholderKey="search.ingredientPlaceholder"
            />
          )}
        </motion.div>

        <SelectedIngredientPanel
          selectedIngredients={selectedIngredients}
          onRemove={ingredient => setSelectedIngredients(selectedIngredients.filter(item => item !== ingredient))}
          onClear={clearSelectedIngredients}
          onAskAi={askAiWithIngredients}
        />

        <AnimatePresence mode="wait">
          {selectedIngredients.length === 0 ? (
            <FridgeEmptyState
              availableIngredients={availableIngredients}
              onSelectCombination={selectCombination}
              onAskAi={askAiWithIngredients}
            />
          ) : scoredDishes.length === 0 ? (
            <motion.div
              key="no-results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-20 text-center"
            >
              <div className="mb-4 text-6xl">😕</div>
              <p className="text-lg text-zinc-500 dark:text-zinc-400">{t('noResults')}</p>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-zinc-500">
                  <span className="font-semibold text-zinc-900 dark:text-white">
                    {scoredDishes.length}
                  </span>{' '}
                  {t('calc.results', { count: scoredDishes.length })}
                </p>

                {scoredDishes[0].matched === scoredDishes[0].total && (
                  <span className="rounded-full border border-orange-500/30 bg-orange-500/15 px-3 py-1 text-xs font-semibold text-orange-400">
                    {t('calc.perfect')}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
