"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, BellOff, X } from "lucide-react";
import { useAdminOrders } from "@/components/AdminOrdersProvider";
import { formatPrice } from "@/lib/format";
import { PAYMENT_METHOD_LABELS } from "@/types/order";

export default function AdminAlertPanel() {
  const pathname = usePathname();
  const {
    soundEnabled,
    toggleSound,
    testSound,
    newOrderAlert,
    dismissAlert,
    loadError,
    actionError,
    dismissActionError,
  } = useAdminOrders();

  // No panel on the login page.
  if (pathname === "/admin/login") return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 w-72 max-w-[calc(100vw-2rem)] space-y-2">
      {newOrderAlert && (
        <div
          role="status"
          className="rounded-xl border border-orange-300 bg-orange-50 p-4 shadow-lg"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-orange-900">
                New order #{newOrderAlert.orderNumber}
              </p>
              <p className="text-sm text-orange-800">
                {newOrderAlert.customerName
                  ? `${newOrderAlert.customerName} | `
                  : ""}
                {formatPrice(newOrderAlert.total)} |{" "}
                {PAYMENT_METHOD_LABELS[newOrderAlert.paymentMethod]}
              </p>
            </div>
            <button
              type="button"
              onClick={dismissAlert}
              aria-label="Dismiss new order alert"
              className="rounded-md p-1 text-orange-700 hover:bg-orange-100"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
          <Link
            href="/admin/orders"
            onClick={dismissAlert}
            className="mt-2 inline-block text-sm font-semibold text-orange-700 underline hover:text-orange-900"
          >
            View orders
          </Link>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800 shadow-lg"
        >
          <p>{actionError}</p>
          <button
            type="button"
            onClick={dismissActionError}
            aria-label="Dismiss error"
            className="rounded-md p-1 text-red-700 hover:bg-red-100"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      {loadError && (
        <p
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 shadow-lg"
        >
          {loadError}
        </p>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-lg">
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundEnabled}
          className={`flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
            soundEnabled
              ? "bg-green-100 text-green-800 hover:bg-green-200"
              : "bg-orange-500 text-white hover:bg-orange-600"
          }`}
        >
          {soundEnabled ? (
            <Bell size={16} aria-hidden="true" />
          ) : (
            <BellOff size={16} aria-hidden="true" />
          )}
          {soundEnabled ? "Sound alerts on" : "Turn on sound alerts"}
        </button>

        <p className="mt-2 text-xs text-gray-500">
          {soundEnabled
            ? "You will hear a chime when a new order arrives. Keep this tab open. Click again to turn it off."
            : "Browsers need one click before they allow sound. Click the button to turn alerts on."}
        </p>

        {soundEnabled && (
          <button
            type="button"
            onClick={testSound}
            className="mt-2 text-xs font-medium text-gray-600 underline hover:text-gray-900"
          >
            Test sound
          </button>
        )}
      </div>
    </div>
  );
}