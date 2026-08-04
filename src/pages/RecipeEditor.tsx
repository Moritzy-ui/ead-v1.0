import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ImagePlus, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  createRecipe,
  getDishById,
  updateRecipe,
  uploadRecipeImage,
} from '@/api/recipes';
import { useAuth } from '@/features/auth/AuthContext';
import type { RecipeInput } from '@/types/dish';

const emptyRecipe: RecipeInput = {
  name: '',
  category: '',
  area: '',
  description: '',
  instructions: '',
  thumbnail: '/recipes/ezme.jpg',
  youtube: '',
  source: '',
  tags: [],
  ingredients: [
    { name: '', measure: '' },
    { name: '', measure: '' },
  ],
  prepMinutes: 15,
  cookMinutes: 30,
  servings: 2,
  difficulty: 'easy',
  isPublished: false,
};

export function RecipeEditor() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [form, setForm] = useState<RecipeInput>(emptyRecipe);
  const [tagText, setTagText] = useState('');
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  useEffect(() => {
    if (!id || !user) return;
    setLoading(true);
    void getDishById(id)
      .then(recipe => {
        if (!recipe || recipe.authorId !== user.id) throw new Error('Рецепт не найден.');
        setForm({
          name: recipe.name,
          category: recipe.category,
          area: recipe.area,
          description: recipe.description ?? '',
          instructions: recipe.instructions,
          thumbnail: recipe.thumbnail,
          youtube: recipe.youtube ?? '',
          source: recipe.source ?? '',
          tags: recipe.tags ?? [],
          ingredients: recipe.ingredients.map((name, index) => ({
            name,
            measure: recipe.measures[index] ?? '',
          })),
          prepMinutes: recipe.prepMinutes ?? 0,
          cookMinutes: recipe.cookMinutes ?? 0,
          servings: recipe.servings ?? 1,
          difficulty: recipe.difficulty ?? 'easy',
          isPublished: recipe.isPublished ?? false,
        });
        setTagText((recipe.tags ?? []).join(', '));
      })
      .catch(reason => setError(reason instanceof Error ? reason.message : 'Не удалось загрузить рецепт.'))
      .finally(() => setLoading(false));
  }, [id, user]);

  const totalMinutes = useMemo(
    () => Number(form.prepMinutes || 0) + Number(form.cookMinutes || 0),
    [form.cookMinutes, form.prepMinutes],
  );

  const updateField = <K extends keyof RecipeInput>(key: K, value: RecipeInput[K]) => {
    setForm(current => ({ ...current, [key]: value }));
  };

  const updateIngredient = (index: number, field: 'name' | 'measure', value: string) => {
    setForm(current => ({
      ...current,
      ingredients: current.ingredients.map((ingredient, ingredientIndex) =>
        ingredientIndex === index ? { ...ingredient, [field]: value } : ingredient,
      ),
    }));
  };

  const addIngredient = () => {
    setForm(current => ({
      ...current,
      ingredients: [...current.ingredients, { name: '', measure: '' }],
    }));
  };

  const removeIngredient = (index: number) => {
    setForm(current => ({
      ...current,
      ingredients: current.ingredients.filter((_, ingredientIndex) => ingredientIndex !== index),
    }));
  };

  const uploadImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;
    if (!file.type.startsWith('image/')) {
      setError('Можно загрузить только изображение.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Размер изображения не должен превышать 5 МБ.');
      return;
    }

    setUploading(true);
    setError('');
    try {
      updateField('thumbnail', await uploadRecipeImage(file, user.id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось загрузить изображение.');
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setError('');

    const ingredients = form.ingredients.filter(ingredient => ingredient.name.trim());
    if (form.name.trim().length < 2 || !form.category.trim() || !form.area.trim()) {
      setError('Заполните название, категорию и кухню.');
      return;
    }
    if (form.instructions.trim().length < 20) {
      setError('Инструкция должна содержать минимум 20 символов.');
      return;
    }
    if (ingredients.length === 0) {
      setError('Добавьте хотя бы один ингредиент.');
      return;
    }

    const payload = {
      ...form,
      ingredients,
      tags: tagText.split(',').map(tag => tag.trim()).filter(Boolean),
      prepMinutes: Number(form.prepMinutes),
      cookMinutes: Number(form.cookMinutes),
      servings: Number(form.servings),
    };

    setSaving(true);
    try {
      if (id) {
        await updateRecipe(id, payload, user.id);
      } else {
        await createRecipe(payload, user.id);
      }
      navigate('/account');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось сохранить рецепт.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f3ed] dark:bg-zinc-950">
        <Loader2 className="animate-spin text-orange-500" size={42} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f3ed] pb-24 pt-24 dark:bg-zinc-950">
      <form onSubmit={submit} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-5">
          <div>
            <Link
              to="/account"
              className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-zinc-500 hover:text-orange-600"
            >
              <ArrowLeft size={17} />
              Назад в кабинет
            </Link>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-600">
              Recipe studio
            </p>
            <h1 className="mt-2 text-4xl font-black tracking-[-0.04em] text-zinc-950 dark:text-white">
              {isEditing ? 'Редактирование блюда' : 'Новое блюдо'}
            </h1>
          </div>
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 rounded-2xl bg-zinc-950 px-6 py-3.5 text-sm font-black text-white shadow-xl hover:bg-orange-500 disabled:opacity-60 dark:bg-orange-500"
          >
            {saving ? <Loader2 className="animate-spin" size={17} /> : <Save size={17} />}
            Сохранить рецепт
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-200">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-6">
            <section className="editor-panel">
              <div className="mb-6">
                <span className="editor-step">01</span>
                <h2 className="editor-title">Основа рецепта</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="sm:col-span-2">
                  <span className="editor-label">Название блюда</span>
                  <input
                    value={form.name}
                    onChange={event => updateField('name', event.target.value)}
                    className="editor-input text-lg font-bold"
                    placeholder="Например, Golden Chicken Kabsa"
                  />
                </label>
                <label>
                  <span className="editor-label">Категория</span>
                  <input
                    value={form.category}
                    onChange={event => updateField('category', event.target.value)}
                    className="editor-input"
                    placeholder="Основное блюдо"
                  />
                </label>
                <label>
                  <span className="editor-label">Кухня</span>
                  <input
                    value={form.area}
                    onChange={event => updateField('area', event.target.value)}
                    className="editor-input"
                    placeholder="Кыргызская"
                  />
                </label>
                <label className="sm:col-span-2">
                  <span className="editor-label">Короткое описание</span>
                  <textarea
                    value={form.description}
                    onChange={event => updateField('description', event.target.value)}
                    className="editor-input min-h-24 resize-y"
                    placeholder="Что делает это блюдо особенным?"
                  />
                </label>
              </div>
            </section>

            <section className="editor-panel">
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <span className="editor-step">02</span>
                  <h2 className="editor-title">Ингредиенты</h2>
                </div>
                <button
                  type="button"
                  onClick={addIngredient}
                  className="inline-flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-black text-orange-700 hover:bg-orange-100 dark:border-orange-400/20 dark:bg-orange-400/10 dark:text-orange-200"
                >
                  <Plus size={14} />
                  Добавить
                </button>
              </div>

              <div className="space-y-3">
                <AnimatePresence initial={false}>
                  {form.ingredients.map((ingredient, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="grid grid-cols-[minmax(0,1fr)_minmax(110px,0.45fr)_42px] gap-2"
                    >
                      <input
                        value={ingredient.name}
                        onChange={event => updateIngredient(index, 'name', event.target.value)}
                        className="editor-input"
                        placeholder="Ингредиент"
                        aria-label={`Ингредиент ${index + 1}`}
                      />
                      <input
                        value={ingredient.measure}
                        onChange={event => updateIngredient(index, 'measure', event.target.value)}
                        className="editor-input"
                        placeholder="250 г"
                        aria-label={`Количество ${index + 1}`}
                      />
                      <button
                        type="button"
                        onClick={() => removeIngredient(index)}
                        disabled={form.ingredients.length === 1}
                        className="flex h-[46px] items-center justify-center rounded-xl border border-zinc-200 text-zinc-400 hover:border-red-200 hover:text-red-500 disabled:opacity-30 dark:border-white/10"
                        aria-label={`Удалить ингредиент ${index + 1}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </section>

            <section className="editor-panel">
              <div className="mb-6">
                <span className="editor-step">03</span>
                <h2 className="editor-title">Приготовление</h2>
              </div>
              <textarea
                value={form.instructions}
                onChange={event => updateField('instructions', event.target.value)}
                className="editor-input min-h-72 resize-y leading-7"
                placeholder={'Разделяйте шаги переносом строки.\n\n1. Подготовьте ингредиенты...\n2. Разогрейте сковороду...'}
              />
            </section>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <section className="overflow-hidden rounded-[1.75rem] bg-[#171714] text-white shadow-2xl">
              <div className="relative aspect-[4/3] overflow-hidden bg-zinc-900">
                <img src={form.thumbnail} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <label className="absolute bottom-4 left-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-black text-zinc-950 shadow-xl">
                  {uploading ? <Loader2 className="animate-spin" size={15} /> : <ImagePlus size={15} />}
                  Загрузить фото
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={event => void uploadImage(event)}
                    className="sr-only"
                  />
                </label>
              </div>
              <div className="p-5">
                <p className="text-xs font-black uppercase tracking-widest text-orange-400">
                  Предпросмотр
                </p>
                <h3 className="mt-2 text-2xl font-black">{form.name || 'Название блюда'}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-400">
                  {form.description || 'Короткое описание появится здесь.'}
                </p>
                <div className="mt-5 flex gap-2 text-xs font-bold text-zinc-300">
                  <span className="rounded-full bg-white/10 px-3 py-1.5">{totalMinutes} мин</span>
                  <span className="rounded-full bg-white/10 px-3 py-1.5">{form.servings} порц.</span>
                </div>
              </div>
            </section>

            <section className="editor-panel">
              <h2 className="editor-title mb-5">Параметры</h2>
              <div className="grid grid-cols-2 gap-3">
                <label>
                  <span className="editor-label">Подготовка</span>
                  <input
                    type="number"
                    min="0"
                    max="1440"
                    value={form.prepMinutes}
                    onChange={event => updateField('prepMinutes', Number(event.target.value))}
                    className="editor-input"
                  />
                </label>
                <label>
                  <span className="editor-label">Готовка</span>
                  <input
                    type="number"
                    min="0"
                    max="1440"
                    value={form.cookMinutes}
                    onChange={event => updateField('cookMinutes', Number(event.target.value))}
                    className="editor-input"
                  />
                </label>
                <label>
                  <span className="editor-label">Порции</span>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={form.servings}
                    onChange={event => updateField('servings', Number(event.target.value))}
                    className="editor-input"
                  />
                </label>
                <label>
                  <span className="editor-label">Сложность</span>
                  <select
                    value={form.difficulty}
                    onChange={event => updateField('difficulty', event.target.value as RecipeInput['difficulty'])}
                    className="editor-input"
                  >
                    <option value="easy">Легко</option>
                    <option value="medium">Средне</option>
                    <option value="hard">Сложно</option>
                  </select>
                </label>
              </div>

              <label className="mt-4 block">
                <span className="editor-label">Теги через запятую</span>
                <input
                  value={tagText}
                  onChange={event => setTagText(event.target.value)}
                  className="editor-input"
                  placeholder="ужин, быстро, острое"
                />
              </label>

              <label className="mt-5 flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-zinc-200 p-4 dark:border-white/10">
                <span>
                  <span className="block text-sm font-black text-zinc-900 dark:text-white">
                    Опубликовать
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-zinc-500">
                    Блюдо появится в общем каталоге
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={event => updateField('isPublished', event.target.checked)}
                  className="h-5 w-5 accent-orange-500"
                />
              </label>
            </section>
          </aside>
        </div>
      </form>
    </div>
  );
}
