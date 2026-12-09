"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { DEMO_TODAY } from "@/lib/admin-stats";
import { getOrderTotal } from "@/lib/mock-orders";
import {
  samplePenalties,
  sampleResolvedPenalties,
} from "@/lib/mock-penalties";
import { playNewOrderSound, prepareSound } from "@/lib/notification-sound";
import { getBlockReason } from "@/lib/order-transitions";
import type { Order, OrderStatus, PaymentMethodType } from "@/types/order";
import type { Penalty } from "@/types/penalty";

const POLL_MS = 4000; // how often the admin area asks the server for orders

export interface NewOrderAlert {
  orderId: string;
  orderNumber: string;
  total: number;
  paymentMethod: PaymentMethodType;
  customerName?: string;
}

interface AdminOrdersContextValue {
  orders: Order[];
  isLoaded: boolean;
  loadError: string | null;
  actionError: string | null;
  dismissActionError: () => void;
  // These return a message when something is not allowed, or undefined when it worked.
  changeStatus: (orderId: string, next: OrderStatus) => string | undefined;
  markCounterPaid: (orderId: string) => string | undefined;
  penalties: Penalty[];
  markPenaltyPaid: (penaltyId: string) => string | undefined;
  waivePenalty: (penaltyId: string) => string | undefined;
  soundEnabled: boolean;
  toggleSound: () => void;
  testSound: () => void;
  newOrderAlert: NewOrderAlert | null;
  dismissAlert: () => void;
}

const AdminOrdersContext = createContext<AdminOrdersContextValue | null>(null);

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

// "2026-12-09T14:05": today's date plus the current clock time.
function currentTimeText(): string {
  const clock = new Date();
  return `${DEMO_TODAY}T${pad(clock.getHours())}:${pad(clock.getMinutes())}`;
}

export function AdminOrdersProvider({ children }: { children: ReactNode }) {
  // Newest first. The server is the source of truth: it is asked every few seconds.
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Penalties are still sample data until the database is connected.
  const [penalties, setPenalties] = useState<Penalty[]>(() => [
    ...samplePenalties,
    ...sampleResolvedPenalties,
  ]);

  const [soundEnabled, setSoundEnabled] = useState(false);
  const [newOrderAlert, setNewOrderAlert] = useState<NewOrderAlert | null>(null);

  // The ids of orders already seen, so only NEW orders trigger the alert.
  const knownIds = useRef<Set<string> | null>(null);
  const soundOn = useRef(false);

  useEffect(() => {
    soundOn.current = soundEnabled;
  }, [soundEnabled]);

  // Asks the server for all orders and raises the alert for new ones.
  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/orders", { cache: "no-store" });
      if (!response.ok) throw new Error("bad response");
      const data = (await response.json()) as { orders: Order[] };
      const list = data.orders;

      if (knownIds.current === null) {
        // First load: orders that already exist do not raise an alert.
        knownIds.current = new Set(list.map((order) => order.id));
      } else {
        const seen = knownIds.current;
        const fresh = list.filter((order) => !seen.has(order.id));
        if (fresh.length > 0) {
          fresh.forEach((order) => seen.add(order.id));
          const newest = fresh[0];
          setNewOrderAlert({
            orderId: newest.id,
            orderNumber: newest.orderNumber,
            total: getOrderTotal(newest),
            paymentMethod: newest.paymentMethod,
            customerName: newest.customerName,
          });
          if (soundOn.current) playNewOrderSound();
        }
      }

      setOrders(list);
      setLoadError(null);
    } catch {
      setLoadError("Could not load orders. Check that the server is running.");
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const timer = setInterval(refresh, POLL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [refresh]);

  // Sends a change to the server, then re-reads the real state.
  // If the server refuses, the screen goes back to what the server has.
  const sendChange = useCallback(
    async (orderId: string, body: Record<string, string>) => {
      try {
        const response = await fetch(`/api/admin/orders/${orderId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as {
            error?: string;
          } | null;
          setActionError(data?.error ?? "The change could not be saved.");
        }
      } catch {
        setActionError(
          "The change could not be saved. Check that the server is running.",
        );
      }
      await refresh();
    },
    [refresh],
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

      setActionError(null);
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

      void sendChange(orderId, { action: "status", status: next });
      return undefined;
    },
    [orders, sendChange],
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

      setActionError(null);
      setOrders((current) =>
        current.map((item) =>
          item.id === orderId
            ? { ...item, paymentStatus: "SUCCESS", paidAt: currentTimeText() }
            : item,
        ),
      );

      void sendChange(orderId, { action: "markPaid" });
      return undefined;
    },
    [orders, sendChange],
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

  const dismissActionError = useCallback(() => {
    setActionError(null);
  }, []);

  return (
    <AdminOrdersContext.Provider
      value={{
        orders,
        isLoaded,
        loadError,
        actionError,
        dismissActionError,
        changeStatus,
        markCounterPaid,
        penalties,
        markPenaltyPaid,
        waivePenalty,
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