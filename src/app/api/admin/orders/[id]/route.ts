import { jsonError } from "@/lib/api";
import { changeOrder, isDemoStoreEnabled, localTimeText } from "@/lib/order-store";
import type { ChangeResult } from "@/lib/order-store";
import { getBlockReason } from "@/lib/order-transitions";
import { ORDER_STATUSES } from "@/types/order";
import type { OrderStatus } from "@/types/order";

export const dynamic = "force-dynamic";

function respond(result: ChangeResult): Response {
  switch (result.kind) {
    case "ok":
      return Response.json({ order: result.order });
    case "error":
      return jsonError(result.message, 409);
    case "not-found":
      return jsonError("Order not found", 404);
  }
}

// PATCH /api/admin/orders/<id>
// Body: { "action": "status", "status": "CONFIRMED" }  or  { "action": "markPaid" }
// The rules are checked here on the SERVER, because a browser can be tampered with.
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!isDemoStoreEnabled()) return jsonError("Not found", 404);

  const { id } = await context.params;

  const text = await request.text();
  if (text.length > 1000) return jsonError("Request is too large", 413);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return jsonError("Request body must be valid JSON", 400);
  }
  if (typeof body !== "object" || body === null) {
    return jsonError("Send a JSON object", 400);
  }

  const { action, status } = body as Record<string, unknown>;

  if (action === "status") {
    if (
      typeof status !== "string" ||
      !ORDER_STATUSES.includes(status as OrderStatus)
    ) {
      return jsonError("Unknown status", 400);
    }
    const next = status as OrderStatus;

    const result = await changeOrder(id, (order) => {
      const reason = getBlockReason(order, next);
      if (reason) return { error: reason };
      return { order: { ...order, orderStatus: next } };
    });
    return respond(result);
  }

  if (action === "markPaid") {
    const result = await changeOrder(id, (order) => {
      if (order.paymentMethod !== "COUNTER") {
        return { error: "Only counter payments are marked as paid by the canteen" };
      }
      if (order.paymentStatus !== "PENDING") {
        return { error: "This payment is not pending" };
      }
      if (order.orderStatus === "CANCELLED" || order.orderStatus === "NO_SHOW") {
        return { error: "This order is closed" };
      }
      return {
        order: { ...order, paymentStatus: "SUCCESS", paidAt: localTimeText() },
      };
    });
    return respond(result);
  }

  return jsonError('"action" must be "status" or "markPaid"', 400);
}