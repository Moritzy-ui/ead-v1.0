export interface Dish {
  id: string;
  name: string;
  category: string;
  area: string;
  description?: string;
  instructions: string;
  thumbnail: string;
  youtube?: string;
  ingredients: string[];
  measures: string[];
  tags?: string[];
  source?: string;
  prepMinutes?: number;
  cookMinutes?: number;
  servings?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  authorId?: string | null;
  isPublished?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface RecipeIngredientInput {
  name: string;
  measure: string;
}

export interface RecipeInput {
  name: string;
  category: string;
  area: string;
  description: string;
  instructions: string;
  thumbnail: string;
  youtube?: string;
  source?: string;
  tags: string[];
  ingredients: RecipeIngredientInput[];
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  isPublished: boolean;
}
