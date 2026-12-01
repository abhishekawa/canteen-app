import { jsonError } from "@/lib/api";
import { getFoodById } from "@/lib/mock-data";

// GET /api/menu/food-001
// The [id] in the folder name becomes the value in "params".
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const food = getFoodById(id);

  if (!food) {
    return jsonError("Food item not found", 404);
  }

  return Response.json({ food });
}