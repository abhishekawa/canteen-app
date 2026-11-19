export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-orange-50 px-6 text-center">
      <span className="mb-4 rounded-full bg-orange-100 px-4 py-1 text-sm font-medium text-orange-700">
        Office Canteen
      </span>

      <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
        Smart Canteen
      </h1>

      <p className="mt-4 max-w-md text-lg text-gray-600">
        Order your food before you reach the canteen. No queues, no waiting.
      </p>

      <p className="mt-8 rounded-lg border border-orange-200 bg-white px-4 py-2 text-sm text-gray-700">
        Setup check: Next.js + TypeScript + Tailwind CSS are working.
      </p>
    </main>
  );
}