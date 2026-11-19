import Link from "next/link";
import { Plus } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { FoodItem } from "@/types/food";

// "props" are the inputs a component receives. This card receives one food item.
export default function FoodCard({ food }: { food: FoodItem }) {
  const detailsHref = `/food/${food.id}`;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm">
      {/* The image area is clickable with a mouse. Keyboard users use the name link below. */}
      <Link
        href={detailsHref}
        tabIndex={-1}
        aria-hidden="true"
        className="flex h-32 items-center justify-center bg-orange-100 text-6xl"
      >
        {food.emoji}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900">
            <Link href={detailsHref} className="hover:text-orange-600">
              {food.name}
            </Link>
          </h3>
          <span className="shrink-0 font-semibold text-orange-600">
            {formatPrice(food.price)}
          </span>
        </div>

        <p className="mt-1 flex-1 text-sm text-gray-600">{food.description}</p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              food.available
                ? "bg-green-100 text-green-700"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            {food.available ? "Available" : "Sold out"}
          </span>

          {/* Not wired up yet. We connect it to the real cart in Phase 2. */}
          <button
            type="button"
            disabled={!food.available}
            className="inline-flex items-center gap-1 rounded-lg bg-orange-500 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
          >
            <Plus size={16} aria-hidden="true" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}