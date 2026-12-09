import { jsonError } from "@/lib/api";
import { isDemoStoreEnabled, listOrders } from "@/lib/order-store";

export const dynamic = "force-dynamic";

// GET /api/admin/orders : every order, newest first.
// Open for now. Real admin protection comes with login and roles.
export async function GET() {
  if (!isDemoStoreEnabled()) return jsonError("Not found", 404);

  return Response.json({ orders: await listOrders() });
}