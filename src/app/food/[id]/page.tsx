import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import AddToCartPanel from "@/components/AddToCartPanel";
import { formatPrice } from "@/lib/format";
import { getFoodById } from "@/lib/mock-data";

// "params" holds the values from the URL. For /food/food-001, id is "food-001".
type FoodPageProps = {
  params: Promise<{ id: string }>;
};

// Sets the browser tab title for this food.
export async function generateMetadata({
  params,
}: FoodPageProps): Promise<Metadata> {
  const { id } = await params;
  const food = getFoodById(id);

  if (!food) {
    return { title: "Food not found | Smart Canteen" };
  }

  return {
    title: `${food.name} | Smart Canteen`,
    description: food.description,
  };
}

export default async function FoodDetailsPage({ params }: FoodPageProps) {
  const { id } = await params;
  const food = getFoodById(id);

  // If the id matches no food, show the not-found page.
  if (!food) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/menu"
        className="inline-flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-orange-600"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to menu
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-12">
        {/* Image area (emoji for now; real photos later) */}
        <div
          className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-orange-100 text-9xl"
          aria-hidden="true"
        >
          {food.emoji}
        </div>

        {/* Details */}
        <div>
          <span className="inline-block rounded-full bg-orange-100 px-3 py-1 text-sm font-medium text-orange-700">
            {food.category}
          </span>

          <h1 className="mt-3 text-3xl font-bold text-gray-900">{food.name}</h1>

          <p className="mt-3 text-2xl font-semibold text-orange-600">
            {formatPrice(food.price)}
          </p>

          <p className="mt-4 text-gray-600">{food.description}</p>

          <p className="mt-4">
            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                food.available
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-500"
              }`}
            >
              {food.available ? "Available" : "Sold out"}
            </span>
          </p>

          <AddToCartPanel food={food} />
        </div>
      </div>
    </main>
  );
}