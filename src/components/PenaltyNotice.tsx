"use client";

import {
  Banknote,
  Check,
  Clock,
  Info,
  RefreshCw,
  Smartphone,
} from "lucide-react";
import { formatPrice } from "@/lib/format";
import { formatDateValue } from "@/lib/order-format";
import type { PenaltyCheck } from "@/lib/use-penalty-check";

const messageStyles = {
  info: "bg-blue-50 text-blue-800",
  success: "bg-green-50 text-green-800",
  error: "bg-red-50 text-red-800",
};

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-600";
const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 transition-colors hover:bg-amber-100";

export default function PenaltyNotice({ penalty }: { penalty: PenaltyCheck }) {
  const { penalties, total, blocked, step, message, goToStep, checkAgain } =
    penalty;

  return (
    <div className="space-y-4">
      {blocked ? (
        <section
          aria-labelledby="penalty-title"
          className="rounded-2xl border border-amber-200 bg-amber-50 p-6"
        >
          <div className="flex items-start gap-3">
            <Info
              size={22}
              className="mt-0.5 shrink-0 text-amber-700"
              aria-hidden="true"
            />

            <div className="flex-1">
              <h2
                id="penalty-title"
                className="text-lg font-semibold text-amber-900"
              >
                You have an unpaid penalty of {formatPrice(total)}
              </h2>
              <p className="mt-1 text-sm text-amber-900">
                These orders were not collected. Pay the penalty to place a new
                order. You can still browse the menu and fill your cart.
              </p>

              <ul className="mt-3 space-y-1 text-sm text-amber-900">
                {penalties.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3">
                    <span>
                      Order #{item.orderNumber} (not collected,{" "}
                      {formatDateValue(item.missedDate)})
                    </span>
                    <span className="font-semibold">
                      {formatPrice(item.amount)}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Step 1: choose how to pay */}
              {step === "choose" && (
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => goToStep("upi")}
                    className={primaryButton}
                  >
                    <Smartphone size={16} aria-hidden="true" />
                    Pay {formatPrice(total)} with UPI
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep("counter")}
                    className={secondaryButton}
                  >
                    <Banknote size={16} aria-hidden="true" />
                    Pay at counter
                  </button>
                </div>
              )}

              {/* Step 2a: UPI (the real payment page comes in Phase 9) */}
              {step === "upi" && (
                <div className="mt-4">
                  <p className="rounded-lg bg-white px-4 py-3 text-sm text-gray-700">
                    <span className="font-semibold">Demo:</span> in the real app,
                    the secure UPI payment page opens here. Your penalty is
                    marked paid only after the server confirms the payment, and
                    checkout then unlocks automatically. Use the demo controls
                    below to see each result.
                  </p>
                  <button
                    type="button"
                    onClick={() => goToStep("choose")}
                    className="mt-3 text-sm font-medium text-amber-900 underline hover:text-amber-700"
                  >
                    Back to payment options
                  </button>
                </div>
              )}

              {/* Step 2b: counter (the admin verifies) */}
              {step === "counter" && (
                <div className="mt-4">
                  <p className="flex items-start gap-2 rounded-lg bg-white px-4 py-3 text-sm text-gray-700">
                    <Clock
                      size={16}
                      className="mt-0.5 shrink-0 text-amber-700"
                      aria-hidden="true"
                    />
                    <span>
                      <span className="font-semibold">
                        Waiting for the canteen.
                      </span>{" "}
                      Pay {formatPrice(total)} at the canteen counter. Ordering
                      unlocks once the canteen verifies your payment.
                    </span>
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={checkAgain}
                      className={primaryButton}
                    >
                      <RefreshCw size={16} aria-hidden="true" />
                      Check again
                    </button>
                    <button
                      type="button"
                      onClick={() => goToStep("choose")}
                      className="text-sm font-medium text-amber-900 underline hover:text-amber-700"
                    >
                      Back to payment options
                    </button>
                  </div>
                </div>
              )}

              {message && (
                <p
                  role="status"
                  className={`mt-4 rounded-lg px-4 py-3 text-sm ${messageStyles[message.tone]}`}
                >
                  {message.text}
                </p>
              )}
            </div>
          </div>
        </section>
      ) : message ? (
        <p
          role="status"
          className={`flex items-start gap-2 rounded-xl px-4 py-3 text-sm ${messageStyles[message.tone]}`}
        >
          <Check size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {message.text}
        </p>
      ) : null}

      <DemoPanel penalty={penalty} />
    </div>
  );
}

// Testing only. It pretends to be the payment gateway and the canteen.
function DemoPanel({ penalty }: { penalty: PenaltyCheck }) {
  const { step, demo } = penalty;

  const buttonClass =
    "rounded-lg border border-gray-300 bg-white px-3 py-2 text-left text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-400 disabled:hover:bg-white";

  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4">
      <p className="text-sm font-semibold text-gray-700">
        Demo controls (testing only)
      </p>
      <p className="mt-1 text-xs text-gray-500">
        These buttons pretend to be the payment gateway and the canteen,
        because there is no real server yet. They will be removed later. Choose
        a payment option above to enable the matching buttons.
      </p>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          disabled={step !== "upi"}
          onClick={demo.upiSucceeds}
          className={buttonClass}
        >
          UPI penalty payment succeeds
        </button>
        <button
          type="button"
          disabled={step !== "upi"}
          onClick={demo.upiFails}
          className={buttonClass}
        >
          UPI penalty payment fails
        </button>
        <button
          type="button"
          disabled={step !== "counter"}
          onClick={demo.canteenVerifies}
          className={buttonClass}
        >
          Canteen verifies counter payment
        </button>
        <button type="button" onClick={demo.reset} className={buttonClass}>
          Reset sample penalties
        </button>
      </div>
    </div>
  );
}