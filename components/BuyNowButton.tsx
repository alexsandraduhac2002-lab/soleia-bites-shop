"use client";

import Link from "next/link";

export default function BuyNowButton({
    productId,
    available,
    quantity,
}: {
    productId: number;
    available: boolean;
    quantity: number;
}) {
    if (!available) return null;

    return (
        <Link
            href={`/checkout?productId=${productId}&quantity=${quantity}`}
            className="rounded-full border border-amber-700 px-6 py-2 font-medium text-amber-700 hover:bg-amber-50"
        >
            Buy Now
        </Link>
    );
}