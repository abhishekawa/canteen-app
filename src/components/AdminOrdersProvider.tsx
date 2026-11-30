"use client";

import { createContext, useCallback, useContext, useState } from "react";
import type { ReactNode } from "react";
import { DEMO_TODAY } from "@/lib/admin-stats";
import { getFoodById } from "@/lib/mock-data";
import { getOrderTotal, getOrdersNewestFirst } from "@/lib/mock-orders";
import {
  samplePenalties,
  sampleResolvedPenalties,
} from "@/lib/mock-penalties";
import { playNewOrderSound, prepareSound } from "@/lib/notification-sound";
import { getBlockReason } from "@/lib/order-transitions";
import type { Order, OrderStatus, PaymentMethodType } from "@/types/order";
import type { Penalty } from "@/types/penalty";

export interface NewOrderAlert {
  orderId: string;
  orderNumber: string;
  total: number;
  paymentMethod: PaymentMethodType;
}

interface AdminOrdersContextValue {
  orders: Order[];
  changeStatus: (orderId: string, next: OrderStatus) => string | undefined;
  markCounterPaid: (orderId: string) => string | undefined;
  penalties: Penalty[];
  markPenaltyPaid: (penaltyId: string) => string | undefined;
  waivePenalty: (penaltyId: string) => string | undefined;
  simulateNewOrder: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  testSound: () => void;
  newOrderAlert: NewOrderAlert | null;
  dismissAlert: () => void;
}

const AdminOrdersContext = createContext<AdminOrdersContextValue | null>(null);

// Sample orders for the "Simulate new order" demo button.
const sampleNewOrders: {
  paymentMethod: PaymentMethodType;
  items: { foodId: string; quantity: number }[];
}[] = [
  {
    paymentMethod: "UPI",
    items: [
      { foodId: "food-001", quantity: 2 },
      { foodId: "food-009", quantity: 1 },
    ],
  },
  {
    paymentMethod: "COUNTER",
    items: [
      { foodId: "food-004", quantity: 1 },
      { foodId: "food-007", quantity: 2 },
    ],
  },
  { paymentMethod: "UPI", items: [{ foodId: "food-013", quantity: 1 }] },
  {
    paymentMethod: "COUNTER",
    items: [
      { foodId: "food-010", quantity: 1 },
      { foodId: "food-011", quantity: 1 },
    ],
  },
];

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

// "2026-11-26T14:05": the sample "today" plus the current clock time.
function currentTimeText(): string {
  const clock = new Date();
  return `${DEMO_TODAY}T${pad(clock.getHours())}:${pad(clock.getMinutes())}`;
}

