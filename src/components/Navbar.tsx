"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, ShoppingCart, UtensilsCrossed, X } from "lucide-react";
import { useCart } from "@/components/CartProvider";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/orders", label: "My Orders" },
];

export default function Navbar() {
  // Is the mobile menu open? false = closed
  const [isOpen, setIsOpen] = useState(false);

    // The number of items in the real cart.
  const { itemCount: cartCount } = useCart();

  return (
    <header className="sticky top-0 z-50 border-b border-orange-100 bg-white/90 backdrop-blur">
      <nav
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold text-gray-900"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500 text-white">
            <UtensilsCrossed size={20} aria-hidden="true" />
          </span>
          Smart Canteen
        </Link>

        {/* Desktop links (hidden on small screens) */}
        <ul className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-sm font-medium text-gray-600 transition-colors hover:text-orange-600"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right side: cart, login, mobile menu button */}
        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            aria-label={`Cart, ${cartCount} items`}
            className="relative rounded-lg p-2 text-gray-700 transition-colors hover:bg-orange-50"
          >
            <ShoppingCart size={22} aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          <Link
            href="/login"
            className="hidden rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-600 md:inline-block"
          >
            Login
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            className="rounded-lg p-2 text-gray-700 transition-colors hover:bg-orange-50 md:hidden"
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu (only shown when isOpen is true, and only on small screens) */}
      {isOpen && (
        <div className="border-t border-orange-100 bg-white md:hidden">
          <ul className="mx-auto max-w-6xl space-y-1 px-4 py-3">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="block rounded-lg px-3 py-2 text-base font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-600"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="block rounded-lg bg-orange-500 px-3 py-2 text-center text-base font-semibold text-white hover:bg-orange-600"
              >
                Login
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}