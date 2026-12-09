"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import FormField from "@/components/FormField";
import OrderSummary from "@/components/OrderSummary";
import PaymentMethod from "@/components/PaymentMethod";
import { formatPrice } from "@/lib/format";
import { makeRequestId, rememberOrderId } from "@/lib/my-orders";
import {
  PICKUP_HOURS_TEXT,
  PICKUP_RULES,
  getPickupDates,
  getPickupSlots,
} from "@/lib/pickup";
import type { PickupOption } from "@/lib/pickup";
import { NOTES_MAX_LENGTH, validateCheckout } from "@/lib/validations/checkout";
import type {
  CheckoutErrors,
  CheckoutValues,
} from "@/lib/validations/checkout";

const initialValues: CheckoutValues = {
  fullName: "",
  phone: "",
  employeeId: "",
  pickupDate: "",
  pickupTime: "",
  notes: "",
  paymentMethod: "COUNTER",
};

const cardClass =
  "rounded-2xl border border-orange-100 bg-white p-6 shadow-sm";

export default function CheckoutForm() {
  const router = useRouter();
  const { lines, total, isReady: cartReady, clearCart } = useCart();

  const [values, setValues] = useState<CheckoutValues>(initialValues);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // One id for this checkout attempt. If the button is clicked twice,
  // the server sees the same id and creates only one order.
  const [requestId] = useState(() => makeRequestId());

  // The current time. It stays null until the page has loaded in the browser,
  // so the server and browser never disagree about the available time slots.
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    const first = setTimeout(update, 0);
    const timer = setInterval(update, 60 * 1000); // refresh every minute
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);

  const dateOptions = now ? getPickupDates(now) : [];
  const timeOptions =
    now && values.pickupDate ? getPickupSlots(values.pickupDate, now) : [];
  const hasErrors = Object.keys(errors).length > 0;

  // Update one field and clear its old error. Changing the day resets the time.
  function setField(name: keyof CheckoutValues, value: string) {
    setValues((current) => ({
      ...current,
      [name]: value,
      ...(name === "pickupDate" ? { pickupTime: "" } : {}),
    }));
    setErrors((current) => {
      const next = { ...current };
      delete next[name];
      if (name === "pickupDate") delete next.pickupTime;
      return next;
    });
    setSubmitError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const checkTime = new Date(); // check against the real time right now
    setNow(checkTime);
    const foundErrors = validateCheckout(values, checkTime);
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Only ids and quantities are sent. The server looks up the real prices.
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          items: lines.map((line) => ({
            foodId: line.food.id,
            quantity: line.quantity,
          })),
          fullName: values.fullName,
          phone: values.phone,
          employeeId: values.employeeId,
          pickupDate: values.pickupDate,
          pickupTime: values.pickupTime,
          notes: values.notes,
          paymentMethod: values.paymentMethod,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        order?: { id?: string };
        error?: string;
        problems?: { message: string }[];
      } | null;

      if (response.ok && data?.order?.id) {
        rememberOrderId(data.order.id);
        clearCart();
        router.push(`/order-confirmation/${data.order.id}`);
        return; // stay in the "submitting" state while the next page loads
      }

      if (response.status === 422 && data?.problems) {
        setSubmitError(
          `${data.problems.map((problem) => problem.message).join(". ")}. Please update your cart.`,
        );
      } else {
        setSubmitError(data?.error ?? "Something went wrong. Please try again.");
      }
    } catch {
      setSubmitError(
        "Could not reach the server. Check your connection and try again.",
      );
    }

    setIsSubmitting(false);
  }

  // Wait until the saved cart has been read from the browser.
  if (!cartReady) {
    return (
      <p
        role="status"
        className="rounded-2xl border border-orange-100 bg-white px-6 py-16 text-center text-gray-600"
      >
        Loading your cart...
      </p>
    );
  }

  // Sold-out items must be removed before checking out.
  const soldOutLines = lines.filter((line) => !line.food.available);
  if (soldOutLines.length > 0) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-6 py-10 text-center">
        <h2 className="text-lg font-semibold text-amber-900">
          Some items are sold out
        </h2>
        <p className="mt-1 text-sm text-amber-900">
          Remove {soldOutLines.map((line) => line.food.name).join(", ")} from
          your cart to continue.
        </p>
        <Link
          href="/cart"
          className="mt-6 inline-block rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-orange-600"
        >
          Back to cart
        </Link>
      </div>
    );
  }

  // Empty state
  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-orange-200 bg-white px-6 py-16 text-center">
        <ShoppingBag size={44} className="text-orange-400" aria-hidden="true" />
        <h2 className="mt-4 text-lg font-semibold text-gray-900">
          Your cart is empty
        </h2>
        <p className="mt-1 max-w-sm text-sm text-gray-600">
          Add some food before you check out.
        </p>
        <Link
          href="/menu"
          className="mt-6 rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-orange-600"
        >
          Browse menu
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid gap-8 lg:grid-cols-3"
    >
      <div className="space-y-6 lg:col-span-2">
        {/* 1. Your details */}
        <section className={cardClass}>
          <h2 className="text-lg font-semibold text-gray-900">Your details</h2>
          <div className="mt-4 space-y-5">
            <FormField
              id="fullName"
              label="Full name"
              autoComplete="name"
              value={values.fullName}
              onChange={(value) => setField("fullName", value)}
              error={errors.fullName}
            />
            <FormField
              id="phone"
              label="Mobile number"
              type="tel"
              autoComplete="tel"
              placeholder="98765 43210"
              hint="The canteen may call this number about your order."
              value={values.phone}
              onChange={(value) => setField("phone", value)}
              error={errors.phone}
            />
            <FormField
              id="employeeId"
              label="Employee ID"
              optional
              autoComplete="off"
              value={values.employeeId}
              onChange={(value) => setField("employeeId", value)}
              error={errors.employeeId}
            />
          </div>
        </section>

        {/* 2. Pickup time */}
        <section className={cardClass}>
          <h2 className="text-lg font-semibold text-gray-900">Pickup time</h2>

          {now === null ? (
            <p className="mt-4 text-sm text-gray-500" role="status">
              Loading pickup times...
            </p>
          ) : (
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <SelectField
                id="pickupDate"
                label="Pickup day"
                placeholder="Choose a day"
                options={dateOptions}
                value={values.pickupDate}
                onChange={(value) => setField("pickupDate", value)}
                error={errors.pickupDate}
              />
              <SelectField
                id="pickupTime"
                label="Pickup time"
                placeholder={
                  values.pickupDate && timeOptions.length === 0
                    ? "No times left on this day"
                    : "Choose a time"
                }
                options={timeOptions}
                value={values.pickupTime}
                disabled={!values.pickupDate || timeOptions.length === 0}
                onChange={(value) => setField("pickupTime", value)}
                error={errors.pickupTime}
              />
            </div>
          )}

          <p className="mt-3 text-sm text-gray-500">
            Pickup is available from {PICKUP_HOURS_TEXT}. Orders need at least{" "}
            {PICKUP_RULES.leadMinutes} minutes to prepare.
          </p>
        </section>

        {/* 3. Notes */}
        <section className={cardClass}>
          <h2 className="text-lg font-semibold text-gray-900">
            Order notes{" "}
            <span className="text-sm font-normal text-gray-400">(optional)</span>
          </h2>
          <label htmlFor="notes" className="sr-only">
            Notes for the canteen
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            value={values.notes}
            onChange={(event) => setField("notes", event.target.value)}
            placeholder="For example: less spicy, no onion"
            aria-invalid={errors.notes ? true : undefined}
            aria-describedby={errors.notes ? "notes-error" : undefined}
            className={`mt-4 w-full rounded-lg border bg-white px-3 py-2.5 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
              errors.notes
                ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                : "border-orange-200 focus:border-orange-500 focus:ring-orange-200"
            }`}
          />
          <div className="mt-1 flex justify-between gap-4 text-sm">
            {errors.notes ? (
              <p id="notes-error" role="alert" className="text-red-600">
                {errors.notes}
              </p>
            ) : (
              <span />
            )}
            <span
              className={
                values.notes.length > NOTES_MAX_LENGTH
                  ? "text-red-600"
                  : "text-gray-400"
              }
            >
              {values.notes.length}/{NOTES_MAX_LENGTH}
            </span>
          </div>
        </section>

        {/* 4. Payment method */}
        <section className={cardClass}>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Payment method
          </h2>
          <PaymentMethod
            value={values.paymentMethod}
            onChange={(method) => setField("paymentMethod", method)}
          />
        </section>
      </div>

      {/* Summary and place-order button */}
      <aside className="h-fit rounded-2xl border border-orange-100 bg-white p-6 shadow-sm lg:sticky lg:top-24">
        <OrderSummary lines={lines} />

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:hover:bg-gray-300"
        >
          {isSubmitting
            ? "Placing your order..."
            : values.paymentMethod === "UPI"
              ? `Pay ${formatPrice(total)} with UPI`
              : `Place order (pay ${formatPrice(total)} at counter)`}
        </button>

        {hasErrors && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            Please fix the highlighted fields.
          </p>
        )}

        {submitError && (
          <p
            role="alert"
            className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {submitError}
          </p>
        )}

        <p className="mt-3 text-center text-xs text-gray-500">
          The canteen approves your order. Pay at the counter when you collect
          it.
        </p>

        <Link
          href="/cart"
          className="mt-4 flex items-center justify-center gap-1 text-sm font-medium text-gray-600 hover:text-orange-600"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Edit cart
        </Link>
      </aside>
    </form>
  );
}

// A labelled drop-down, used for the pickup day and time.
interface SelectFieldProps {
  id: string;
  label: string;
  placeholder: string;
  options: PickupOption[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

function SelectField({
  id,
  label,
  placeholder,
  options,
  value,
  onChange,
  error,
  disabled = false,
}: SelectFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      <select
        id={id}
        name={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`mt-1 w-full rounded-lg border bg-white px-3 py-2.5 text-gray-900 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400 ${
          error
            ? "border-red-400 focus:border-red-500 focus:ring-red-100"
            : "border-orange-200 focus:border-orange-500 focus:ring-orange-200"
        }`}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}