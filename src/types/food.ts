// The six categories on the menu. "as const" locks them to exactly these values.
export const FOOD_CATEGORIES = [
  "Breakfast",
  "Lunch",
  "Snacks",
  "Beverages",
  "Fast Food",
  "Combos",
] as const;

// A category can only be one of the six words above.
export type FoodCategory = (typeof FOOD_CATEGORIES)[number];

// The shape of one food item.
export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number; // whole rupees (mock data only; the database will use a proper money type)
  category: FoodCategory;
  emoji: string; // temporary stand-in for a real image
  available: boolean;
  popular: boolean;
}