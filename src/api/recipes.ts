import { demoRecipes } from '@/data/demoRecipes';
import { isSupabaseConfigured, requireSupabase } from '@/lib/supabase';
import type { Dish, RecipeInput } from '@/types/dish';

interface RecipeIngredientRow {
  name: string;
  measure: string;
  sort_order: number;
}

interface RecipeRow {
  id: string;
  author_id: string | null;
  name: string;
  category: string;
  cuisine: string;
  description: string | null;
  instructions: string;
  image_url: string;
  youtube_url: string | null;
  source_url: string | null;
  tags: string[] | null;
  prep_minutes: number | null;
  cook_minutes: number | null;
  servings: number | null;
  difficulty: 'easy' | 'medium' | 'hard' | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  recipe_ingredients?: RecipeIngredientRow[] | null;
}

const DEMO_STORAGE_KEY = 'forkful_demo_recipes_v1';

function getDemoUserRecipes(): Dish[] {
  try {
    const value = localStorage.getItem(DEMO_STORAGE_KEY);
    return value ? JSON.parse(value) as Dish[] : [];
  } catch {
    return [];
  }
}

function saveDemoUserRecipes(recipes: Dish[]) {
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(recipes));
}

function rowToDish(row: RecipeRow): Dish {
  const ingredients = [...(row.recipe_ingredients ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order,
  );

  return {
    id: row.id,
    name: row.name,
    category: row.category,
    area: row.cuisine,
    description: row.description ?? undefined,
    instructions: row.instructions,
    thumbnail: row.image_url,
    youtube: row.youtube_url ?? undefined,
    source: row.source_url ?? undefined,
    tags: row.tags ?? undefined,
    ingredients: ingredients.map(item => item.name),
    measures: ingredients.map(item => item.measure),
    prepMinutes: row.prep_minutes ?? undefined,
    cookMinutes: row.cook_minutes ?? undefined,
    servings: row.servings ?? undefined,
    difficulty: row.difficulty ?? undefined,
    authorId: row.author_id,
    isPublished: row.is_published,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function inputToRecipeRow(input: RecipeInput, authorId: string) {
  return {
    author_id: authorId,
    name: input.name.trim(),
    category: input.category.trim(),
    cuisine: input.area.trim(),
    description: input.description.trim() || null,
    instructions: input.instructions.trim(),
    image_url: input.thumbnail.trim() || '/recipes/ezme.jpg',
    youtube_url: input.youtube?.trim() || null,
    source_url: input.source?.trim() || null,
    tags: input.tags,
    prep_minutes: input.prepMinutes,
    cook_minutes: input.cookMinutes,
    servings: input.servings,
    difficulty: input.difficulty,
    is_published: input.isPublished,
  };
}

function inputToDemoDish(input: RecipeInput, authorId: string, id: string): Dish {
  const now = new Date().toISOString();
  return {
    id,
    name: input.name.trim(),
    category: input.category.trim(),
    area: input.area.trim(),
    description: input.description.trim() || undefined,
    instructions: input.instructions.trim(),
    thumbnail: input.thumbnail.trim() || '/recipes/ezme.jpg',
    youtube: input.youtube?.trim() || undefined,
    source: input.source?.trim() || undefined,
    tags: input.tags,
    ingredients: input.ingredients.map(item => item.name.trim()),
    measures: input.ingredients.map(item => item.measure.trim()),
    prepMinutes: input.prepMinutes,
    cookMinutes: input.cookMinutes,
    servings: input.servings,
    difficulty: input.difficulty,
    authorId,
    isPublished: input.isPublished,
    createdAt: now,
    updatedAt: now,
  };
}

const recipeSelect = `
  id,
  author_id,
  name,
  category,
  cuisine,
  description,
  instructions,
  image_url,
  youtube_url,
  source_url,
  tags,
  prep_minutes,
  cook_minutes,
  servings,
  difficulty,
  is_published,
  created_at,
  updated_at,
  recipe_ingredients (name, measure, sort_order)
`;

export async function searchDishes(query = ''): Promise<Dish[]> {
  if (!isSupabaseConfigured) {
    const all = [...getDemoUserRecipes().filter(recipe => recipe.isPublished), ...demoRecipes];
    const normalized = query.trim().toLocaleLowerCase();
    return normalized
      ? all.filter(recipe => recipe.name.toLocaleLowerCase().includes(normalized))
      : all;
  }

  const client = requireSupabase();
  let request = client
    .from('recipes')
    .select(recipeSelect)
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (query.trim()) {
    request = request.ilike('name', `%${query.trim()}%`);
  }

  const { data, error } = await request;
  if (error) throw error;
  return (data as RecipeRow[]).map(rowToDish);
}

export async function getDishById(id: string): Promise<Dish | null> {
  if (!isSupabaseConfigured) {
    return [...getDemoUserRecipes(), ...demoRecipes].find(recipe => recipe.id === id) ?? null;
  }

  const { data, error } = await requireSupabase()
    .from('recipes')
    .select(recipeSelect)
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data ? rowToDish(data as RecipeRow) : null;
}

export async function getMyRecipes(userId: string): Promise<Dish[]> {
  if (!isSupabaseConfigured) {
    return getDemoUserRecipes().filter(recipe => recipe.authorId === userId);
  }

  const { data, error } = await requireSupabase()
    .from('recipes')
    .select(recipeSelect)
    .eq('author_id', userId)
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return (data as RecipeRow[]).map(rowToDish);
}

export async function createRecipe(input: RecipeInput, authorId: string): Promise<Dish> {
  if (!isSupabaseConfigured) {
    const recipe = inputToDemoDish(input, authorId, crypto.randomUUID());
    saveDemoUserRecipes([recipe, ...getDemoUserRecipes()]);
    return recipe;
  }

  const client = requireSupabase();
  const { data, error } = await client
    .from('recipes')
    .insert(inputToRecipeRow(input, authorId))
    .select('id')
    .single();

  if (error) throw error;

  const ingredients = input.ingredients.map((item, index) => ({
    recipe_id: data.id,
    name: item.name.trim(),
    measure: item.measure.trim(),
    sort_order: index,
  }));

  const { error: ingredientError } = await client.from('recipe_ingredients').insert(ingredients);
  if (ingredientError) {
    await client.from('recipes').delete().eq('id', data.id);
    throw ingredientError;
  }

  const recipe = await getDishById(data.id);
  if (!recipe) throw new Error('Recipe was created but could not be loaded.');
  return recipe;
}

export async function updateRecipe(
  id: string,
  input: RecipeInput,
  authorId: string,
): Promise<Dish> {
  if (!isSupabaseConfigured) {
    const recipes = getDemoUserRecipes();
    const current = recipes.find(recipe => recipe.id === id && recipe.authorId === authorId);
    if (!current) throw new Error('Recipe not found.');
    const updated = {
      ...inputToDemoDish(input, authorId, id),
      createdAt: current.createdAt,
      updatedAt: new Date().toISOString(),
    };
    saveDemoUserRecipes(recipes.map(recipe => recipe.id === id ? updated : recipe));
    return updated;
  }

  const client = requireSupabase();
  const { error } = await client
    .from('recipes')
    .update(inputToRecipeRow(input, authorId))
    .eq('id', id)
    .eq('author_id', authorId);

  if (error) throw error;

  const { error: deleteError } = await client
    .from('recipe_ingredients')
    .delete()
    .eq('recipe_id', id);
  if (deleteError) throw deleteError;

  const ingredients = input.ingredients.map((item, index) => ({
    recipe_id: id,
    name: item.name.trim(),
    measure: item.measure.trim(),
    sort_order: index,
  }));

  const { error: ingredientError } = await client.from('recipe_ingredients').insert(ingredients);
  if (ingredientError) throw ingredientError;

  const recipe = await getDishById(id);
  if (!recipe) throw new Error('Recipe was updated but could not be loaded.');
  return recipe;
}

export async function deleteRecipe(id: string, authorId: string): Promise<void> {
  if (!isSupabaseConfigured) {
    saveDemoUserRecipes(
      getDemoUserRecipes().filter(recipe => !(recipe.id === id && recipe.authorId === authorId)),
    );
    return;
  }

  const { error } = await requireSupabase()
    .from('recipes')
    .delete()
    .eq('id', id)
    .eq('author_id', authorId);
  if (error) throw error;
}

export async function uploadRecipeImage(file: File, userId: string): Promise<string> {
  if (!isSupabaseConfigured) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read the image.'));
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(file);
    });
  }

  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const path = `${userId}/${crypto.randomUUID()}.${extension}`;
  const client = requireSupabase();
  const { error } = await client.storage.from('recipe-images').upload(path, file, {
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) throw error;

  return client.storage.from('recipe-images').getPublicUrl(path).data.publicUrl;
}
