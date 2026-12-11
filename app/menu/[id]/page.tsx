import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";

// The folder name [id] is what makes this a "dynamic route" — Next.js
// matches /menu/1, /menu/2, /menu/anything-here to this one file, and
// hands us whatever was typed in the URL as `params.id`.
export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const product = await db.product.findUnique({
    where: { id: Number(id) },
  });

  // No product with that id? Show Next.js's built-in 404 page instead
  // of crashing or rendering a blank page.
  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <Link href="/menu" className="text-sm text-amber-700 hover:underline">
        ← Back to menu
      </Link>

      <div className="mt-6 flex items-start gap-6">
        <span className="text-7xl">{product.imageEmoji}</span>
        <div>
          <h1 className="text-3xl font-semibold text-zinc-900">
            {product.name}
          </h1>
          <p className="mt-1 text-sm uppercase tracking-wide text-amber-700">
            {product.category}
          </p>
          <p className="mt-4 text-zinc-600">{product.description}</p>
          <p className="mt-4 text-2xl font-semibold text-zinc-900">
            ${product.price.toFixed(2)}
          </p>
          {!product.available && (
            <p className="mt-2 font-medium text-red-600">Sold out today</p>
          )}
        </div>
      </div>
    </div>
  );
}
