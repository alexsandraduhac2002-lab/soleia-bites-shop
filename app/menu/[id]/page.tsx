import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import PurchasePanel from "@/components/PurchasePanel";

export default function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <Link href="/menu" className="text-sm text-amber-700 hover:underline">
        ← Back to menu
      </Link>

      {/* keep params/db call unawaited here, cache components build fails otherwise */}
      <Suspense fallback={<ProductSkeleton />}>
        <ProductDetail params={params} />
      </Suspense>
    </div>
  );
}

async function ProductDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await db.product.findUnique({
    where: { id: Number(id) },
    select: {
      id: true,
      name: true,
      description: true,
      price: true,
      category: true,
      imageEmoji: true,
      available: true,
    },
  });

  if (!product) {
    notFound();
  }

  return (
    // outer wrapper: emoji (kaliwa) + text info (kanan), magkatabi — items-start
    // para nasa taas ang pagkakahanay nila (hindi dapat items-center, kasi mas
    // mataas ang text block kaysa emoji)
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
        {!product.available && (
          <p className="mt-2 font-medium text-red-600">Sold out today</p>
        )}

        {/* price, quantity, at mga buttons — lahat dito na sa PurchasePanel,
            kasi dito nakadeklara ang quantity state, kailangan nila ito
            ibahagi (share) */}
        <PurchasePanel
          productId={product.id}
          name={product.name}
          price={product.price}
          imageEmoji={product.imageEmoji}
          available={product.available}
        />
      </div>
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="mt-6 flex items-start gap-6 animate-pulse">
      <div className="h-20 w-20 rounded-full bg-zinc-200" />
      <div className="flex-1 space-y-3">
        <div className="h-7 w-2/3 rounded bg-zinc-200" />
        <div className="h-4 w-1/3 rounded bg-zinc-200" />
        <div className="h-4 w-full rounded bg-zinc-200" />
        <div className="h-6 w-1/4 rounded bg-zinc-200" />
      </div>
    </div>
  );
}
