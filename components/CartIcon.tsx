"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-context";

export default function CartIcon() {
  const { count } = useCart();

  return (
    <Link
      href="/cart"
      className="relative text-2xl"
      aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
    >
      🛒
      {count > 0 && (
        <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-700 px-1 text-xs font-medium text-white">
          {count}
        </span>
      )}
    </Link>
  );
}
