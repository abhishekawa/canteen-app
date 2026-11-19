"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShoppingBag, Trash2 } from "lucide-react";
import CartItemRow from "@/components/CartItemRow";
import { formatPrice } from "@/lib/format";
import { getFoodById } from "@/lib/mock-data";

// The cart remembers only the food id and the quantity. Never the price.
interface CartEntry {
  foodId: string;
  quantity: number;
}

// Sample items for this step only. Phase 2 replaces these with the real cart.
const sampleCart: CartEntry[] = [
  { foodId: "food-001", quantity: 1 }, // Masala Dosa
  { foodId: "food-009", quantity: 2 }, // Masala Chai
  { foodId: "food-007", quantity: 3 }, // Samosa
];

export default function CartView() {
  const [entries, setEntries] = useState<CartEntry[]>(sampleCart);

  // Look up each food by id. An id that matches no food is dropped.
  const lines = entries.flatMap((entry) => {
    const food = getFoodById(entry.foodId);
    return food ? [{ food, quantity: entry.quantity }] : [];
  });

  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce(
    (sum, line) => sum + line.food.price * line.quantity,
    0,
  );
  const total = subtotal; // no extra charges yet

  function changeQuantity(foodId: string, quantity: number) {
    setEntries((current) =>
      current.map((entry) =>
        entry.foodId === foodId ? { ...entry, quantity } : entry,
      ),
    );
  }

  function removeItem(foodId: string) {
    setEntries((current) => current.filter((entry) => entry.foodId !== foodId));
  }

  function clearCart() {
    setEntries([]);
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
          Browse the menu and add something tasty.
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
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Item list */}
      <div className="lg:col-span-2">
        <ul className="space-y-4">
          {lines.map((line) => (
            <CartItemRow
              key={line.food.id}
              food={line.food}
              quantity={line.quantity}
              onQuantityChange={(quantity) =>
                changeQuantity(line.food.id, quantity)
              }
              onRemove={() => removeItem(line.food.id)}
            />
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/menu"
            className="inline-flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-orange-600"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Continue shopping
          </Link>
          <button
            type="button"
            onClick={clearCart}
            className="inline-flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-red-600"
          >
            <Trash2 size={16} aria-hidden="true" />
            Clear cart
          </button>
        </div>
      </div>

      {/* Order summary */}
      <aside className="h-fit rounded-2xl border border-orange-100 bg-white p-6 shadow-sm lg:sticky lg:top-24">
        <h2 className="text-lg font-semibold text-gray-900">Order summary</h2>

        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-600">Items</dt>
            <dd className="font-medium text-gray-900">{itemCount}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-600">Subtotal</dt>
            <dd className="font-medium text-gray-900">
              {formatPrice(subtotal)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-orange-100 pt-3 text-base">
            <dt className="font-bold text-gray-900">Total</dt>
            <dd className="font-bold text-gray-900">{formatPrice(total)}</dd>
          </div>
        </dl>

        <Link
          href="/checkout"
          className="mt-6 block rounded-lg bg-orange-500 px-6 py-3 text-center font-semibold text-white transition-colors hover:bg-orange-600"
        >
          Proceed to checkout
        </Link>
        <p className="mt-3 text-center text-xs text-gray-500">
          You will pay with UPI at checkout.
        </p>
      </aside>
    </div>
  );
}