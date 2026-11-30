"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useAdminCatalog } from "@/components/AdminCatalogProvider";
import FormField from "@/components/FormField";
import {
  CATEGORY_NAME_MAX,
  CATEGORY_NAME_MIN,
} from "@/lib/validations/catalog";
import type { Category } from "@/types/catalog";

const smallButton =
  "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100";

export default function AdminCategoriesView() {
  const { categories, foods, addCategory } = useAdminCatalog();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | undefined>();

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = addCategory(name);
    setError(problem);
    if (!problem) setName("");
  }

  return (
    <div>
      <form
        onSubmit={handleAdd}
        noValidate
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
      >
        <h2 className="text-lg font-semibold text-gray-900">Add category</h2>
        <div className="mt-4 max-w-md">
          <FormField
            id="category-name"
            label="Category name"
            placeholder="For example: Desserts"
            hint={`${CATEGORY_NAME_MIN} to ${CATEGORY_NAME_MAX} characters.`}
            value={name}
            onChange={(value) => {
              setName(value);
              setError(undefined);
            }}
            error={error}
          />
        </div>
        <button
          type="submit"
          className="mt-4 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
        >
          Add category
        </button>
      </form>

      <h2 className="mt-10 text-xl font-semibold text-gray-900">
        Categories ({categories.length})
      </h2>

      <ul className="mt-4 space-y-4">
        {categories.map((category) => {
          const inCategory = foods.filter(
            (food) => food.categoryId === category.id,
          );
          return (
            <CategoryRow
              key={category.id}
              category={category}
              totalFoods={inCategory.length}
              activeFoods={inCategory.filter((food) => food.active).length}
            />
          );
        })}
      </ul>
    </div>
  );
}

function CategoryRow({
  category,
  totalFoods,
  activeFoods,
}: {
  category: Category;
  totalFoods: number;
  activeFoods: number;
}) {
  const { renameCategory, setCategoryActive } = useAdminCatalog();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(category.name);
  const [error, setError] = useState<string | undefined>();

  function startEditing() {
    setDraft(category.name);
    setError(undefined);
    setIsEditing(true);
  }

  function handleRename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = renameCategory(category.id, draft);
    setError(problem);
    if (!problem) setIsEditing(false);
  }

  function handleActive() {
    if (
      category.active &&
      !window.confirm(
        `Deactivate the "${category.name}" category? It will be hidden from the menu.`,
      )
    ) {
      return;
    }
    setError(setCategoryActive(category.id, !category.active));
  }

  return (
    <li
      className={`rounded-2xl border border-gray-200 p-5 shadow-sm ${
        category.active ? "bg-white" : "bg-gray-50"
      }`}
    >
      {isEditing ? (
        <form onSubmit={handleRename} noValidate>
          <div className="max-w-md">
            <FormField
              id={`rename-${category.id}`}
              label="Category name"
              value={draft}
              onChange={(value) => {
                setDraft(value);
                setError(undefined);
              }}
              error={error}
            />
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="submit"
              className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
            >
              Save name
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className={smallButton}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                {category.name}
              </h3>
              <p className="text-sm text-gray-600">
                {totalFoods} food {totalFoods === 1 ? "item" : "items"} (
                {activeFoods} active)
              </p>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                category.active
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-200 text-gray-700"
              }`}
            >
              {category.active ? "Active" : "Inactive"}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={startEditing} className={smallButton}>
              Rename
            </button>
            <button
              type="button"
              onClick={handleActive}
              className={
                category.active
                  ? "rounded-lg border border-red-300 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50"
                  : "rounded-lg bg-orange-500 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
              }
            >
              {category.active ? "Deactivate" : "Reactivate"}
            </button>
          </div>

          {error && (
            <p role="alert" className="mt-3 text-sm text-red-600">
              {error}
            </p>
          )}
        </>
      )}
    </li>
  );
}