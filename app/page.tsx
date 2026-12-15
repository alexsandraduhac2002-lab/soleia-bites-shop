import Link from "next/link";
import { db } from "@/lib/db";

export default async function Home() {
  const bestSellers = await db.product.findMany({
    where: { bestSeller: true, available: true },
    take: 3,
  });

  return (
    <div className="flex flex-1 flex-col bg-amber-50">
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <span className="text-sm font-medium uppercase tracking-widest text-amber-700">
          Soleia Bites
        </span>
        <h1 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl">
          Freshly baked pastries, made in small batches
        </h1>
        <p className="mt-4 max-w-md text-lg text-zinc-600">
          Breads, cakes, and cookies baked every morning. Order ahead for
          pickup or same-day delivery.
        </p>

        <Link
          href="/menu"
          className="mt-8 rounded-full bg-amber-700 px-8 py-3 text-base font-medium text-white transition-colors hover:bg-amber-800"
        >
          View Menu
        </Link>
      </main>

      {bestSellers.length > 0 && (
        <section className="px-6 pb-16 sm:px-16">
          <h2 className="text-center text-2xl font-semibold text-zinc-900">
            Best Sellers
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {bestSellers.map((product) => (
              <Link
                key={product.id}
                href={`/menu/${product.id}`}
                className="rounded-2xl bg-white p-6 text-center shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="text-4xl">{product.imageEmoji}</div>
                <h3 className="mt-3 text-lg font-semibold text-zinc-900">
                  {product.name}
                </h3>
                <p className="mt-2 text-sm text-zinc-600">
                  {product.description}
                </p>
                <p className="mt-2 font-medium text-amber-700">
                  ₱{product.price.toFixed(2)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="grid grid-cols-1 gap-6 px-6 pb-24 sm:grid-cols-3 sm:px-16">
        <FeatureCard
          emoji="🥐"
          title="Baked Daily"
          description="Nothing sits overnight. Every batch is made fresh each morning."
        />
        <FeatureCard
          emoji="🎂"
          title="Custom Cakes"
          description="Tell us the occasion, and we'll bake something made for it."
        />
        <FeatureCard
          emoji="🚲"
          title="Pickup & Delivery"
          description="Order online and choose whichever works for you."
        />
      </section>
    </div>
  );
}

// move to components/ if reused elsewhere
function FeatureCard({
  emoji,
  title,
  description,
}: {
  emoji: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-6 text-center shadow-sm">
      <div className="text-4xl">{emoji}</div>
      <h2 className="mt-3 text-lg font-semibold text-zinc-900">{title}</h2>
      <p className="mt-2 text-sm text-zinc-600">{description}</p>
    </div>
  );
}
