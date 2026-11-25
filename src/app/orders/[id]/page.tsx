import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import OrderDetailsCard from "@/components/OrderDetailsCard";
import OrderTracker from "@/components/OrderTracker";
import { getOrderById } from "@/lib/mock-orders";
import { formatPlacedAt } from "@/lib/order-format";

type OrderPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: OrderPageProps): Promise<Metadata> {
  const { id } = await params;
  const order = getOrderById(id);

  return {
    title: order
      ? `Order #${order.orderNumber} | Smart Canteen`
      : "Order not found | Smart Canteen",
  };
}

export default async function OrderTrackingPage({ params }: OrderPageProps) {
  const { id } = await params;
  const order = getOrderById(id);

  if (!order) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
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