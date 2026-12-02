import { MAX_CART_LINES, MAX_QUANTITY } from "@/lib/cart-rules";
import { getFoodById } from "@/lib/mock-data";

export interface ValidatedLine {
  foodId: string;
  name: string;
  unitPrice: number; // the TRUSTED price, looked up here, never taken from the request
  quantity: number;
  lineTotal: number;
}

export interface CartProblem {
  foodId: string;
  message: string;
}

export type CartCheckResult =
  | { kind: "bad-request"; message: string } // the request itself is malformed
  | { kind: "invalid"; problems: CartProblem[] } // well-formed, but some items cannot be ordered
  | {
      kind: "ok";
      lines: ValidatedLine[];
      itemCount: number;
      subtotal: number;
      total: number;
    };

function badRequest(message: string): CartCheckResult {
  return { kind: "bad-request", message };
}

// "input" is whatever the browser sent. It is "unknown" because we trust none of it.
export function validateCartInput(input: unknown): CartCheckResult {
  if (typeof input !== "object" || input === null) {
    return badRequest('Send a JSON object like { "items": [...] }');
  }

  const items = (input as Record<string, unknown>).items;
  if (!Array.isArray(items)) return badRequest('"items" must be a list');
  if (items.length === 0) return badRequest("The cart is empty");
  if (items.length > MAX_CART_LINES) {
    return badRequest(
      `A cart can hold at most ${MAX_CART_LINES} different items`,
    );
  }

  // Step 1: check the SHAPE of every item.
  const seen = new Set<string>();
  const wanted: { foodId: string; quantity: number }[] = [];

  for (const item of items) {
    if (typeof item !== "object" || item === null) {
      return badRequest("Each item must be an object");
    }

    // Only foodId and quantity are read. A "price" field is ignored on purpose.
    const { foodId, quantity } = item as Record<string, unknown>;

    if (typeof foodId !== "string" || foodId === "" || foodId.length > 50) {
      return badRequest("Each item needs a valid foodId");
    }
    if (
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_QUANTITY
    ) {
      return badRequest(
        `Quantity must be a whole number from 1 to ${MAX_QUANTITY}`,
      );
    }
    if (seen.has(foodId)) {
      return badRequest("Each food may appear only once");
    }

    seen.add(foodId);
    wanted.push({ foodId, quantity });
  }

  // Step 2: look up the REAL food and price for each item.
  const problems: CartProblem[] = [];
  const lines: ValidatedLine[] = [];

  for (const { foodId, quantity } of wanted) {
    const food = getFoodById(foodId);

    if (!food) {
      problems.push({ foodId, message: "This food item does not exist" });
      continue;
    }
    if (!food.available) {
      problems.push({ foodId, message: `${food.name} is sold out` });
      continue;
    }

    lines.push({
      foodId,
      name: food.name,
      unitPrice: food.price,
      quantity,
      lineTotal: food.price * quantity,
    });
  }

  if (problems.length > 0) return { kind: "invalid", problems };

  // Step 3: the verified totals.
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);

  return { kind: "ok", lines, itemCount, subtotal, total: subtotal };
}