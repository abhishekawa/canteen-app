// A penalty is money owed for an order that was not collected.
export const PENALTY_STATUSES = ["UNPAID", "PAID", "WAIVED"] as const;
export type PenaltyStatus = (typeof PENALTY_STATUSES)[number];

export interface Penalty {
  id: string;
  orderNumber: string; // the order that was not collected, like "A099"
  amount: number; // 100% of that order's value, in whole rupees
  status: PenaltyStatus;
  missedDate: string; // the pickup day that was missed, like "2026-11-25"
}