import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import AutoRefresh from "@/components/AutoRefresh";
import OrderDetailsCard from "@/components/OrderDetailsCard";
import OrderTracker from "@/components/OrderTracker";
import { formatPlacedAt } from "@/lib/order-format";
import { findOrder, isDemoStoreEnabled } from "@/lib/order-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Track order | Smart Canteen",
};

type OrderPageProps = {
  params: Promise<{ id: string }>;
};

export default async function OrderTrackingPage({ params }: OrderPageProps) {
  const { id } = await params;
  const order = isDemoStoreEnabled() ? await findOrder(id) : undefined;

  if (!order) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <AutoRefresh />

      <Link
        href="/orders"
        className="inline-flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-orange-600"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to my orders
      </Link>

      <h1 className="mt-4 text-3xl font-bold text-gray-900">
        Order #{order.orderNumber}
      </h1>
      <p className="mt-1 text-gray-600">
        Placed {formatPlacedAt(order.placedAt)}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="mb-6 text-lg font-semibold text-gray-900">
            Order progress
          </h2>
          <OrderTracker status={order.orderStatus} />
        </section>

        <div className="lg:col-span-3">
          <OrderDetailsCard order={order} />
        </div>
      </div>
    </main>
  );
}