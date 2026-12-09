import { jsonError } from "@/lib/api";
import { validateOrderInput } from "@/lib/order-create";
import { addOrder, isDemoStoreEnabled, listOrders } from "@/lib/order-store";

export const dynamic = "force-dynamic";

const MAX_BODY_CHARS = 8000;

// POST /api/orders : an employee places an order.
export async function POST(request: Request) {
  if (!isDemoStoreEnabled()) return jsonError("Not found", 404);

  const text = await request.text();
  if (text.length > MAX_BODY_CHARS) {
    return jsonError("Request is too large", 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return jsonError("Request body must be valid JSON", 400);
  }

  const result = validateOrderInput(body, new Date());

  switch (result.kind) {
    case "bad-request":
      return jsonError(result.message, 400);

    case "invalid":
      return Response.json(
        { valid: false, problems: result.problems },
        { status: 422 },
      );

    case "ok": {
      const order = await addOrder(result.draft);
      return Response.json({ order }, { status: 201 });
    }
  }
}

// GET /api/orders?ids=a,b,c : returns ONLY the orders whose ids you already know.
// Order ids are long random values, so they work like a private link.
export async function GET(request: Request) {
  if (!isDemoStoreEnabled()) return jsonError("Not found", 404);

  const { searchParams } = new URL(request.url);
  const ids = (searchParams.get("ids") ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter((value) => value !== "")
    .slice(0, 50);

  if (ids.length === 0) return Response.json({ orders: [] });

  const wanted = new Set(ids);
  const orders = (await listOrders()).filter((order) => wanted.has(order.id));
  return Response.json({ orders });
}