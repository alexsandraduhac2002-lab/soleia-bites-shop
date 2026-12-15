"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

// the cart page calls this directly (not via a <form>), so it takes a
// plain argument instead of FormData. Returns the new order id instead of
// redirecting here — the caller still needs to clear localStorage first.
export async function placeOrder(
  cartItems: { productId: number; quantity: number }[],
) {
  if (cartItems.length === 0) {
    return null;
  }

  // look up real prices/availability ourselves — never trust what the
  // client sent, the cart in the browser could've been tampered with
  const products = await db.product.findMany({
    where: { id: { in: cartItems.map((i) => i.productId) } },
  });

  const order = await db.order.create({
    data: {
      items: {
        create: cartItems
          .map((item) => {
            const product = products.find((p) => p.id === item.productId);
            if (!product || !product.available) return null;
            return {
              productId: product.id,
              quantity: item.quantity,
              price: product.price,
            };
          })
          .filter((item) => item !== null),
      },
    },
  });

  revalidatePath("/admin/orders");
  return order.id;
}

export async function updateOrderStatus(formData: FormData) {
  const id = Number(formData.get("id"));
  const status = String(formData.get("status"));
  await db.order.update({ where: { id }, data: { status } });

  revalidatePath("/admin/orders");
}

export async function deleteOrder(formData: FormData) {
  const id = Number(formData.get("id"));
  // OrderItem rows reference this order, so they go first or the delete
  // fails on the foreign key
  await db.orderItem.deleteMany({ where: { orderId: id } });
  await db.order.delete({ where: { id } });

  revalidatePath("/admin/orders");
}
