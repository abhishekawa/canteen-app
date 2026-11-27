import { getOrderTotal } from "@/lib/mock-orders";
import type { Order, PaymentMethodType, PaymentStatus } from "@/types/order";

// One payment record. Later this comes from the real "payments" table.
export interface Payment {
  id: string;
  orderId: string;
  orderNumber: string;
  amount: number;
  method: PaymentMethodType;
  status: PaymentStatus;
  gateway: string;
  referenceId: string | null; // placeholder for now. The real one comes from the gateway
  dateTime: string | null; // "2026-11-26T12:40", or null if nothing has happened yet
}

export function getPaymentFromOrder(order: Order): Payment {
  const isUpi = order.paymentMethod === "UPI";
  const moneyMoved =
    order.paymentStatus === "SUCCESS" || order.paymentStatus === "REFUNDED";

  let dateTime: string | null = null;
  if (moneyMoved) {
    dateTime = order.paidAt ?? order.placedAt;
  } else if (order.paymentStatus === "FAILED") {
    dateTime = order.placedAt; // the time of the failed attempt
  }

  return {
    id: `pay-${order.id}`,
    orderId: order.id,
    orderNumber: order.orderNumber,
    amount: getOrderTotal(order),
    method: order.paymentMethod,
    status: order.paymentStatus,
    gateway: isUpi ? "Cashfree" : "Counter",
    referenceId: isUpi && moneyMoved ? `DEMO-${order.orderNumber}` : null,
    dateTime,
  };
}

// Keeps the order of the list it receives (newest first).
export function getPayments(orders: Order[]): Payment[] {
  return orders.map(getPaymentFromOrder);
}