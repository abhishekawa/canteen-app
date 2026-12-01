import { jsonError } from "@/lib/api";
import { foodItems } from "@/lib/mock-data";
import { FOOD_CATEGORIES } from "@/types/food";
import type { FoodCategory } from "@/types/food";

// GET /api/menu
// GET /api/menu?category=Lunch
// GET /api/menu?q=chai
// GET /api/menu?category=Lunch&q=biryani
export async function GET(request: Request) {
  // Everything after the "?" in the address is the "query string".
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();

  // Never trust input, even on a read-only endpoint.
  if (
    category !== null &&
    !FOOD_CATEGORIES.includes(category as FoodCategory)
  ) {
    return jsonError("Unknown category", 400);
  }
  if (query.length > 60) {
    return jsonError("Search text is too long", 400);
  }

  const foods = foodItems.filter((food) => {
    const matchesCategory = category === null || food.category === category;
    const matchesSearch =
      query === "" ||
      food.name.toLowerCase().includes(query) ||
      food.description.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  return Response.json({ count: foods.length, foods });
}