export function AdminOrdersProvider({ children }: { children: ReactNode }) {
  // Newest first. New orders are added at the top.
  const [orders, setOrders] = useState<Order[]>(() => getOrdersNewestFirst());
  const [penalties, setPenalties] = useState<Penalty[]>(() => [
    ...samplePenalties,
    ...sampleResolvedPenalties,
  ]);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [newOrderAlert, setNewOrderAlert] = useState<NewOrderAlert | null>(
    null,
  );

  const changeStatus = useCallback(
    (orderId: string, next: OrderStatus): string | undefined => {
      const order = orders.find((item) => item.id === orderId);
      if (!order) return "Order not found";

      const reason = getBlockReason(order, next);
      if (reason) return reason;

      // An unpaid counter order that was never collected creates a penalty equal
      // to 100% of the order value. Paid orders (and all UPI orders) do not.
      const createsPenalty =
        next === "NO_SHOW" &&
        order.paymentMethod === "COUNTER" &&
        order.paymentStatus === "PENDING";

      setOrders((current) =>
        current.map((item) =>
          item.id === orderId ? { ...item, orderStatus: next } : item,
        ),
      );

      if (createsPenalty) {
        setPenalties((current) =>
          // Never create two penalties for the same order.
          current.some((penalty) => penalty.orderId === order.id)
            ? current
            : [
                {
                  id: `pen-${order.id}`,
                  orderId: order.id,
                  orderNumber: order.orderNumber,
                  amount: getOrderTotal(order),
                  status: "UNPAID",
                  missedDate: order.pickupDate,
                },
                ...current,
              ],
        );
      }

      return undefined;
    },
    [orders],
  );

  const markCounterPaid = useCallback(
    (orderId: string): string | undefined => {
      const order = orders.find((item) => item.id === orderId);
      if (!order) return "Order not found";
      if (order.paymentMethod !== "COUNTER") {
        return "Only counter payments are marked as paid by the canteen";
      }
      if (order.paymentStatus !== "PENDING") return "This payment is not pending";
      if (order.orderStatus === "CANCELLED" || order.orderStatus === "NO_SHOW") {
        return "This order is closed";
      }

      setOrders((current) =>
        current.map((item) =>
          item.id === orderId
            ? { ...item, paymentStatus: "SUCCESS", paidAt: currentTimeText() }
            : item,
        ),
      );
      return undefined;
    },
    [orders],
  );

  // The admin received the penalty money at the counter.
  const markPenaltyPaid = useCallback(
    (penaltyId: string): string | undefined => {
      const penalty = penalties.find((item) => item.id === penaltyId);
      if (!penalty) return "Penalty not found";
      if (penalty.status !== "UNPAID") return "This penalty is already settled";

      setPenalties((current) =>
        current.map((item) =>
          item.id === penaltyId
            ? {
                ...item,
                status: "PAID",
                resolvedAt: currentTimeText(),
                resolvedHow: "COUNTER",
              }
            : item,
        ),
      );
      return undefined;
    },
    [penalties],
  );

  // The canteen decides the employee does not have to pay this penalty.
  const waivePenalty = useCallback(
    (penaltyId: string): string | undefined => {
      const penalty = penalties.find((item) => item.id === penaltyId);
      if (!penalty) return "Penalty not found";
      if (penalty.status !== "UNPAID") return "This penalty is already settled";

      setPenalties((current) =>
        current.map((item) =>
          item.id === penaltyId
            ? {
                ...item,
                status: "WAIVED",
                resolvedAt: currentTimeText(),
                resolvedHow: "WAIVED",
              }
            : item,
        ),
      );
      return undefined;
    },
    [penalties],
  );

  // Demo only. In the real app a new order arriving from the database triggers
  // the same alert (Phases 7 and 8), and this function is deleted.
  const simulateNewOrder = useCallback(() => {
    const highest = orders.reduce(
      (max, item) =>
        Math.max(max, Number(item.orderNumber.replace(/\D/g, ""))),
      0,
    );
    const number = highest + 1;
    const template = sampleNewOrders[number % sampleNewOrders.length];

    const items = template.items.flatMap(({ foodId, quantity }, index) => {
      const food = getFoodById(foodId);
      return food
        ? [
            {
              id: `oi-${number}-${index + 1}`,
              foodId,
              name: food.name,
              unitPrice: food.price, // the price at the time of the order
              quantity,
            },
          ]
        : [];
    });

    const order: Order = {
      id: `order-${number}`,
      orderNumber: `A${number}`,
      items,
      pickupDate: DEMO_TODAY,
      pickupTime: "15:00",
      notes: "",
      orderStatus: "CONFIRMED",
      paymentStatus: template.paymentMethod === "UPI" ? "SUCCESS" : "PENDING",
      paymentMethod: template.paymentMethod,
      placedAt: currentTimeText(),
    };

    setOrders((current) => [order, ...current]);
    setNewOrderAlert({
      orderId: order.id,
      orderNumber: order.orderNumber,
      total: getOrderTotal(order),
      paymentMethod: order.paymentMethod,
    });
    if (soundEnabled) playNewOrderSound();
  }, [orders, soundEnabled]);

  const toggleSound = useCallback(() => {
    if (soundEnabled) {
      setSoundEnabled(false);
      return;
    }
    // This click is the gesture browsers require before they allow sound.
    if (prepareSound()) {
      setSoundEnabled(true);
      playNewOrderSound();
    }
  }, [soundEnabled]);

  const testSound = useCallback(() => {
    playNewOrderSound();
  }, []);

  const dismissAlert = useCallback(() => {
    setNewOrderAlert(null);
  }, []);

  return (
    <AdminOrdersContext.Provider
      value={{
        orders,
        changeStatus,
        markCounterPaid,
        penalties,
        markPenaltyPaid,
        waivePenalty,
        simulateNewOrder,
        soundEnabled,
        toggleSound,
        testSound,
        newOrderAlert,
        dismissAlert,
      }}
    >
      {children}
    </AdminOrdersContext.Provider>
  );
}

export function useAdminOrders(): AdminOrdersContextValue {
  const value = useContext(AdminOrdersContext);
  if (value === null) {
    throw new Error("useAdminOrders must be used inside AdminOrdersProvider");
  }
  return value;
}