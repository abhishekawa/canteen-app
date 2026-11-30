"use client";

import { createContext, useCallback, useContext, useState } from "react";
import type { ReactNode } from "react";
import { getInitialCategories, getInitialFoods } from "@/lib/mock-catalog";
import { checkCategoryName } from "@/lib/validations/catalog";
import type { CatalogFood, Category, FoodInput } from "@/types/catalog";

interface AdminCatalogContextValue {
  categories: Category[];
  foods: CatalogFood[];
  addCategory: (name: string) => string | undefined;
  renameCategory: (id: string, name: string) => string | undefined;
  setCategoryActive: (id: string, active: boolean) => string | undefined;
  addFood: (input: FoodInput) => string | undefined;
  updateFood: (id: string, input: FoodInput) => string | undefined;
  setFoodActive: (id: string, active: boolean) => string | undefined;
  setFoodAvailable: (id: string, available: boolean) => string | undefined;
}

const AdminCatalogContext = createContext<AdminCatalogContextValue | null>(null);

const DEFAULT_EMOJI = "🍽️";

function sameText(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

// "food-014" -> "food-015". Finds the highest number in use and adds one.
function nextId(prefix: string, ids: string[], digits: number): string {
  const highest = ids.reduce(
    (max, id) => Math.max(max, Number(id.replace(prefix, "")) || 0),
    0,
  );
  return `${prefix}${String(highest + 1).padStart(digits, "0")}`;
}

// Rules that depend on the other records. The real server repeats these in Phase 8.
function checkFoodRules(
  input: FoodInput,
  categories: Category[],
  foods: CatalogFood[],
  ignoreId?: string,
): string | undefined {
  const category = categories.find((item) => item.id === input.categoryId);
  if (!category) return "Choose a valid category";
  if (!category.active) return "That category is inactive. Reactivate it first";

  const nameTaken = foods.some(
    (item) => item.id !== ignoreId && sameText(item.name, input.name),
  );
  if (nameTaken) return "A food with this name already exists";

  return undefined;
}

export function AdminCatalogProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(() =>
    getInitialCategories(),
  );
  const [foods, setFoods] = useState<CatalogFood[]>(() =>
    getInitialFoods(getInitialCategories()),
  );

  const addCategory = useCallback(
    (name: string): string | undefined => {
      const problem = checkCategoryName(name);
      if (problem) return problem;
      if (categories.some((item) => sameText(item.name, name))) {
        return "A category with this name already exists";
      }

      const category: Category = {
        id: nextId("cat-", categories.map((item) => item.id), 1),
        name: name.trim(),
        active: true,
      };
      setCategories((current) => [...current, category]);
      return undefined;
    },
    [categories],
  );

  const renameCategory = useCallback(
    (id: string, name: string): string | undefined => {
      if (!categories.some((item) => item.id === id)) return "Category not found";

      const problem = checkCategoryName(name);
      if (problem) return problem;
      if (categories.some((item) => item.id !== id && sameText(item.name, name))) {
        return "A category with this name already exists";
      }

      setCategories((current) =>
        current.map((item) =>
          item.id === id ? { ...item, name: name.trim() } : item,
        ),
      );
      return undefined;
    },
    [categories],
  );

  const setCategoryActive = useCallback(
    (id: string, active: boolean): string | undefined => {
      if (!categories.some((item) => item.id === id)) return "Category not found";

      if (!active) {
        const activeFoodCount = foods.filter(
          (food) => food.categoryId === id && food.active,
        ).length;
        if (activeFoodCount > 0) {
          return `Deactivate or move the ${activeFoodCount} active food ${
            activeFoodCount === 1 ? "item" : "items"
          } in this category first`;
        }
      }

      setCategories((current) =>
        current.map((item) => (item.id === id ? { ...item, active } : item)),
      );
      return undefined;
    },
    [categories, foods],
  );

  const addFood = useCallback(
    (input: FoodInput): string | undefined => {
      const problem = checkFoodRules(input, categories, foods);
      if (problem) return problem;

      const food: CatalogFood = {
        id: nextId("food-", foods.map((item) => item.id), 3),
        categoryId: input.categoryId,
        name: input.name.trim(),
        description: input.description.trim(),
        price: input.price,
        emoji: DEFAULT_EMOJI,
        imagePreview: input.imagePreview,
        available: input.available,
        popular: input.popular,
        active: true,
      };
      setFoods((current) => [food, ...current]); // newest first
      return undefined;
    },
    [categories, foods],
  );

  const updateFood = useCallback(
    (id: string, input: FoodInput): string | undefined => {
      const food = foods.find((item) => item.id === id);
      if (!food) return "Food not found";
      if (!food.active) return "Reactivate this food before editing it";

      const problem = checkFoodRules(input, categories, foods, id);
      if (problem) return problem;

      setFoods((current) =>
        current.map((item) =>
          item.id === id
            ? {
                ...item,
                name: input.name.trim(),
                description: input.description.trim(),
                price: input.price,
                categoryId: input.categoryId,
                popular: input.popular,
                available: input.available,
                imagePreview: input.imagePreview,
              }
            : item,
        ),
      );
      return undefined;
    },
    [categories, foods],
  );

  const setFoodActive = useCallback(
    (id: string, active: boolean): string | undefined => {
      const food = foods.find((item) => item.id === id);
      if (!food) return "Food not found";

      if (active) {
        const category = categories.find((item) => item.id === food.categoryId);
        if (!category || !category.active) {
          return `Reactivate the "${category?.name ?? "category"}" category first`;
        }
      }

      setFoods((current) =>
        current.map((item) => (item.id === id ? { ...item, active } : item)),
      );
      return undefined;
    },
    [categories, foods],
  );

  const setFoodAvailable = useCallback(
    (id: string, available: boolean): string | undefined => {
      const food = foods.find((item) => item.id === id);
      if (!food) return "Food not found";
      if (!food.active) return "Reactivate this food first";

      setFoods((current) =>
        current.map((item) =>
          item.id === id ? { ...item, available } : item,
        ),
      );
      return undefined;
    },
    [foods],
  );

  return (
    <AdminCatalogContext.Provider
      value={{
        categories,
        foods,
        addCategory,
        renameCategory,
        setCategoryActive,
        addFood,
        updateFood,
        setFoodActive,
        setFoodAvailable,
      }}
    >
      {children}
    </AdminCatalogContext.Provider>
  );
}

export function useAdminCatalog(): AdminCatalogContextValue {
  const value = useContext(AdminCatalogContext);
  if (value === null) {
    throw new Error("useAdminCatalog must be used inside AdminCatalogProvider");
  }
  return value;
}