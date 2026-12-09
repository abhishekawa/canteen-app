import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import type { OrderDraft } from "@/lib/order-create";
import type { Order } from "@/types/order";

// TEMPORARY order storage for the demo. Orders are kept in a file on THIS
// computer, in a folder NEXT TO the project (not inside it), so they can never
// be committed to Git. A later phase replaces this with the Supabase database.

interface StoreFile {
  nextNumber: number;
  orders: Order[]; // newest first
}

const DATA_DIR = path.join(process.cwd(), "..", "canteen-demo-data");
const DATA_FILE = path.join(DATA_DIR, "orders.json");
const FIRST_NUMBER = 1001;

// The demo store works only in development. In production the order
// endpoints answer 404, so it can never go online by accident.
export function isDemoStoreEnabled(): boolean {
  return process.env.NODE_ENV !== "production";
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

// "2026-12-09T21:30": local date and time, no time zone conversion.
export function localTimeText(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// A simple queue, so two requests never read and write the file at the same moment.
const globalForStore = globalThis as unknown as {
  orderStoreQueue?: Promise<unknown>;
};

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const previous = globalForStore.orderStoreQueue ?? Promise.resolve();
  const next = previous.then(task, task);
  globalForStore.orderStoreQueue = next.catch(() => undefined);
  return next;
}

async function readStore(): Promise<StoreFile> {
  try {
    const text = await fs.readFile(DATA_FILE, "utf8");
    const data = JSON.parse(text) as Partial<StoreFile>;
    return {
      nextNumber:
        typeof data.nextNumber === "number" ? data.nextNumber : FIRST_NUMBER,
      orders: Array.isArray(data.orders) ? data.orders : [],
    };
  } catch {
    // No file yet (first run), or it could not be read: start empty.
    return { nextNumber: FIRST_NUMBER, orders: [] };
  }
}

async function writeStore(store: StoreFile): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
}

export function listOrders(): Promise<Order[]> {
  return enqueue(async () => (await readStore()).orders);
}

export function findOrder(id: string): Promise<Order | undefined> {
  return enqueue(async () =>
    (await readStore()).orders.find((order) => order.id === id),
  );
}

// Saves a checked order. If the same checkout attempt arrives twice
// (a double click), the first order is returned and no second one is made.
export function addOrder(draft: OrderDraft): Promise<Order> {
  return enqueue(async () => {
    const store = await readStore();

    if (draft.requestId) {
      const existing = store.orders.find(
        (order) => order.requestId === draft.requestId,
      );
      if (existing) return existing;
    }

    const id = randomUUID();
    const number = store.nextNumber;

    const order: Order = {
      id,
      orderNumber: `A${number}`,
      items: draft.items.map((item, index) => ({
        id: `${id}-${index + 1}`,
        foodId: item.foodId,
        name: item.name,
        unitPrice: item.unitPrice, // the price at the time of the order
        quantity: item.quantity,
      })),
      pickupDate: draft.pickupDate,
      pickupTime: draft.pickupTime,
      notes: draft.notes,
      orderStatus: "PLACED",
      paymentStatus: "PENDING",
      paymentMethod: "COUNTER",
      placedAt: localTimeText(),
      requestId: draft.requestId,
      customerName: draft.customerName,
      customerPhone: draft.customerPhone,
      employeeId: draft.employeeId,
    };

    store.nextNumber = number + 1;
    store.orders.unshift(order);
    await writeStore(store);
    return order;
  });
}

export type ChangeResult =
  | { kind: "ok"; order: Order }
  | { kind: "error"; message: string }
  | { kind: "not-found" };

// Changes one order. "change" decides, and may refuse with an error message.
export function changeOrder(
  id: string,
  change: (order: Order) => { order: Order } | { error: string },
): Promise<ChangeResult> {
  return enqueue(async () => {
    const store = await readStore();
    const index = store.orders.findIndex((order) => order.id === id);
    if (index === -1) return { kind: "not-found" } as const;

    const outcome = change(store.orders[index]);
    if ("error" in outcome) {
      return { kind: "error", message: outcome.error } as const;
    }

    store.orders[index] = outcome.order;
    await writeStore(store);
    return { kind: "ok", order: outcome.order } as const;
  });
}