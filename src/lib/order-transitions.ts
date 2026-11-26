import type { Order, OrderStatus } from "@/types/order";

// Which status an order may move to from each status.
const allowedNext: Record<OrderStatus, OrderStatus[]> = {
  PLACED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["COMPLETED", "NO_SHOW"],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: [],
};

export function getNextStatuses(order: Order): OrderStatus[] {
  return allowedNext[order.orderStatus];
}

// Returns the reason a move is not allowed, or undefined when it is allowed.
// The real server repeats these checks in Phase 8, because a browser can be tampered with.
export function getBlockReason(
  order: Order,
  next: OrderStatus,
): string | undefined {
  if (!allowedNext[order.orderStatus].includes(next)) {
    return "Not allowed from the current status";
  }

  // Paid orders need a refund before they can be cancelled (refunds come later).
  if (next === "CANCELLED" && order.paymentStatus === "SUCCESS") {
    return "Paid orders need a refund first (refunds are added in a later phase)";
  }

  // A UPI order only moves forward once its payment has succeeded.
  if (
    order.paymentMethod === "UPI" &&
    order.paymentStatus !== "SUCCESS" &&
    next !== "CANCELLED"
  ) {
    return "Waiting for the UPI payment to succeed";
  }

  // A counter order cannot be completed until the canteen has marked it paid.
  if (
    order.paymentMethod === "COUNTER" &&
    next === "COMPLETED" &&
    order.paymentStatus !== "SUCCESS"
  ) {
    return "Mark the counter payment as paid first";
  }

  return undefined;
}