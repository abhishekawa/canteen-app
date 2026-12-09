// The seven order statuses (the order's journey).
export const ORDER_STATUSES = [
  "PLACED",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

// The five payment statuses (the payment's journey). A separate concept.
export const PAYMENT_STATUSES = [
  "PENDING",
  "PROCESSING",
  "SUCCESS",
  "FAILED",
  "REFUNDED",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

// How the employee pays. UPI is online; COUNTER means pay at the canteen counter.
export const PAYMENT_METHODS = ["UPI", "COUNTER"] as const;
export type PaymentMethodType = (typeof PAYMENT_METHODS)[number];

// What the user sees for each status or method.
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PLACED: "Placed",
  CONFIRMED: "Confirmed",
  PREPARING: "Preparing",
  READY: "Ready for pickup",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No-show",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "Payment pending",
  PROCESSING: "Processing",
  SUCCESS: "Paid",
  FAILED: "Payment failed",
  REFUNDED: "Refunded",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethodType, string> = {
  UPI: "UPI",
  COUNTER: "Pay at counter",
};

export interface OrderItem {
  id: string;
  foodId: string;
  name: string;
  unitPrice: number; // the price AT THE TIME OF PURCHASE, never today's menu price
  quantity: number;
}

export interface Order {
  id: string; // used in the web address
  orderNumber: string; // the short number shown to people, like "A1001"
  items: OrderItem[];
  pickupDate: string; // "2026-11-26"
  pickupTime: string; // "13:15"
  notes: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethodType;
  placedAt: string; // "2026-11-26T12:40" (local time, no time zone conversion)
  paidAt?: string; // when the payment was recorded as paid, same format as placedAt
  requestId?: string; // lets the server ignore a repeated submit of the same checkout
  customerName?: string;
  customerPhone?: string;
  employeeId?: string;
}