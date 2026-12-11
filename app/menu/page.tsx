import Link from "next/link";
import { db } from "@/lib/db";

// async + a direct await — this runs on the server, before any HTML is
// sent to the browser. No useState, no useEffect, no loading spinner.
export default async function MenuPage() {
  const products = await db.product.findMany({
    orderBy: { category: "asc" },
  });

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-semibold text-zinc-900">Our Menu</h1>
      <p className="mt-2 text-zinc-600">
        Everything below is baked fresh. Tap an item for details.
      </p>

      <ul className="mt-8 divide-y divide-zinc-200">
        {products.map((product) => (
          <li key={product.id}>
            <Link
              href={`/menu/${product.id}`}
              className="flex items-center gap-4 py-4 transition-colors hover:bg-amber-50"
            >
              <span className="text-3xl">{product.imageEmoji}</span>
              <span className="flex-1">
                <span className="block font-medium text-zinc-900">
                  {product.name}
                </span>
                <span className="block text-sm text-zinc-500">
                  {product.category}
                  {!product.available && " · Sold out today"}
                </span>
              </span>
              <span className="font-medium text-zinc-900">
                ${product.price.toFixed(2)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
