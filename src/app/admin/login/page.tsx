import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Admin login | Smart Canteen",
};

export default function AdminLoginPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-12 sm:py-20">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
          <ShieldCheck size={22} aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">Admin login</h1>
        <p className="mt-1 text-sm text-gray-600">
          For canteen staff only. Real admin sign-in and permission checks are
          added in a later phase.
        </p>

        <div className="mt-6">
          <LoginForm />
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-gray-600">
        <Link href="/" className="font-semibold text-orange-600 hover:text-orange-700">
          Back to the student site
        </Link>
      </p>
    </main>
  );
}