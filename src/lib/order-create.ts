import { validateCartInput } from "@/lib/cart-validation";
import type { CartProblem } from "@/lib/cart-validation";
import { isPickupSlotAvailable } from "@/lib/pickup";
import {
  checkEmployeeId,
  checkFullName,
  checkPhone,
} from "@/lib/validations/auth";
import { NOTES_MAX_LENGTH } from "@/lib/validations/checkout";

export interface OrderDraftItem {
  foodId: string;
  name: string;
  unitPrice: number; // the TRUSTED price, looked up on the server
  quantity: number;
}

// A fully checked order, ready to be saved.
export interface OrderDraft {
  requestId?: string;
  items: OrderDraftItem[];
  customerName: string;
  customerPhone: string;
  employeeId?: string;
  pickupDate: string;
  pickupTime: string;
  notes: string;
}

export type OrderCheckResult =
  | { kind: "bad-request"; message: string }
  | { kind: "invalid"; problems: CartProblem[] }
  | { kind: "ok"; draft: OrderDraft };

const REQUEST_ID_PATTERN = /^[A-Za-z0-9-]{8,64}$/;

function badRequest(message: string): OrderCheckResult {
  return { kind: "bad-request", message };
}

// "input" is whatever the browser sent. We trust none of it.
export function validateOrderInput(input: unknown, now: Date): OrderCheckResult {
  if (typeof input !== "object" || input === null) {
    return badRequest("Send a JSON object");
  }
  const body = input as Record<string, unknown>;

  // 1. The cart. Prices come from the server's own menu, never from the request.
  const cart = validateCartInput({ items: body.items });
  if (cart.kind === "bad-request") return badRequest(cart.message);
  if (cart.kind === "invalid") return { kind: "invalid", problems: cart.problems };

  // 2. Payment method. Only "pay at counter" works until a payment gateway is connected.
  if (body.paymentMethod === "UPI") {
    return badRequest(
      "Online UPI payment is not connected yet. Please choose Pay at counter.",
    );
  }
  if (body.paymentMethod !== "COUNTER") {
    return badRequest("Choose a payment method");
  }

  // 3. The employee's details.
  const fullName = typeof body.fullName === "string" ? body.fullName : "";
  const phone = typeof body.phone === "string" ? body.phone : "";
  const employeeId = typeof body.employeeId === "string" ? body.employeeId : "";

  const detailsProblem =
    checkFullName(fullName) ?? checkPhone(phone) ?? checkEmployeeId(employeeId);
  if (detailsProblem) return badRequest(detailsProblem);

  // 4. The pickup slot must still be available, by the SERVER's clock.
  const pickupDate = typeof body.pickupDate === "string" ? body.pickupDate : "";
  const pickupTime = typeof body.pickupTime === "string" ? body.pickupTime : "";
  if (!isPickupSlotAvailable(pickupDate, pickupTime, now)) {
    return badRequest(
      "That pickup time is not available. Please choose another.",
    );
  }

  // 5. Notes.
  const notes = typeof body.notes === "string" ? body.notes.trim() : "";
  if (notes.length > NOTES_MAX_LENGTH) {
    return badRequest(`Notes must be ${NOTES_MAX_LENGTH} characters or fewer`);
  }

  // 6. The checkout attempt id (protects against double clicks).
  let requestId: string | undefined;
  if (body.requestId !== undefined) {
    if (
      typeof body.requestId !== "string" ||
      !REQUEST_ID_PATTERN.test(body.requestId)
    ) {
      return badRequest("Invalid request id");
    }
    requestId = body.requestId;
  }

  return {
    kind: "ok",
    draft: {
      requestId,
      items: cart.lines.map(({ foodId, name, unitPrice, quantity }) => ({
        foodId,
        name,
        unitPrice,
        quantity,
      })),
      customerName: fullName.trim(),
      customerPhone: phone.trim(),
      employeeId: employeeId.trim() === "" ? undefined : employeeId.trim(),
      pickupDate,
      pickupTime,
      notes,
    },
  };
}