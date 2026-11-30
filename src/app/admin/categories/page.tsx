import type { Metadata } from "next";
import AdminCategoriesView from "@/components/AdminCategoriesView";

export const metadata: Metadata = {
  title: "Categories | Smart Canteen Admin",
};

export default function AdminCategoriesPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-gray-900">Categories</h1>
      <p className="mt-1 text-sm text-gray-600">
        Group your food on the menu. Categories are deactivated instead of
        deleted, so old orders stay intact.
      </p>

      <p className="mt-4 rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-900">
        Demo data: changes here do not appear on the student menu yet, and a
        page refresh resets them. The menu is connected to the database in a
        later phase.
      </p>

      <div className="mt-6">
        <AdminCategoriesView />
      </div>
    </main>
  );
}