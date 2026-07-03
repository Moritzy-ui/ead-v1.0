// Расширяемая структура ингредиента — готова для price/servings в v2
export interface IngredientItem {
  id: string;        // strIngredient + idIngredient из API
  name: string;      // strIngredient
  // Поля для будущих этапов:
  // price?: number;
  // servings?: number;
  // imageUrl?: string;
}
