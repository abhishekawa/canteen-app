"use client";

import { Banknote, Smartphone } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { PaymentMethodType } from "@/types/order";

interface PaymentMethodProps {
  value: PaymentMethodType;
  onChange: (method: PaymentMethodType) => void;
}

const options: {
  value: PaymentMethodType;
  title: string;
  text: string;
  Icon: LucideIcon;
  available: boolean;
}[] = [
  {
    value: "UPI",
    title: "UPI",
    text: "Pay securely using UPI. Coming soon: online payment is not connected yet.",
    Icon: Smartphone,
    available: false,
  },
  {
    value: "COUNTER",
    title: "Pay at counter",
    text: "Pay when you collect your order",
    Icon: Banknote,
    available: true,
  },
];

export default function PaymentMethod({ value, onChange }: PaymentMethodProps) {
  return (
    <fieldset>
      <legend className="sr-only">Payment method</legend>

      <div className="space-y-3">
        {options.map(({ value: optionValue, title, text, Icon, available }) => {
          const isSelected = value === optionValue;

          return (
            <label
              key={optionValue}
              htmlFor={`payment-${optionValue}`}
              className={`flex items-start gap-3 rounded-xl border-2 p-4 transition-colors focus-within:ring-2 focus-within:ring-orange-200 ${
                !available
                  ? "cursor-not-allowed border-gray-200 bg-gray-50 opacity-60"
                  : isSelected
                    ? "cursor-pointer border-orange-500 bg-orange-50"
                    : "cursor-pointer border-orange-100 bg-white hover:bg-orange-50"
              }`}
            >
              <input
                id={`payment-${optionValue}`}
                type="radio"
                name="paymentMethod"
                value={optionValue}
                checked={isSelected}
                disabled={!available}
                onChange={() => onChange(optionValue)}
                className="mt-1 h-4 w-4 accent-orange-500"
              />
              <span>
                <span className="flex items-center gap-2 font-semibold text-gray-900">
                  <Icon size={18} aria-hidden="true" />
                  {title}
                </span>
                <span className="mt-1 block text-sm text-gray-600">{text}</span>
              </span>
            </label>
          );
        })}
      </div>

      <p className="mt-3 text-sm text-gray-500">
        No online payment now. The canteen approves your order, and you pay at
        the counter when you collect it. Uncollected orders may be charged as a
        penalty.
      </p>
    </fieldset>
  );
}