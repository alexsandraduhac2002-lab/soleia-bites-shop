"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import CartItemRow from "@/components/CartItemRow";
import { placeOrder } from "@/lib/order-actions";

export default function CartPage() {
  const { items, subtotal, clear } = useCart();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function handlePlaceOrder() {
    setError(null);
    startTransition(async () => {
      const orderId = await placeOrder(
        items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      );
      if (orderId === null) {
        setError("Something went wrong placing your order. Try again.");
        return;
      }
      clear();
      router.push(`/order/confirmation?id=${orderId}`);
    });
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <Link href="/menu" className="text-sm text-amber-700 hover:underline">
        ← Back to menu
      </Link>

      <h1 className="mt-6 text-3xl font-semibold text-zinc-900">Your Cart</h1>

      {items.length === 0 ? (
        <p className="mt-4 text-zinc-600">Your cart is empty.</p>
      ) : (
        <>
          <ul className="mt-8 divide-y divide-zinc-200">
            {items.map((item) => (
              <CartItemRow key={item.productId} item={item} />
            ))}
          </ul>

          <div className="mt-6 flex items-center justify-between border-t border-zinc-200 pt-6">
            <span className="text-lg font-medium text-zinc-900">
              Subtotal
            </span>
            <span className="text-lg font-semibold text-zinc-900">
              ₱{subtotal.toFixed(2)}
            </span>
          </div>

          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

          <button
            type="button"
            onClick={handlePlaceOrder}
            disabled={isPending}
            className="mt-6 w-full rounded-full bg-amber-700 px-6 py-3 font-medium text-white hover:bg-amber-800 disabled:opacity-60"
          >
            {isPending ? "Placing Order…" : "Place Order"}
          </button>
        </>
      )}
    </div>
  );
}
