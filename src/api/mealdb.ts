import { Dish } from '@/types/dish';

const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

interface MealDBMeal {
  idMeal: string;
  strMeal: string;
  strCategory: string;
  strArea: string;
  strInstructions: string;
  strMealThumb: string;
  strYoutube?: string;
  strTags?: string;
  strSource?: string;
  [key: string]: string | undefined;
}

interface MealDBResponse {
  meals: MealDBMeal[] | null;
}

// Адаптер: преобразование MealDB -> единый интерфейс Dish
function adaptMealToDish(meal: MealDBMeal): Dish {
  const ingredients: string[] = [];
  const measures: string[] = [];

  // Извлекаем ингредиенты и меры (strIngredient1-20, strMeasure1-20)
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    
    if (ingredient && ingredient.trim()) {
      ingredients.push(ingredient.trim());
      measures.push(measure?.trim() || '');
    }
  }

  return {
    id: meal.idMeal,
    name: meal.strMeal,
    category: meal.strCategory,
    area: meal.strArea,
    instructions: meal.strInstructions,
    thumbnail: meal.strMealThumb,
    youtube: meal.strYoutube || undefined,
    ingredients,
    measures,
    tags: meal.strTags ? meal.strTags.split(',').map(t => t.trim()) : undefined,
    source: meal.strSource || undefined,
  };
}

export async function searchDishes(query: string = ''): Promise<Dish[]> {
  try {
    const response = await fetch(`${BASE_URL}/search.php?s=${query}`);
    const data: MealDBResponse = await response.json();
    
    if (!data.meals) return [];
    
    return data.meals.map(adaptMealToDish);
  } catch (error) {
    console.error('Error fetching dishes:', error);
    return [];
  }
}

export async function getDishById(id: string): Promise<Dish | null> {
  try {
    const response = await fetch(`${BASE_URL}/lookup.php?i=${id}`);
    const data: MealDBResponse = await response.json();
    
    if (!data.meals || data.meals.length === 0) return null;
    
    return adaptMealToDish(data.meals[0]);
  } catch (error) {
    console.error('Error fetching dish:', error);
    return null;
  }
}

export async function getRandomDish(): Promise<Dish | null> {
  try {
    const response = await fetch(`${BASE_URL}/random.php`);
    const data: MealDBResponse = await response.json();
    
    if (!data.meals || data.meals.length === 0) return null;
    
    return adaptMealToDish(data.meals[0]);
  } catch (error) {
    console.error('Error fetching random dish:', error);
    return null;
  }
}
