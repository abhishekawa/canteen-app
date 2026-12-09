"use client";

import { useState } from "react";
import { useAdminOrders } from "@/components/AdminOrdersProvider";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/StatusBadge";
import { formatPrice } from "@/lib/format";
import { getOrderTotal } from "@/lib/mock-orders";
import {
  formatDateValue,
  formatPlacedAt,
  formatTimeValue,
} from "@/lib/order-format";
import { getBlockReason, getNextStatuses } from "@/lib/order-transitions";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from "@/types/order";
import type { Order, OrderStatus } from "@/types/order";

type Filter = "ALL" | OrderStatus;
const filters: Filter[] = ["ALL", ...ORDER_STATUSES];

// The button text for moving an order to each status.
const actionLabels: Record<OrderStatus, string> = {
  PLACED: "Mark placed",
  CONFIRMED: "Confirm order",
  PREPARING: "Start preparing",
  READY: "Mark ready",
  COMPLETED: "Mark collected",
  CANCELLED: "Cancel order",
  NO_SHOW: "Mark no-show",
};

const primaryButton =
  "rounded-lg bg-orange-500 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 disabled:hover:bg-gray-200";
const dangerButton =
  "rounded-lg border border-red-300 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-400 disabled:hover:bg-white";

export default function AdminOrdersView() {
  const { orders } = useAdminOrders();
  const [filter, setFilter] = useState<Filter>("ALL");

  const visibleOrders =
    filter === "ALL"
      ? orders
      : orders.filter((order) => order.orderStatus === filter);

  function countFor(value: Filter): number {
    return value === "ALL"
      ? orders.length
      : orders.filter((order) => order.orderStatus === value).length;
  }

  return (
    <div>
      <div
        className="flex gap-2 overflow-x-auto pb-1"
        role="group"
        aria-label="Filter by order status"
      >
        {filters.map((value) => {
          const isSelected = value === filter;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={isSelected}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                isSelected
                  ? "border-orange-500 bg-orange-500 text-white"
                  : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              {value === "ALL" ? "All" : ORDER_STATUS_LABELS[value]} (
              {countFor(value)})
            </button>
          );
        })}
      </div>

      {visibleOrders.length > 0 ? (
        <ul className="mt-6 space-y-4">
          {visibleOrders.map((order) => (
            <AdminOrderCard key={order.id} order={order} />
          ))}
        </ul>
      ) : (
        <p className="mt-6 rounded-xl border border-dashed border-gray-300 bg-white px-4 py-10 text-center text-sm text-gray-600">
          No orders with this status.
        </p>
      )}
    </div>
  );
}

function AdminOrderCard({ order }: { order: Order }) {
  const { changeStatus, markCounterPaid } = useAdminOrders();
  const [error, setError] = useState<string | null>(null);

  const nextStatuses = getNextStatuses(order);
  const blockedReasons = nextStatuses.flatMap((next) => {
    const reason = getBlockReason(order, next);
    return reason ? [{ next, reason }] : [];
  });

  const canMarkPaid =
    order.paymentMethod === "COUNTER" &&
    order.paymentStatus === "PENDING" &&
    order.orderStatus !== "CANCELLED" &&
    order.orderStatus !== "NO_SHOW";

   function handleStatus(next: OrderStatus) {
    if (
      next === "CANCELLED" &&
      !window.confirm(`Cancel order #${order.orderNumber}?`)
    ) {
      return;
    }

    if (next === "NO_SHOW") {
      // An unpaid counter order that was not collected creates a penalty.
      const createsPenalty =
        order.paymentMethod === "COUNTER" && order.paymentStatus === "PENDING";
      const penaltyText = createsPenalty
        ? ` A penalty of ${formatPrice(getOrderTotal(order))} will be created, and the employee must pay it before placing another order.`
        : " No penalty applies because this order is already paid.";

      if (
        !window.confirm(
          `Mark order #${order.orderNumber} as a no-show? It was not collected.${penaltyText}`,
        )
      ) {
        return;
      }
    }

    setError(changeStatus(order.id, next) ?? null);
  }

  function handleMarkPaid() {
    setError(markCounterPaid(order.id) ?? null);
  }

  return (
    <li className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Order #{order.orderNumber}
          </h2>
          <p className="text-sm text-gray-500">
            Placed {formatPlacedAt(order.placedAt)}
          </p>
                    {order.customerName && (
            <p className="mt-1 text-sm font-medium text-gray-900">
              {order.customerName}
              {order.customerPhone ? `, ${order.customerPhone}` : ""}
              {order.employeeId ? ` (ID ${order.employeeId})` : ""}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <OrderStatusBadge status={order.orderStatus} />
          <PaymentStatusBadge status={order.paymentStatus} />
        </div>
      </div>

      <ul className="mt-3 text-sm text-gray-700">
        {order.items.map((item) => (
          <li key={item.id}>
            {item.name} × {item.quantity}
          </li>
        ))}
      </ul>

      {order.notes.trim() !== "" && (
        <p className="mt-2 text-sm text-gray-600">
          <span className="font-medium text-gray-900">Notes: </span>
          {order.notes}
        </p>
      )}

      <p className="mt-3 text-sm text-gray-600">
        Pickup:{" "}
        <span className="font-medium text-gray-900">
          {formatDateValue(order.pickupDate)},{" "}
          {formatTimeValue(order.pickupTime)}
        </span>
        <span className="mx-2 text-gray-300" aria-hidden="true">
          |
        </span>
        {PAYMENT_METHOD_LABELS[order.paymentMethod]}
        <span className="mx-2 text-gray-300" aria-hidden="true">
          |
        </span>
        Total:{" "}
        <span className="font-semibold text-gray-900">
          {formatPrice(getOrderTotal(order))}
        </span>
      </p>

      {canMarkPaid && (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Not paid. Collect {formatPrice(getOrderTotal(order))} at the counter,
          then mark it paid.
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
        {canMarkPaid && (
          <button type="button" onClick={handleMarkPaid} className={primaryButton}>
            Mark paid at counter
          </button>
        )}

        {nextStatuses.map((next) => {
          const isBlocked = getBlockReason(order, next) !== undefined;
          const isDanger = next === "CANCELLED" || next === "NO_SHOW";
          return (
            <button
              key={next}
              type="button"
              disabled={isBlocked}
              onClick={() => handleStatus(next)}
              className={isDanger ? dangerButton : primaryButton}
            >
              {actionLabels[next]}
            </button>
          );
        })}

        {nextStatuses.length === 0 && !canMarkPaid && (
          <p className="text-sm text-gray-500">No further actions.</p>
        )}
      </div>

      {blockedReasons.length > 0 && (
        <ul className="mt-3 space-y-1 text-xs text-gray-500">
          {blockedReasons.map(({ next, reason }) => (
            <li key={next}>
              <span className="font-medium">{actionLabels[next]}:</span>{" "}
              {reason}
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}
    </li>
  );
}