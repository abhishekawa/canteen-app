"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList } from "lucide-react";
import OrderCard from "@/components/OrderCard";
import { isActiveOrder } from "@/lib/mock-orders";
import { getMyOrderIds } from "@/lib/my-orders";
import type { Order } from "@/types/order";

const POLL_MS = 5000;

export default function MyOrdersView() {
  const [orders, setOrders] = useState<Order[] | null>(null); // null = still loading
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    const ids = getMyOrderIds();
    if (ids.length === 0) {
      setOrders([]);
      return;
    }

    try {
      const response = await fetch(
        `/api/orders?ids=${encodeURIComponent(ids.join(","))}`,
        { cache: "no-store" },
      );
      if (!response.ok) throw new Error("bad response");
      const data = (await response.json()) as { orders: Order[] };

      // Newest first.
      setOrders(
        [...data.orders].sort((a, b) => b.placedAt.localeCompare(a.placedAt)),
      );
      setFailed(false);
    } catch {
      setFailed(true);
      setOrders((current) => current ?? []);
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const timer = setInterval(load, POLL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [load]);

  if (orders === null) {
    return (
      <p
        role="status"
        className="mt-8 rounded-2xl border border-orange-100 bg-white px-6 py-16 text-center text-gray-600"
      >
        Loading your orders...
      </p>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-orange-200 bg-white px-6 py-16 text-center">
        <ClipboardList size={44} className="text-orange-400" aria-hidden="true" />
        <h2 className="mt-4 text-lg font-semibold text-gray-900">
          No orders yet
        </h2>
        <p className="mt-1 max-w-sm text-sm text-gray-600">
          When you place an order, you can track it here.
        </p>
        {failed && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            Could not load your orders. Check that the server is running.
          </p>
        )}
        <Link
          href="/menu"
          className="mt-6 rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-orange-600"
        >
          Browse menu
        </Link>
      </div>
    );
  }

  const activeOrders = orders.filter(isActiveOrder);
  const previousOrders = orders.filter((order) => !isActiveOrder(order));

  return (
    <div>
      {failed && (
        <p role="alert" className="mt-6 text-sm text-red-600">
          Could not refresh your orders. Showing the last known status.
        </p>
      )}

      <section className="mt-8">
        <h2 className="text-xl font-semibold text-gray-900">
          Active orders ({activeOrders.length})
        </h2>
        {activeOrders.length > 0 ? (
          <div className="mt-4 space-y-4">
            {activeOrders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-xl bg-white px-4 py-6 text-center text-sm text-gray-600 shadow-sm">
            No active orders right now.
          </p>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-gray-900">
          Previous orders ({previousOrders.length})
        </h2>
        {previousOrders.length > 0 ? (
          <div className="mt-4 space-y-4">
            {previousOrders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-xl bg-white px-4 py-6 text-center text-sm text-gray-600 shadow-sm">
            Your completed and cancelled orders will appear here.
          </p>
        )}
      </section>
    </div>
  );
}