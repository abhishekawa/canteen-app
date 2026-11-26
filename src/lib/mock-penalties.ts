import type { Penalty } from "@/types/penalty";

// Sample unpaid penalties for this step only.
// Later the server works these out from real no-show orders.
export const samplePenalties: Penalty[] = [
  {
    id: "pen-001",
    orderNumber: "A097",
    amount: 45,
    status: "UNPAID",
    missedDate: "2026-11-24",
  },
  {
    id: "pen-002",
    orderNumber: "A099",
    amount: 85,
    status: "UNPAID",
    missedDate: "2026-11-25",
  },
];

// Adds up the amounts, so several missed orders become one total.
export function getPenaltyTotal(penalties: Penalty[]): number {
  return penalties.reduce((sum, penalty) => sum + penalty.amount, 0);
}