import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  ChefHat,
  Clock3,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { deleteRecipe, getMyRecipes } from '@/api/recipes';
import { useAuth } from '@/features/auth/AuthContext';
import type { Dish } from '@/types/dish';

export function Account() {
  const { user, signOut, isDemoMode } = useAuth();
  const [recipes, setRecipes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const navigate = useNavigate();

  const loadRecipes = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      setRecipes(await getMyRecipes(user.id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось загрузить рецепты.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadRecipes();
  }, [loadRecipes]);

  const stats = useMemo(() => {
    const published = recipes.filter(recipe => recipe.isPublished).length;
    const totalMinutes = recipes.reduce(
      (sum, recipe) => sum + (recipe.prepMinutes ?? 0) + (recipe.cookMinutes ?? 0),
      0,
    );
    return [
      { label: 'Всего рецептов', value: recipes.length, icon: BookOpen },
      { label: 'Опубликовано', value: published, icon: Eye },
      { label: 'Минут контента', value: totalMinutes, icon: Clock3 },
    ];
  }, [recipes]);

  const removeRecipe = async (recipe: Dish) => {
    if (!user || !window.confirm(`Удалить рецепт «${recipe.name}»?`)) return;
    setDeletingId(recipe.id);
    try {
      await deleteRecipe(recipe.id, user.id);
      setRecipes(items => items.filter(item => item.id !== recipe.id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось удалить рецепт.');
    } finally {
      setDeletingId(null);
    }
  };

  const logout = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#f6f3ed] pb-24 pt-24 text-zinc-950 dark:bg-zinc-950 dark:text-white">
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#171714] px-6 py-8 text-white shadow-2xl sm:px-10 sm:py-10">
          <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-orange-500/30 blur-[90px]" />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-5 flex items-center gap-3 text-sm font-bold text-orange-300">
                <ChefHat size={18} />
                Recipe studio
                {isDemoMode && (
                  <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-2.5 py-1 text-[10px] uppercase tracking-wider">
                    demo
                  </span>
                )}
              </div>
              <p className="text-sm text-zinc-400">Личный кабинет автора</p>
              <h1 className="mt-1 text-4xl font-black tracking-[-0.04em] sm:text-5xl">
                {user?.displayName || user?.email.split('@')[0] || 'Chef'}
              </h1>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/account/recipes/new"
                className="inline-flex items-center gap-2 rounded-2xl bg-orange-500 px-5 py-3 text-sm font-black text-white shadow-lg shadow-orange-500/20 hover:bg-orange-400"
              >
                <Plus size={18} />
                Новое блюдо
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/10 px-5 py-3 text-sm font-bold text-zinc-200 hover:bg-white/[0.06]"
              >
                <LogOut size={17} />
                Выйти
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, icon: Icon }, index) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">{label}</p>
                <Icon size={18} className="text-orange-500" />
              </div>
              <p className="mt-5 text-4xl font-black tracking-tight">{value}</p>
            </motion.div>
          ))}
        </div>

        <div className="mb-6 mt-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-600">
              Ваша коллекция
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight">Рецепты</h2>
          </div>
          <p className="max-w-lg text-sm leading-6 text-zinc-500 dark:text-zinc-400">
            Черновики видите только вы. Опубликованные блюда появляются в общем каталоге.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2 className="animate-spin text-orange-500" size={38} />
          </div>
        ) : recipes.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-zinc-300 bg-white/70 px-6 py-16 text-center dark:border-white/10 dark:bg-white/[0.025]">
            <Sparkles className="mx-auto text-orange-500" size={30} />
            <h3 className="mt-5 text-xl font-black">Начните с первого авторского блюда</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-500">
              Добавьте ингредиенты, инструкцию и фотографию. Сохраните как черновик или сразу опубликуйте.
            </p>
            <Link
              to="/account/recipes/new"
              className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-zinc-950 px-5 py-3 text-sm font-black text-white dark:bg-white dark:text-zinc-950"
            >
              <Plus size={17} />
              Создать рецепт
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {recipes.map((recipe, index) => (
              <motion.article
                key={recipe.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="group overflow-hidden rounded-[1.75rem] border border-black/[0.06] bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.04]"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src={recipe.thumbnail}
                    alt=""
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-md">
                    {recipe.isPublished ? <Eye size={12} /> : <EyeOff size={12} />}
                    {recipe.isPublished ? 'Опубликован' : 'Черновик'}
                  </span>
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-orange-300">
                      {recipe.category}
                    </p>
                    <h3 className="mt-1 line-clamp-1 text-xl font-black text-white">{recipe.name}</h3>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 p-4">
                  <p className="text-xs text-zinc-500">
                    {(recipe.prepMinutes ?? 0) + (recipe.cookMinutes ?? 0)} мин · {recipe.servings ?? 1} порц.
                  </p>
                  <div className="flex gap-2">
                    <Link
                      to={`/account/recipes/${recipe.id}/edit`}
                      aria-label={`Редактировать ${recipe.name}`}
                      className="rounded-xl border border-zinc-200 p-2.5 text-zinc-600 hover:border-orange-300 hover:text-orange-600 dark:border-white/10 dark:text-zinc-300"
                    >
                      <Edit3 size={16} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => void removeRecipe(recipe)}
                      disabled={deletingId === recipe.id}
                      aria-label={`Удалить ${recipe.name}`}
                      className="rounded-xl border border-zinc-200 p-2.5 text-zinc-600 hover:border-red-300 hover:text-red-600 disabled:opacity-50 dark:border-white/10 dark:text-zinc-300"
                    >
                      {deletingId === recipe.id
                        ? <Loader2 className="animate-spin" size={16} />
                        : <Trash2 size={16} />}
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
