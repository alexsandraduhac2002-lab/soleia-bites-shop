import Link from "next/link";

// This is a Server Component (no "use client" at the top), so it runs on
// the server and sends ready-made HTML to the browser. We don't need
// useState or onClick here, so that's exactly what we want.
export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-amber-50">
      {/* Hero section */}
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

      {/* Feature cards */}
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

// A small reusable piece, kept in the same file for now since it's only
// used here. Once we have more pages, shared pieces like this move into
// their own file under a components/ folder.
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
