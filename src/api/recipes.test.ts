import { beforeEach, describe, expect, it } from 'vitest';
import {
  createRecipe,
  deleteRecipe,
  getDishById,
  getMyRecipes,
  searchDishes,
  updateRecipe,
} from './recipes';
import type { RecipeInput } from '@/types/dish';

const authorId = 'demo-user';

const recipeInput: RecipeInput = {
  name: 'Pumpkin Manty',
  category: 'Main',
  area: 'Kyrgyz',
  description: 'Steamed dumplings with pumpkin and onion.',
  instructions: 'Prepare the dough, add the filling and steam the manty for forty minutes.',
  thumbnail: '/recipes/kabsa.jpg',
  tags: ['family', 'steamed'],
  ingredients: [
    { name: 'Pumpkin', measure: '500 g' },
    { name: 'Onion', measure: '2' },
  ],
  prepMinutes: 30,
  cookMinutes: 40,
  servings: 4,
  difficulty: 'medium',
  isPublished: true,
};

describe('recipe repository demo adapter', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('loads bundled recipes without an external API', async () => {
    const recipes = await searchDishes();

    expect(recipes.length).toBeGreaterThanOrEqual(8);
    expect(recipes.some(recipe => recipe.name === 'Caramel Flan')).toBe(true);
  });

  it('creates and publishes an author recipe', async () => {
    const created = await createRecipe(recipeInput, authorId);

    expect(created.id).toBeTruthy();
    expect(created.authorId).toBe(authorId);
    expect(created.ingredients).toEqual(['Pumpkin', 'Onion']);

    const authorRecipes = await getMyRecipes(authorId);
    const catalogue = await searchDishes();

    expect(authorRecipes).toHaveLength(1);
    expect(catalogue.some(recipe => recipe.id === created.id)).toBe(true);
  });

  it('updates a recipe and keeps its identity', async () => {
    const created = await createRecipe(recipeInput, authorId);
    const updated = await updateRecipe(
      created.id,
      { ...recipeInput, name: 'Golden Pumpkin Manty', isPublished: false },
      authorId,
    );

    expect(updated.id).toBe(created.id);
    expect(updated.name).toBe('Golden Pumpkin Manty');
    expect(updated.isPublished).toBe(false);
    expect((await getDishById(created.id))?.name).toBe('Golden Pumpkin Manty');
  });

  it('deletes only the requested author recipe', async () => {
    const first = await createRecipe(recipeInput, authorId);
    const second = await createRecipe({ ...recipeInput, name: 'Second Manty' }, authorId);

    await deleteRecipe(first.id, authorId);

    expect(await getDishById(first.id)).toBeNull();
    expect(await getDishById(second.id)).not.toBeNull();
  });
});
