import { foodItems } from "@/lib/mock-data";
import { getOrderTotal } from "@/lib/mock-orders";
import { getPenaltyTotal } from "@/lib/mock-penalties";
import type { Order, OrderStatus } from "@/types/order";
import type { Penalty } from "@/types/penalty";

// The sample "today". Our sample orders are on this date.
// The real dashboard will use the real date and the database.
export const DEMO_TODAY = "2026-11-26";

// "allOrders" must be newest first.
export function getDashboardStats(allOrders: Order[], penalties: Penalty[]) {
  const todaysOrders = allOrders.filter((order) =>
    order.placedAt.startsWith(DEMO_TODAY),
  );

  const countToday = (...statuses: OrderStatus[]) =>
    todaysOrders.filter((order) => statuses.includes(order.orderStatus)).length;

  // Revenue counts only orders whose payment succeeded.
  const revenueToday = todaysOrders
    .filter((order) => order.paymentStatus === "SUCCESS")
    .reduce((sum, order) => sum + getOrderTotal(order), 0);

  // Counter orders that are still going to be collected and paid for.
  const counterToCollect = allOrders.filter(
    (order) =>
      order.paymentMethod === "COUNTER" &&
      order.paymentStatus === "PENDING" &&
      order.orderStatus !== "CANCELLED" &&
      order.orderStatus !== "NO_SHOW",
  );

  const unpaidPenalties = penalties.filter(
    (penalty) => penalty.status === "UNPAID",
  );

  return {
    ordersToday: todaysOrders.length,
    revenueToday,
    pendingToday: countToday("PLACED", "CONFIRMED"),
    preparingToday: countToday("PREPARING"),
    readyToday: countToday("READY"),
    completedToday: countToday("COMPLETED"),
    foodCount: foodItems.length,
    soldOutCount: foodItems.filter((food) => !food.available).length,
    counterToCollectCount: counterToCollect.length,
    counterToCollectAmount: counterToCollect.reduce(
      (sum, order) => sum + getOrderTotal(order),
      0,
    ),
    unpaidPenaltyCount: unpaidPenalties.length,
    unpaidPenaltyAmount: getPenaltyTotal(unpaidPenalties),
    recentOrders: allOrders.slice(0, 5),
  };
}