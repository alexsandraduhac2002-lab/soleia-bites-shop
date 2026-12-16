"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import CartItemRow from "@/components/CartItemRow";

export default function CartPage() {
  const { items, subtotal } = useCart();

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

          <Link
            href="/cart/checkout"
            className="mt-6 block w-full rounded-full bg-amber-700 px-6 py-3 text-center font-medium text-white hover:bg-amber-800"
          >
            Place Order
          </Link>
        </>
      )}
    </div>
  );
}