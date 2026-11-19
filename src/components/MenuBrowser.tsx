"use client";

import { useState } from "react";
import { Search, SearchX } from "lucide-react";
import FoodCard from "@/components/FoodCard";
import { FOOD_CATEGORIES } from "@/types/food";
import type { FoodCategory, FoodItem } from "@/types/food";

// The selected filter is either "All" or one of the six categories.
type CategoryFilter = "All" | FoodCategory;

const filters: CategoryFilter[] = ["All", ...FOOD_CATEGORIES];

export default function MenuBrowser({ foods }: { foods: FoodItem[] }) {
  // The two things this component remembers.
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("All");

  // Calculated from the state above on every render.
  const normalizedQuery = query.trim().toLowerCase();

  const visibleFoods = foods.filter((food) => {
    const matchesCategory = category === "All" || food.category === category;
    const matchesSearch =
      normalizedQuery === "" ||
      food.name.toLowerCase().includes(normalizedQuery) ||
      food.description.toLowerCase().includes(normalizedQuery);

    return matchesCategory && matchesSearch;
  });

  function clearFilters() {
    setQuery("");
    setCategory("All");
  }

  return (
    <div>
      {/* Search box */}
      <div className="relative">
        <label htmlFor="menu-search" className="sr-only">
          Search food
        </label>
        <Search
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          id="menu-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search for dosa, chai, thali..."
          className="w-full rounded-xl border border-orange-200 bg-white py-3 pl-10 pr-4 text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
        />
      </div>

      {/* Category buttons (this row scrolls sideways on small phones) */}
      <div
        className="mt-4 flex gap-2 overflow-x-auto pb-1"
        role="group"
        aria-label="Filter by category"
      >
        {filters.map((filter) => {
          const isSelected = filter === category;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => setCategory(filter)}
              aria-pressed={isSelected}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                isSelected
                  ? "border-orange-500 bg-orange-500 text-white"
                  : "border-orange-200 bg-white text-gray-700 hover:bg-orange-50"
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      {/* Result count (screen readers announce changes) */}
      <p className="mt-6 text-sm text-gray-500" aria-live="polite">
        Showing {visibleFoods.length} of {foods.length} items
      </p>

      {/* Results, or an empty state */}
      {visibleFoods.length > 0 ? (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleFoods.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>
      ) : (
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-orange-200 bg-white px-6 py-16 text-center">
          <SearchX size={40} className="text-orange-400" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            No food found
          </h2>
          <p className="mt-1 max-w-sm text-sm text-gray-600">
            Nothing matches your search. Try a different word or pick another
            category.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}