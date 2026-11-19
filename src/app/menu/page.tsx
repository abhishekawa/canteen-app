import type { Metadata } from "next";
import MenuBrowser from "@/components/MenuBrowser";
import { foodItems } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Menu | Smart Canteen",
  description: "Browse today's menu and order ahead from your office canteen.",
};

export default function MenuPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-gray-900">Menu</h1>
      <p className="mt-2 text-gray-600">
        Search or pick a category, then add what you like to your cart.
      </p>

      <div className="mt-8">
        <MenuBrowser foods={foodItems} />
      </div>
    </main>
  );
}