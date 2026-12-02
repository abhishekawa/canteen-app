import { jsonError } from "@/lib/api";
import { validateCartInput } from "@/lib/cart-validation";

const MAX_BODY_CHARS = 5000; // far more than any real cart needs

// POST /api/cart/validate
// Body: { "items": [{ "foodId": "food-001", "quantity": 2 }] }
export async function POST(request: Request) {
  // Read the body as text first, so oversized requests are refused early.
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

  const result = validateCartInput(body);

  switch (result.kind) {
    case "bad-request":
      return jsonError(result.message, 400);

    case "invalid":
      return Response.json(
        { valid: false, problems: result.problems },
        { status: 422 },
      );

    case "ok":
      return Response.json({
        valid: true,
        lines: result.lines,
        itemCount: result.itemCount,
        subtotal: result.subtotal,
        total: result.total,
      });
  }
}