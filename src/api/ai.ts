import { Dish } from '@/types/dish';
import { isSupabaseConfigured, requireSupabase } from '@/lib/supabase';

export interface SendAiChefMessageInput {
  message: string;
  selectedIngredients: string[];
  dishes: Dish[];
  currentDish?: Dish | null;
  locale: string;
}

interface AiChefResponse {
  reply?: string;
  message?: string;
  content?: string;
}

function summarizeDish(dish: Dish) {
  return {
    id: dish.id,
    name: dish.name,
    category: dish.category,
    area: dish.area,
    ingredients: dish.ingredients,
    instructions: dish.instructions,
    youtube: dish.youtube,
  };
}

function scoreDish(dish: Dish, selectedIngredients: string[]) {
  const selected = selectedIngredients.map(item => item.toLowerCase());
  const dishIngredients = dish.ingredients.map(item => item.toLowerCase());
  const matched = selected.filter(item => dishIngredients.includes(item));
  return { dish, matched };
}

function createMockReply({ message, selectedIngredients, dishes, currentDish }: SendAiChefMessageInput) {
  const loweredMessage = message.toLowerCase();
  const scored = selectedIngredients.length > 0
    ? dishes
        .map(dish => scoreDish(dish, selectedIngredients))
        .filter(item => item.matched.length > 0)
        .sort((a, b) => b.matched.length - a.matched.length)
        .slice(0, 3)
    : [];

  if (currentDish) {
    const ingredients = currentDish.ingredients.slice(0, 8).join(', ');
    return [
      `For ${currentDish.name}, you are looking at a ${currentDish.area} ${currentDish.category} dish.`,
      `Key ingredients: ${ingredients}.`,
      currentDish.youtube ? `There is also a video available for this recipe.` : `No video is attached to this recipe.`,
      `Ask for a healthier version, substitutions, or a shorter cooking plan and I will keep it tied to this dish.`,
    ].join('\n\n');
  }

  if (selectedIngredients.length === 0) {
    return [
      'AI service is not configured yet, so I am using a local preview answer.',
      'Select ingredients in the Fridge and I can suggest matching dishes from the loaded menu.',
      dishes[0] ? `A quick place to start from the menu: ${dishes[0].name}.` : 'Load the menu first, then ask again.',
    ].join('\n\n');
  }

  if (loweredMessage.includes('shopping')) {
    const missing = scored[0]?.dish.ingredients
      .filter(ingredient => !selectedIngredients.some(item => item.toLowerCase() === ingredient.toLowerCase()))
      .slice(0, 6);

    return missing?.length
      ? `Shopping list for ${scored[0].dish.name}: ${missing.join(', ')}.`
      : 'The loaded menu does not show missing ingredients for your current selection yet.';
  }

  if (scored.length === 0) {
    return [
      `I could not find a loaded menu dish that matches ${selectedIngredients.join(', ')}.`,
      'Extra idea: try adding a flexible base like rice, bread, egg, or tomato.',
    ].join('\n\n');
  }

  const suggestions = scored
    .map(({ dish, matched }, index) => {
      const missing = dish.ingredients
        .filter(ingredient => !selectedIngredients.some(item => item.toLowerCase() === ingredient.toLowerCase()))
        .slice(0, 4);
      const missingText = missing.length ? ` Missing: ${missing.join(', ')}.` : ' You have the core ingredients.';
      return `${index + 1}. ${dish.name} (${dish.category}, ${dish.area}) - matches ${matched.join(', ')}.${missingText}`;
    })
    .join('\n');

  return [
    'AI service is not configured yet, so I am using a local preview answer from the loaded menu.',
    suggestions,
    'Tip: ask for substitutions, a shopping list, or a healthier version.',
  ].join('\n\n');
}

export async function sendAiChefMessage(input: SendAiChefMessageInput): Promise<string> {
  if (!isSupabaseConfigured) {
    return createMockReply(input);
  }

  const { data, error } = await requireSupabase().functions.invoke<AiChefResponse>('ai-chef', {
    body: {
      message: input.message,
      selectedIngredients: input.selectedIngredients,
      dishes: input.dishes.slice(0, 20).map(summarizeDish),
      currentDish: input.currentDish ? summarizeDish(input.currentDish) : null,
      locale: input.locale,
    },
  });

  if (error) throw new Error(error.message || 'AI service is not configured yet');
  if (!data) throw new Error('AI service returned an empty response');
  const reply = data.reply || data.message || data.content;

  if (!reply) {
    throw new Error('AI service is not configured yet');
  }

  return reply;
}
