"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { placeOrder } from "@/lib/order-actions";
import CheckoutFormFields from "@/components/CheckoutFormFields";

export default function CartCheckoutPage() {
    const { items, subtotal, clear } = useCart();
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    function handleConfirm(formData: FormData) {
        const customerName = String(formData.get("customerName"));
        const customerPhone = String(formData.get("customerPhone"));
        const customerEmail = String(formData.get("customerEmail"));
        const deliveryAddress = String(formData.get("deliveryAddress"));
        const deliveryLat = formData.get("deliveryLat");
        const deliveryLon = formData.get("deliveryLon");
        const deliveryCoords: [number, number] | undefined =
            deliveryLat && deliveryLon
                ? [Number(deliveryLon), Number(deliveryLat)]
                : undefined;

        setError(null);
        startTransition(async () => {
            const orderId = await placeOrder(
                items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
                { customerName, customerPhone, customerEmail, deliveryAddress, deliveryCoords },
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
        <div className="mx-auto max-w-xl px-6 py-16">
            <Link href="/cart" className="text-sm text-amber-700 hover:underline">
                ← Back to cart
            </Link>

            <h1 className="mt-6 text-3xl font-semibold text-zinc-900">Checkout</h1>

            <div className="mt-6 rounded-2xl border border-zinc-200 p-6">
                <ul className="divide-y divide-zinc-100 text-sm">
                    {items.map((item) => (
                        <li key={item.productId} className="flex justify-between py-2">
                            <span>
                                {item.imageEmoji} {item.name} × {item.quantity}
                            </span>
                            <span>₱{(item.price * item.quantity).toFixed(2)}</span>
                        </li>
                    ))}
                </ul>
                <div className="mt-2 flex items-center justify-between border-t border-zinc-100 pt-2 font-medium text-zinc-900">
                    <span>Subtotal</span>
                    <span>₱{subtotal.toFixed(2)}</span>
                </div>
            </div>

            <form action={handleConfirm} className="mt-6 flex flex-col gap-4">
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

                <CheckoutFormFields itemsTotal={subtotal} isSubmitting={isPending}>
                    {error && <p className="text-sm text-red-600">{error}</p>}
                </CheckoutFormFields>
            </form>
        </div>
    );
}