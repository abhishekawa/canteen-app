import { createPublicClient } from "@/lib/supabase/public";

// TEMPORARY. Checks what a visitor (the public key) can and cannot do.
// It only works in development, and we delete it before going live.

interface CheckResult {
  check: string;
  expected: string;
  result: "PASS" | "FAIL";
  detail: string;
}

type Outcome = { error: { code?: string; message: string } | null };

function tryCreateClient() {
  try {
    return createPublicClient();
  } catch {
    return null;
  }
}

// The database must refuse this request with "permission denied" (code 42501).
async function expectDenied(
  check: string,
  run: () => PromiseLike<Outcome>,
): Promise<CheckResult> {
  const { error } = await run();
  const denied = error !== null && error.code === "42501";

  return {
    check,
    expected: "permission denied (42501)",
    result: denied ? "PASS" : "FAIL",
    detail: error
      ? `${error.code ?? "no code"}: ${error.message}`
      : "The request was allowed. This should not happen.",
  };
}

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const supabase = tryCreateClient();
  if (!supabase) {
    return Response.json(
      {
        error:
          "Supabase settings are missing. Check .env.local and restart the dev server.",
      },
      { status: 500 },
    );
  }

  const results: CheckResult[] = [];

  // 1. The menu must be readable.
  const menu = await supabase.from("food_items").select("name, price");
  const foodCount = menu.data?.length ?? 0;
  results.push({
    check: "Read the menu (food_items)",
    expected: "active foods are returned",
    result: !menu.error && foodCount > 0 ? "PASS" : "FAIL",
    detail: menu.error ? menu.error.message : `${foodCount} foods returned`,
  });

  const categories = await supabase.from("categories").select("name");
  const categoryCount = categories.data?.length ?? 0;
  results.push({
    check: "Read the categories",
    expected: "active categories are returned",
    result: !categories.error && categoryCount > 0 ? "PASS" : "FAIL",
    detail: categories.error
      ? categories.error.message
      : `${categoryCount} categories returned`,
  });

  // 2. Private tables must be refused.
  for (const table of ["orders", "order_items", "payments", "penalties", "profiles"]) {
    results.push(
      await expectDenied(`Read ${table}`, () =>
        supabase.from(table).select("id").limit(1),
      ),
    );
  }

  // 3. Writes must be refused. These requests could not change anything even if
  // they were allowed (an invalid category name, and an id that matches nothing).
  const nobody = "00000000-0000-0000-0000-000000000000";
  results.push(
    await expectDenied("Insert a category", () =>
      supabase.from("categories").insert({ name: "x" }),
    ),
  );
  results.push(
    await expectDenied("Update a food item", () =>
      supabase.from("food_items").update({ price: 1 }).eq("id", nobody),
    ),
  );
  results.push(
    await expectDenied("Delete a food item", () =>
      supabase.from("food_items").delete().eq("id", nobody),
    ),
  );

  return Response.json({
    allPassed: results.every((item) => item.result === "PASS"),
    results,
  });
}