"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { getFoodById } from "@/lib/mock-data";
import { getCartTotals, resolveCartLines } from "@/lib/mock-cart";
import type { CartEntry, CartLine } from "@/lib/mock-cart";
import { MAX_QUANTITY } from "@/lib/cart-rules";

export { MAX_QUANTITY }; // re-exported so other components can keep importing it from here
const STORAGE_KEY = "smart-canteen-cart-v1";

interface CartContextValue {
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  total: number;
  isReady: boolean; // false until the saved cart has been read from the browser
  // These return a message when something is not allowed, or undefined when it worked.
  addItem: (foodId: string, quantity?: number) => string | undefined;
  setQuantity: (foodId: string, quantity: number) => string | undefined;
  removeItem: (foodId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

// Turns whatever is in storage into a safe cart. Anything odd is dropped,
// because storage can be edited by anyone using the browser console.
function parseStoredCart(text: string | null): CartEntry[] {
  if (!text) return [];

  try {
    const data: unknown = JSON.parse(text);
    if (!Array.isArray(data)) return [];

    const entries: CartEntry[] = [];
    for (const item of data) {
      if (typeof item !== "object" || item === null) continue;
      const { foodId, quantity } = item as Record<string, unknown>;

      if (typeof foodId !== "string" || !getFoodById(foodId)) continue;
      if (typeof quantity !== "number" || !Number.isInteger(quantity)) continue;
      if (quantity < 1 || quantity > MAX_QUANTITY) continue;
      if (entries.some((entry) => entry.foodId === foodId)) continue;

      entries.push({ foodId, quantity });
    }
    return entries;
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<CartEntry[]>([]);
  const [isReady, setIsReady] = useState(false);

  // Read the saved cart once the page is running in the browser.
  useEffect(() => {
    const load = () => {
      let saved: string | null = null;
      try {
        saved = window.localStorage.getItem(STORAGE_KEY);
      } catch {
        // Storage can be blocked (for example in a private window). Start empty.
      }
      setEntries(parseStoredCart(saved));
      setIsReady(true);
    };
    const timer = setTimeout(load, 0);

    // Another browser tab changed the cart, so pick up the change.
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        setEntries(parseStoredCart(event.newValue));
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  // Save the cart whenever it changes (but never before it has been loaded).
  useEffect(() => {
    if (!isReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // If saving fails the cart still works until the page is closed.
    }
  }, [entries, isReady]);

  const lines = useMemo(() => resolveCartLines(entries), [entries]);
  const totals = useMemo(() => getCartTotals(lines), [lines]);

  const addItem = useCallback(
    (foodId: string, quantity = 1): string | undefined => {
      if (!isReady) return "Your cart is still loading. Please try again.";

      const food = getFoodById(foodId);
      if (!food) return "That food item does not exist";
      if (!food.available) return `${food.name} is sold out`;
      if (!Number.isInteger(quantity) || quantity < 1) {
        return "Choose a quantity of at least 1";
      }

      const current =
        entries.find((entry) => entry.foodId === foodId)?.quantity ?? 0;
      if (current + quantity > MAX_QUANTITY) {
        return current > 0
          ? `You can order at most ${MAX_QUANTITY} of one item. You already have ${current} in your cart.`
          : `You can order at most ${MAX_QUANTITY} of one item.`;
      }

      setEntries((list) => {
        const existing = list.find((entry) => entry.foodId === foodId);
        if (existing) {
          return list.map((entry) =>
            entry.foodId === foodId
              ? {
                  ...entry,
                  quantity: Math.min(MAX_QUANTITY, entry.quantity + quantity),
                }
              : entry,
          );
        }
        return [...list, { foodId, quantity }];
      });
      return undefined;
    },
    [entries, isReady],
  );

  const setQuantity = useCallback(
    (foodId: string, quantity: number): string | undefined => {
      if (!Number.isInteger(quantity) || quantity < 1) {
        return "Quantity must be at least 1";
      }
      if (quantity > MAX_QUANTITY) {
        return `You can order at most ${MAX_QUANTITY} of one item`;
      }
      if (!entries.some((entry) => entry.foodId === foodId)) {
        return "That item is not in your cart";
      }

      setEntries((list) =>
        list.map((entry) =>
          entry.foodId === foodId ? { ...entry, quantity } : entry,
        ),
      );
      return undefined;
    },
    [entries],
  );

  const removeItem = useCallback((foodId: string) => {
    setEntries((list) => list.filter((entry) => entry.foodId !== foodId));
  }, []);

  const clearCart = useCallback(() => {
    setEntries([]);
  }, []);

  return (
    <CartContext.Provider
      value={{
        lines,
        itemCount: totals.itemCount,
        subtotal: totals.subtotal,
        total: totals.total,
        isReady,
        addItem,
        setQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (value === null) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return value;
}