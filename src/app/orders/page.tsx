import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardList } from "lucide-react";
import OrderCard from "@/components/OrderCard";
import { getOrdersNewestFirst, isActiveOrder } from "@/lib/mock-orders";

export const metadata: Metadata = {
  title: "My Orders | Smart Canteen",
  description: "Track your active orders and see your past orders.",
};

export default function OrdersPage() {
  const allOrders = getOrdersNewestFirst();
  const activeOrders = allOrders.filter(isActiveOrder);
  const previousOrders = allOrders.filter((order) => !isActiveOrder(order));

  // Nothing at all yet
  if (allOrders.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-gray-900">My orders</h1>
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-orange-200 bg-white px-6 py-16 text-center">
          <ClipboardList size={44} className="text-orange-400" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            No orders yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-gray-600">
            When you place an order, you can track it here.
          </p>
          <Link
            href="/menu"
            className="mt-6 rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-orange-600"
          >
            Browse menu
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-gray-900">My orders</h1>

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
    </main>
  );
}