"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Re-reads the page's data every few seconds, so an order page changes
// by itself when the canteen updates the order.
export default function AutoRefresh({ everyMs = 5000 }: { everyMs?: number }) {
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, everyMs);
    return () => clearInterval(timer);
  }, [router, everyMs]);

  return null;
}