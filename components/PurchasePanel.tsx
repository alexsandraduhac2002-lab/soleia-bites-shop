"use client";

import { useState } from "react";
import AddToCartButton from "@/components/AddToCartButton";
import BuyNowButton from "@/components/BuyNowButton";

// dito "nakatira" ang quantity state — kaya nasa iisang lugar na lang (dito)
// ito nililikha, pwede na itong ibahagi (share) kapwa sa price row at sa
// BuyNowButton, kahit magkaiba sila ng lugar sa UI
export default function PurchasePanel({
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
  const [quantity, setQuantity] = useState(1);

  return (
    <>
      {/* price + quantity, magkatabi */}
      <div className="mt-4 flex items-center gap-3">
        <p className="text-2xl font-semibold text-zinc-900">
          ₱{price.toFixed(2)}
        </p>
        <input
          type="number"
          min="1"
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value) || 1)}
          className="w-16 rounded-md border border-zinc-300 px-2 py-1 text-center"
        />
      </div>

      {/* dalawang buttons, magkatabi din */}
      <div className="mt-6 flex items-center gap-3">
        <AddToCartButton
          productId={productId}
          name={name}
          price={price}
          imageEmoji={imageEmoji}
          available={available}
        />
        <BuyNowButton
          productId={productId}
          available={available}
          quantity={quantity}
        />
      </div>
    </>
  );
}
