import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";

export default function OrderConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  return (
    <div className="mx-auto max-w-xl px-6 py-16 text-center">
      {/* keep searchParams/db call unawaited here, cache components build fails otherwise */}
      <Suspense fallback={<ConfirmationSkeleton />}>
        <OrderConfirmation searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function OrderConfirmation({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const order = id
    ? await db.order.findUnique({
      where: { id: Number(id) },
      include: { items: { include: { product: true } } },
    })
    : null;

  if (!order) {
    notFound();
  }

  const itemsTotal = order.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const total = itemsTotal + (order.deliveryFee ?? 0);

  return (
    <>
      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium capitalize text-amber-800">
        {order.status}
      </span>

      <h1 className="text-3xl font-semibold text-zinc-900">
        Thanks for your order!
      </h1>
      <p className="mt-2 text-zinc-600">
        Order #{order.id} is in — we&apos;ll have it ready soon.
      </p>

      <ul className="mt-8 divide-y divide-zinc-200 text-left">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-center gap-4 py-3">
            <span className="text-2xl">{item.product.imageEmoji}</span>
            <span className="flex-1 text-zinc-900">
              {item.product.name} × {item.quantity}
            </span>
            <span className="font-medium text-zinc-900">
              ₱{(item.price * item.quantity).toFixed(2)}
            </span>
          </li>
        ))}
      </ul>

      {order.deliveryAddress && (
        <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-4 text-sm">
          <span className="text-zinc-600">
            Delivery to {order.deliveryAddress}
          </span>
          <span className="text-zinc-900">
            {order.deliveryFee != null
              ? `₱${order.deliveryFee.toFixed(2)}`
              : "Fee pending"}
          </span>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-4">
        <span className="font-medium text-zinc-900">Total</span>
        <span className="font-semibold text-zinc-900">
          ₱{total.toFixed(2)}
        </span>
      </div>

      <Link
        href="/menu"
        className="mt-8 inline-block text-sm text-amber-700 hover:underline"
      >
        ← Back to menu
      </Link>
    </>
  );
}

function ConfirmationSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="mx-auto h-8 w-2/3 rounded bg-zinc-200" />
      <div className="mx-auto h-4 w-1/2 rounded bg-zinc-200" />
    </div>
  );
}
