import type { Metadata } from "next";
import type { ReactNode } from "react";
import AdminAlertPanel from "@/components/AdminAlertPanel";
import { AdminOrdersProvider } from "@/components/AdminOrdersProvider";
import AdminShell from "@/components/AdminShell";

export const metadata: Metadata = {
  title: "Admin | Smart Canteen",
  // Ask search engines not to list the admin area.
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminOrdersProvider>
      <AdminShell>{children}</AdminShell>
      <AdminAlertPanel />
    </AdminOrdersProvider>
  );
}