import type { Metadata } from "next";
import AdminPaymentsView from "@/components/AdminPaymentsView";

export const metadata: Metadata = {
  title: "Payments | Smart Canteen Admin",
};

export default function AdminPaymentsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-gray-900">Payments</h1>
      <p className="mt-1 text-sm text-gray-600">
        Sample data. Real payments from the payment gateway are connected in a
        later phase.
      </p>

      <div className="mt-6">
        <AdminPaymentsView />
      </div>
    </main>
  );
}