import { Suspense } from "react";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { confirmOrder } from "@/lib/order-actions";
import CheckoutFormFields from "@/components/CheckoutFormFields";

// outer component: wala pang searchParams dito, kaya pwede itong ma-prerender
// agad — ipinapasa lang natin pababa, hindi pa "nabubuksan" (await)
export default function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ productId?: string; quantity?: string }>;
}) {
  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <h1 className="text-3xl font-semibold text-zinc-900">Checkout</h1>

      {/* dito lang natin "binubuksan" (await) ang searchParams — kailangan
          itong nasa loob ng Suspense, parehong pattern sa menu/[id] at
          order/confirmation */}
      <Suspense fallback={<CheckoutSkeleton />}>
        <CheckoutForm searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CheckoutForm({
  searchParams,
}: {
  searchParams: Promise<{ productId?: string; quantity?: string }>;
}) {
  const { productId, quantity } = await searchParams;

  const product = productId
    ? await db.product.findUnique({ where: { id: Number(productId) } })
    : null;

  if (!product) {
    notFound();
  }

  const qty = Number(quantity) || 1;
  const total = product.price * qty;

  return (
    <>
      <div className="mt-6 rounded-2xl border border-zinc-200 p-6">
        <div className="flex items-center justify-between">
          <span>
            {product.imageEmoji} {product.name} × {qty}
          </span>
          <span className="font-medium text-zinc-900">
            ₱{total.toFixed(2)}
          </span>
        </div>
      </div>

      <form action={confirmOrder} className="mt-6 flex flex-col gap-4">
        <input type="hidden" name="productId" value={product.id} />
        <input type="hidden" name="quantity" value={qty} />

        <div>
          <label
            htmlFor="customerName"
            className="block text-sm font-medium text-zinc-700"
          >
            Full Name
          </label>
          <input
            type="text"
            name="customerName"
            id="customerName"
            required
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-amber-700 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="customerPhone"
            className="block text-sm font-medium text-zinc-700"
          >
            Phone Number
          </label>
          <input
            type="tel"
            name="customerPhone"
            id="customerPhone"
            required
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-amber-700 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="customerEmail"
            className="block text-sm font-medium text-zinc-700"
          >
            Email
          </label>
          <input
            type="email"
            name="customerEmail"
            id="customerEmail"
            required
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-amber-700 focus:outline-none"
          />
        </div>

        <CheckoutFormFields itemsTotal={total} />
      </form>
    </>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="mt-6 animate-pulse space-y-4">
      <div className="h-20 rounded-2xl bg-zinc-200" />
      <div className="h-10 w-2/3 rounded bg-zinc-200" />
      <div className="h-10 w-2/3 rounded bg-zinc-200" />
    </div>
  );
}
