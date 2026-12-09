import type { Metadata } from "next";
import MyOrdersView from "@/components/MyOrdersView";

export const metadata: Metadata = {
  title: "My Orders | Smart Canteen",
  description: "Track your active orders and see your past orders.",
};

export default function OrdersPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-gray-900">My orders</h1>
      <p className="mt-1 text-sm text-gray-600">
        Orders placed from this browser. This page updates by itself when the
        canteen changes an order.
      </p>

      <MyOrdersView />
    </main>
  );
}