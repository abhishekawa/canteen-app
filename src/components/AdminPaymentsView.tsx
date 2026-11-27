"use client";

import { useState } from "react";
import { Check, Clock, RefreshCw, Wallet, X } from "lucide-react";
import { useAdminOrders } from "@/components/AdminOrdersProvider";
import StatCard from "@/components/StatCard";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/StatusBadge";
import { DEMO_TODAY } from "@/lib/admin-stats";
import { formatPrice } from "@/lib/format";
import { getOrderTotal } from "@/lib/mock-orders";
import {
  formatDateValue,
  formatPlacedAt,
  formatTimeValue,
} from "@/lib/order-format";
import { getPayments } from "@/lib/payments";
import { PAYMENT_METHOD_LABELS, PAYMENT_STATUSES } from "@/types/order";
import type { Order, PaymentStatus } from "@/types/order";

type Filter = "ALL" | PaymentStatus;
const filters: Filter[] = ["ALL", ...PAYMENT_STATUSES];

const chipLabels: Record<Filter, string> = {
  ALL: "All",
  PENDING: "Pending",
  PROCESSING: "Processing",
  SUCCESS: "Paid",
  FAILED: "Failed",
  REFUNDED: "Refunded",
};

export default function AdminPaymentsView() {
  const { orders } = useAdminOrders();
  const [filter, setFilter] = useState<Filter>("ALL");

  const payments = getPayments(orders);
  const visiblePayments =
    filter === "ALL"
      ? payments
      : payments.filter((payment) => payment.status === filter);

  const countOf = (status: PaymentStatus) =>
    payments.filter((payment) => payment.status === status).length;

  function countFor(value: Filter): number {
    return value === "ALL" ? payments.length : countOf(value);
  }

  // Revenue counts successful payments recorded today.
  const revenueToday = payments
    .filter(
      (payment) =>
        payment.status === "SUCCESS" &&
        payment.dateTime !== null &&
        payment.dateTime.startsWith(DEMO_TODAY),
    )
    .reduce((sum, payment) => sum + payment.amount, 0);

  // Counter orders that are confirmed, waiting to be collected and paid for.
  const waiting = orders.filter(
    (order) =>
      order.paymentMethod === "COUNTER" &&
      order.paymentStatus === "PENDING" &&
      order.orderStatus !== "CANCELLED" &&
      order.orderStatus !== "NO_SHOW",
  );

  return (
    <div>
      {/* Summary */}
      <section
        aria-label="Payment summary"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <StatCard
          label="Today's revenue"
          value={formatPrice(revenueToday)}
          hint="Paid today"
          Icon={Wallet}
        />
        <StatCard
          label="Successful payments"
          value={String(countOf("SUCCESS"))}
          hint="All sample data"
          Icon={Check}
        />
        <StatCard
          label="Pending payments"
          value={String(countOf("PENDING") + countOf("PROCESSING"))}
          hint="Includes processing"
          Icon={Clock}
        />
        <StatCard
          label="Failed payments"
          value={String(countOf("FAILED"))}
          Icon={X}
        />
        <StatCard
          label="Refunded payments"
          value={String(countOf("REFUNDED"))}
          Icon={RefreshCw}
        />
      </section>

      {/* Counter payments waiting to be verified */}
      <section aria-labelledby="waiting-title" className="mt-10">
        <h2 id="waiting-title" className="text-xl font-semibold text-gray-900">
          Counter payments waiting to be verified ({waiting.length})
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          The employee pays at the counter. After you receive the money, mark
          it paid here.
        </p>

        {waiting.length > 0 ? (
          <ul className="mt-4 space-y-4">
            {waiting.map((order) => (
              <WaitingCard key={order.id} order={order} />
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-xl border border-dashed border-gray-300 bg-white px-4 py-8 text-center text-sm text-gray-600">
            No counter payments are waiting for verification.
          </p>
        )}
      </section>

      {/* All payments */}
      <h2 className="mt-10 text-xl font-semibold text-gray-900">All payments</h2>
      <p className="mt-1 text-sm text-gray-600">
        Reference IDs shown here are placeholders. Real ones come from the
        payment gateway later. No card or UPI details are ever stored or shown.
      </p>

      <div
        className="mt-4 flex gap-2 overflow-x-auto pb-1"
        role="group"
        aria-label="Filter by payment status"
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
              {chipLabels[value]} ({countFor(value)})
            </button>
          );
        })}
      </div>

      {visiblePayments.length > 0 ? (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full min-w-[52rem] text-left text-sm">
            <caption className="sr-only">All payments</caption>
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Order</th>
                <th scope="col" className="px-4 py-3 font-medium">Amount</th>
                <th scope="col" className="px-4 py-3 font-medium">Method</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                <th scope="col" className="px-4 py-3 font-medium">Gateway</th>
                <th scope="col" className="px-4 py-3 font-medium">Reference ID</th>
                <th scope="col" className="px-4 py-3 font-medium">Date and time</th>
              </tr>
            </thead>
            <tbody>
              {visiblePayments.map((payment) => (
                <tr
                  key={payment.id}
                  className="border-b border-gray-100 last:border-0"
                >
                  <td className="px-4 py-3 font-semibold text-gray-900">
                    #{payment.orderNumber}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {formatPrice(payment.amount)}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {PAYMENT_METHOD_LABELS[payment.method]}
                  </td>
                  <td className="px-4 py-3">
                    <PaymentStatusBadge status={payment.status} />
                  </td>
                  <td className="px-4 py-3 text-gray-700">{payment.gateway}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-700">
                    {payment.referenceId ?? "-"}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {payment.dateTime ? formatPlacedAt(payment.dateTime) : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-gray-300 bg-white px-4 py-10 text-center text-sm text-gray-600">
          No payments with this status.
        </p>
      )}
    </div>
  );
}

function WaitingCard({ order }: { order: Order }) {
  const { markCounterPaid } = useAdminOrders();
  const [error, setError] = useState<string | null>(null);
  const amount = getOrderTotal(order);

  function handleVerify() {
    const sure = window.confirm(
      `Confirm that you received ${formatPrice(amount)} at the counter for order #${order.orderNumber}?`,
    );
    if (!sure) return;
    setError(markCounterPaid(order.id) ?? null);
  }

  return (
    <li className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">
            Order #{order.orderNumber}
          </h3>
          <p className="text-sm text-gray-700">
            {order.items
              .map((item) => `${item.name} × ${item.quantity}`)
              .join(", ")}
          </p>
        </div>
        <OrderStatusBadge status={order.orderStatus} />
      </div>

      <p className="mt-3 text-sm text-gray-700">
        Collect{" "}
        <span className="font-semibold text-gray-900">{formatPrice(amount)}</span>
        <span className="mx-2 text-gray-400" aria-hidden="true">
          |
        </span>
        Pickup: {formatDateValue(order.pickupDate)},{" "}
        {formatTimeValue(order.pickupTime)}
      </p>

      <button
        type="button"
        onClick={handleVerify}
        className="mt-4 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
      >
        Mark paid (received at counter)
      </button>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}
    </li>
  );
}