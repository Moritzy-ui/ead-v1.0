export interface Dish {
  id: string;
  name: string;
  category: string;
  area: string;
  instructions: string;
  thumbnail: string;
  youtube?: string;
  ingredients: string[];
  measures: string[];
  tags?: string[];
  source?: string;
}
