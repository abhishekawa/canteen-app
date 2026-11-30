import type { Metadata } from "next";
import AdminFoodView from "@/components/AdminFoodView";

export const metadata: Metadata = {
  title: "Food | Smart Canteen Admin",
};

export default function AdminFoodPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-gray-900">Food</h1>
      <p className="mt-1 text-sm text-gray-600">
        Add food, change prices and availability, or deactivate items.
      </p>

      <p className="mt-4 rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-900">
        Demo data: changes here do not appear on the student menu yet, and a
        page refresh resets them. The menu is connected to the database in a
        later phase.
      </p>

      <div className="mt-6">
        <AdminFoodView />
      </div>
    </main>
  );
}