"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Ban,
  ClipboardList,
  LayoutDashboard,
  Tag,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const navItems: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", Icon: ClipboardList },
  { href: "/admin/payments", label: "Payments", Icon: Wallet },
  { href: "/admin/penalties", label: "Penalties", Icon: Ban },
  { href: "/admin/food", label: "Food", Icon: UtensilsCrossed },
  { href: "/admin/categories", label: "Categories", Icon: Tag },
];

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // The login page has no menu.
  if (pathname === "/admin/login") {
    return <div className="min-h-screen bg-gray-50">{children}</div>;
  }

  function isActive(href: string): boolean {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <div className="min-h-screen bg-gray-50 lg:flex">
      <aside className="border-b border-gray-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 lg:block lg:px-6 lg:py-5">
          <div className="flex items-center gap-2 font-bold text-gray-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500 text-white">
              <UtensilsCrossed size={20} aria-hidden="true" />
            </span>
            Canteen Admin
          </div>
          <div className="flex gap-4 text-sm lg:mt-3">
            <Link href="/" className="text-gray-600 hover:text-orange-600">
              Student site
            </Link>
            {/* Not a real log out yet. Real sign-out arrives with Supabase Auth. */}
            <Link
              href="/admin/login"
              className="text-gray-600 hover:text-orange-600"
            >
              Log out
            </Link>
          </div>
        </div>

        <nav
          aria-label="Admin navigation"
          className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-y-auto lg:px-4 lg:pb-4"
        >
          {navItems.map(({ href, label, Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-orange-100 text-orange-700"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <Icon size={18} aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}