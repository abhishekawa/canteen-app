// A penalty is money owed for an order that was not collected.
export const PENALTY_STATUSES = ["UNPAID", "PAID", "WAIVED"] as const;
export type PenaltyStatus = (typeof PENALTY_STATUSES)[number];

// How a penalty was settled. UPI is added now for later; it is used in Phases 9 and 10.
export type PenaltyResolution = "COUNTER" | "UPI" | "WAIVED";

export interface Penalty {
  id: string;
  orderId?: string; // the order that was not collected
  orderNumber: string; // like "A099"
  amount: number; // 100% of that order's value, in whole rupees
  status: PenaltyStatus;
  missedDate: string; // the pickup day that was missed, like "2026-11-25"
  resolvedAt?: string; // when it was settled, like "2026-11-26T14:05"
  resolvedHow?: PenaltyResolution;
}