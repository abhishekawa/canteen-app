import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  CalendarClock,
  ChefHat,
  Clock,
  PackageCheck,
  Search,
  Smartphone,
  Wallet,
} from "lucide-react";
import FoodCard from "@/components/FoodCard";
import { getPopularFood } from "@/lib/mock-data";

const features = [
  {
    icon: Clock,
    title: "Skip the queue",
    text: "Order ahead and walk in only when your food is ready.",
  },
  {
    icon: Smartphone,
    title: "Order from your desk",
    text: "Browse the full menu and place an order in under a minute.",
  },
  {
    icon: Wallet,
    title: "Pay securely with UPI",
    text: "Pay online with your favourite UPI app. No cash needed.",
  },
  {
    icon: BellRing,
    title: "Live order status",
    text: "See when your order is confirmed, being prepared and ready.",
  },
];

const steps = [
  { icon: Search, title: "Browse the menu", text: "Pick what you like from today's menu." },
  { icon: CalendarClock, title: "Choose pickup time", text: "Select when you want to collect it." },
  { icon: ChefHat, title: "We prepare it", text: "The canteen starts cooking after payment." },
  { icon: PackageCheck, title: "Collect and enjoy", text: "Show your order number at the counter." },
];

export default function HomePage() {
  // Show the first four popular items.
  const popularFood = getPopularFood().slice(0, 4);

  return (
    <main>
      {/* HERO */}
      <section className="bg-orange-50">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24">
          <div>
            <span className="inline-block rounded-full bg-orange-100 px-4 py-1 text-sm font-medium text-orange-700">
              Office Canteen
            </span>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
              Order before you reach.
              <span className="block text-orange-600">Skip the queue.</span>
            </h1>
            <p className="mt-4 max-w-lg text-lg text-gray-600">
              Pick your food, choose a pickup time and pay with UPI. Your meal
              will be ready when you arrive.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-orange-600"
              >
                Order Now
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <a
                href="#how-it-works"
                className="rounded-lg border border-orange-200 bg-white px-6 py-3 font-semibold text-gray-700 transition-colors hover:bg-orange-50"
              >
                How it works
              </a>
            </div>
          </div>

          {/* Decorative sample order card */}
          <div className="mx-auto w-full max-w-sm rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Sample order</p>
            <p className="mt-1 text-xl font-bold text-gray-900">Order #A102</p>
            <ul className="mt-4 space-y-2 text-gray-700">
              <li>🫓 Masala Dosa × 1</li>
              <li>☕ Masala Chai × 2</li>
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-orange-100 pt-4 text-sm">
              <span className="text-gray-500">Pickup at 1:15 PM</span>
              <span className="rounded-full bg-orange-100 px-3 py-1 font-medium text-orange-700">
                Preparing
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-3xl font-bold text-gray-900">
          Why Smart Canteen?
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                <Icon size={22} aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-semibold text-gray-900">{title}</h3>
              <p className="mt-1 text-sm text-gray-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="scroll-mt-16 bg-orange-50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-3xl font-bold text-gray-900">
            How it works
          </h2>
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <li key={title} className="text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-500 text-white">
                  <Icon size={24} aria-hidden="true" />
                </span>
                <p className="mt-4 text-sm font-semibold text-orange-600">
                  Step {index + 1}
                </p>
                <h3 className="font-semibold text-gray-900">{title}</h3>
                <p className="mt-1 text-sm text-gray-600">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* POPULAR FOOD */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-3xl font-bold text-gray-900">Popular food</h2>
          <Link
            href="/menu"
            className="inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            View full menu
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {popularFood.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>
      </section>
    </main>
  );
}