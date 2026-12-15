"use client";

import { useCart, type CartItem } from "@/lib/cart-context";

export default function CartItemRow({ item }: { item: CartItem }) {
  const { setQuantity, removeItem } = useCart();

  return (
    <li className="flex items-center gap-4 py-4">
      <span className="text-3xl">{item.imageEmoji}</span>
      <span className="flex-1">
        <span className="block font-medium text-zinc-900">{item.name}</span>
        <span className="block text-sm text-zinc-500">
          ₱{item.price.toFixed(2)} each
        </span>
      </span>
      <input
        type="number"
        min="1"
        value={item.quantity}
        onChange={(e) =>
          setQuantity(item.productId, Number(e.target.value) || 1)
        }
        className="w-16 rounded-md border border-zinc-300 px-2 py-1 text-center"
      />
      <span className="w-20 text-right font-medium text-zinc-900">
        ₱{(item.price * item.quantity).toFixed(2)}
      </span>
      <button
        type="button"
        onClick={() => removeItem(item.productId)}
        className="text-red-600 hover:underline"
      >
        Remove
      </button>
    </li>
  );
}
