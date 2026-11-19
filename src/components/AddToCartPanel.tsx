"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import QuantitySelector from "@/components/QuantitySelector";
import { formatPrice } from "@/lib/format";
import type { FoodItem } from "@/types/food";

export default function AddToCartPanel({ food }: { food: FoodItem }) {
  const [quantity, setQuantity] = useState(1);

  // For display only. The server will recalculate the real total later.
  const total = food.price * quantity;

  return (
    <div className="mt-8 border-t border-orange-100 pt-6">
      {food.available ? (
        <>
          <div className="flex flex-wrap items-center gap-4">
            <QuantitySelector value={quantity} onChange={setQuantity} />
            <p className="text-gray-600">
              Total:{" "}
              <span className="text-xl font-bold text-gray-900">
                {formatPrice(total)}
              </span>
            </p>
          </div>

          {/* Not connected yet. We wire this to the real cart in Phase 2. */}
          <button
            type="button"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-orange-600 sm:w-auto"
          >
            <ShoppingCart size={18} aria-hidden="true" />
            Add to cart
          </button>
        </>
      ) : (
        <div className="rounded-lg bg-gray-100 px-4 py-3 text-gray-600">
          This item is sold out right now. Please check back later or pick
          something else from the menu.
        </div>
      )}
    </div>
  );
}