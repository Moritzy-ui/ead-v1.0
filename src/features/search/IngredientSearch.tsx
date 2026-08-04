import { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export type MatchType = 'any' | 'all';

interface IngredientSearchProps {
  availableIngredients: string[];
  selectedIngredients: string[];
  onSelectionChange: (items: string[]) => void;
  matchType: MatchType;
  onMatchTypeChange: (type: MatchType) => void;
  /** Переопределить плейсхолдер инпута (например, для страницы калькулятора) */
  placeholderKey?: string;
}

export function IngredientSearch({
  availableIngredients,
  selectedIngredients,
  onSelectionChange,
  matchType,
  onMatchTypeChange,
  placeholderKey = 'search.placeholder',
}: IngredientSearchProps) {
  const { t }               = useTranslation();
  const [query, setQuery]   = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef        = useRef<HTMLDivElement>(null);
  const inputRef            = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return availableIngredients;
    return availableIngredients.filter(n => n.toLowerCase().includes(q));
  }, [availableIngredients, query]);

  const isSelected = (name: string) => selectedIngredients.includes(name);

  const toggle = (name: string) => {
    isSelected(name)
      ? onSelectionChange(selectedIngredients.filter(n => n !== name))
      : onSelectionChange([...selectedIngredients, name]);
  };

  const clearAll = () => {
    onSelectionChange([]);
    setQuery('');
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative w-full">

      {/* ── Input ────────────────────────────────────────────── */}
      <div className="relative">
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
          size={20}
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          placeholder={t(placeholderKey)}
          onFocus={() => setIsOpen(true)}
          onChange={e => { setQuery(e.target.value); setIsOpen(true); }}
          className="
            w-full pl-12 pr-10 py-3 rounded-xl
            bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md
            border border-zinc-200/50 dark:border-zinc-700/50
            outline-none ring-2 ring-transparent
            focus:ring-brand-500 focus:border-brand-500
            transition-[box-shadow,border-color] duration-200
            text-zinc-900 dark:text-zinc-100
          "
        />
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
        >
          <ChevronDown size={16} />
        </motion.div>
      </div>

      {/* ── Теги выбранных ингредиентов (Задача 1) ───────────── */}
      <AnimatePresence>
        {selectedIngredients.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex flex-wrap gap-2 mt-3">
              <AnimatePresence mode="popLayout">
                {selectedIngredients.map(name => (
                  <motion.span
                    key={name}
                    layout
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full
                               text-xs font-semibold select-none
                               bg-orange-500/15 text-orange-400 border border-orange-500/40"
                  >
                    🔸 {name}
                    <button
                      onClick={() => toggle(name)}
                      className="hover:text-orange-300 transition-colors"
                      aria-label={`Remove ${name}`}
                    >
                      <X size={11} />
                    </button>
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Dropdown ─────────────────────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0,   scale: 1    }}
            exit={{    opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="absolute top-full left-0 w-full mt-2 z-[150]
                       rounded-2xl shadow-2xl overflow-hidden
                       bg-white/95 dark:bg-neutral-900/90 backdrop-blur-xl
                       border border-zinc-200/80 dark:border-white/[0.08]"
          >
            {/* Header: счётчик + переключатель AND/OR (Задача 3) */}
            <div className="flex items-center justify-between px-4 py-3
                            border-b border-zinc-200/80 dark:border-white/[0.07] gap-3 flex-wrap">

              {/* Левая часть: лейбл + счётчик */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  {t('ingredient.label')}
                </span>
                {selectedIngredients.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold
                                   bg-orange-500/20 text-orange-400">
                    {selectedIngredients.length}
                  </span>
                )}
              </div>

              {/* Правая часть: AND/OR переключатель */}
              <div className="flex items-center gap-2">
                <div className="flex rounded-lg overflow-hidden border border-zinc-200 dark:border-white/10 text-[11px] font-semibold">
                  <button
                    onClick={() => onMatchTypeChange('any')}
                    className={`px-3 py-1.5 transition-colors duration-150 ${
                      matchType === 'any'
                        ? 'bg-orange-500 text-white'
                        : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 dark:hover:text-zinc-300 dark:hover:bg-white/5'
                    }`}
                  >
                    {t('ingredient.any')}
                  </button>
                  <button
                    onClick={() => onMatchTypeChange('all')}
                    className={`px-3 py-1.5 transition-colors duration-150 ${
                      matchType === 'all'
                        ? 'bg-orange-500 text-white'
                        : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 dark:hover:text-zinc-300 dark:hover:bg-white/5'
                    }`}
                  >
                    {t('ingredient.all')}
                  </button>
                </div>

                {selectedIngredients.length > 0 && (
                  <button
                    onClick={clearAll}
                    className="flex items-center gap-1 text-xs text-zinc-500
                               hover:text-orange-400 transition-colors duration-150"
                  >
                    <X size={11} />
                    {t('ingredient.clear')}
                  </button>
                )}
              </div>
            </div>

            {/* Подсказка для режима */}
            {selectedIngredients.length > 0 && (
              <div className="px-4 pt-2 pb-0">
                <p className="text-[11px] text-zinc-500 dark:text-zinc-600">
                  {matchType === 'any' ? t('ingredient.hintAny') : t('ingredient.hintAll')}
                </p>
              </div>
            )}

            {/* Сетка карточек ингредиентов */}
            <div className="max-h-72 overflow-y-auto scrollbar-thin p-3">
              {availableIngredients.length === 0 ? (
                <div className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-600">
                  {t('ingredient.loading')}
                </div>
              ) : filtered.length === 0 ? (
                <div className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-600">
                  {t('ingredient.notFound')}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {filtered.map(name => {
                    const active = isSelected(name);
                    return (
                      <motion.button
                        key={name}
                        onClick={() => toggle(name)}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ duration: 0.12 }}
                        className={`
                          relative flex items-center justify-between
                          w-full px-3 py-2.5 rounded-xl text-sm text-left
                          border transition-all duration-200 ease-in-out cursor-pointer
                          ${active
                            ? 'border-orange-500 bg-orange-500/10 text-orange-700 font-medium shadow-lg shadow-orange-500/10 dark:text-white'
                            : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-orange-300 hover:text-zinc-900 hover:bg-white dark:border-white/[0.06] dark:bg-white/[0.03] dark:text-neutral-400 dark:hover:border-white/20 dark:hover:text-neutral-200 dark:hover:bg-white/[0.06]'
                          }
                        `}
                      >
                        <span className="truncate leading-tight">{name}</span>
                        {active && (
                          <span className="flex-shrink-0 ml-1.5 w-1.5 h-1.5 rounded-full
                                          bg-orange-500 animate-pulse" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 border-t border-zinc-200/80 dark:border-white/[0.07]">
              <p className="text-[11px] text-zinc-500 dark:text-zinc-700">
                {t('ingredient.counter', { shown: filtered.length, total: availableIngredients.length })}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
