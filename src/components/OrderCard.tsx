import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/StatusBadge";
import { formatPrice } from "@/lib/format";
import { getOrderTotal, isActiveOrder } from "@/lib/mock-orders";
import {
  formatDateValue,
  formatPlacedAt,
  formatTimeValue,
} from "@/lib/order-format";
import type { Order } from "@/types/order";

export default function OrderCard({ order }: { order: Order }) {
  const isActive = isActiveOrder(order);
  const summary = order.items
    .map((item) => `${item.name} × ${item.quantity}`)
    .join(", ");

  return (
    <article className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">
            Order #{order.orderNumber}
          </h3>
          <p className="text-sm text-gray-500">
            Placed {formatPlacedAt(order.placedAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <OrderStatusBadge status={order.orderStatus} />
          <PaymentStatusBadge status={order.paymentStatus} />
        </div>
      </div>

      <p className="mt-3 text-sm text-gray-700">{summary}</p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-orange-100 pt-4 text-sm">
        <p className="text-gray-600">
          Pickup:{" "}
          <span className="font-medium text-gray-900">
            {formatDateValue(order.pickupDate)},{" "}
            {formatTimeValue(order.pickupTime)}
          </span>
          <span className="mx-2 text-gray-300" aria-hidden="true">
            |
          </span>
          Total:{" "}
          <span className="font-semibold text-gray-900">
            {formatPrice(getOrderTotal(order))}
          </span>
        </p>

        <Link
          href={`/orders/${order.id}`}
          aria-label={`${isActive ? "Track" : "View details of"} order ${order.orderNumber}`}
          className="inline-flex items-center gap-1 font-semibold text-orange-600 hover:text-orange-700"
        >
          {isActive ? "Track order" : "View details"}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}