"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart-context";

export default function AddToCartButton({
  productId,
  name,
  price,
  imageEmoji,
  available,
}: {
  productId: number;
  name: string;
  price: number;
  imageEmoji: string;
  available: boolean;
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  if (!available) {
    return (
      <button
        type="button"
        disabled
        className="mt-6 cursor-not-allowed rounded-full bg-zinc-200 px-6 py-2 font-medium text-zinc-500"
      >
        Sold out today
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        addItem({ productId, name, price, imageEmoji });
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
      }}
      className="mt-6 rounded-full bg-amber-700 px-6 py-2 font-medium text-white hover:bg-amber-800"
    >
      {added ? "Added!" : "Add to Cart"}
    </button>
  );
}
