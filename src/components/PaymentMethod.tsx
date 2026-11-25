import { ShieldCheck, Smartphone } from "lucide-react";

// UPI is the only payment method, so this is one pre-selected option.
export default function PaymentMethod() {
  return (
    <fieldset>
      <legend className="sr-only">Payment method</legend>

      <label
        htmlFor="payment-upi"
        className="flex cursor-pointer items-start gap-3 rounded-xl border-2 border-orange-500 bg-orange-50 p-4"
      >
        <input
          id="payment-upi"
          type="radio"
          name="paymentMethod"
          value="UPI"
          checked
          readOnly
          className="mt-1 h-4 w-4 accent-orange-500"
        />
        <span>
          <span className="flex items-center gap-2 font-semibold text-gray-900">
            <Smartphone size={18} aria-hidden="true" />
            UPI
          </span>
          <span className="mt-1 block text-sm text-gray-600">
            Pay securely using UPI
          </span>
        </span>
      </label>

      <p className="mt-3 flex items-start gap-2 text-sm text-gray-500">
        <ShieldCheck size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
        You will complete the payment on a secure payment page. We never ask
        for or store your UPI PIN.
      </p>
    </fieldset>
  );
}