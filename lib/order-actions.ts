"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Resend } from "resend";
import {
  getDeliveryFee,
  getDeliveryFeeFromCoords,
  searchAddress,
  type Coords,
} from "@/lib/delivery";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

// skips silently when RESEND_API_KEY isn't set yet, so orders still work
// before the key is configured
async function sendOrderConfirmationEmail(
  email: string | null,
  orderId: number,
) {
  if (!resend || !email) return;

  // Resend's SDK returns { error } instead of throwing, so a bad address or
  // an unverified sending domain would otherwise fail without a trace
  const { error } = await resend.emails.send({
    from: "Soleia Bites <onboarding@resend.dev>",
    to: email,
    subject: `Order #${orderId} confirmed — Soleia Bites`,
    text: `Thanks for your order! Your order #${orderId} has been received and is being prepared.`,
  });
  if (error) {
    console.warn(`Order #${orderId} confirmation email failed:`, error.message);
  }
}

// called as the customer types the delivery address, so they can pick a
// real place instead of typing something a geocoder has to guess at
export async function searchDeliveryAddress(query: string) {
  return searchAddress(query);
}

// called from the checkout forms once the customer picks a suggestion (or,
// as a fallback, when they just type and hit "Check Fee"), so they see the
// fee before they commit to the order — the actual order recomputes it
// again at save time rather than trusting whatever the client echoes back
export async function previewDeliveryFee(
  deliveryAddress: string,
  coords?: Coords,
) {
  if (coords) return getDeliveryFeeFromCoords(coords);
  if (!deliveryAddress.trim()) return null;
  return getDeliveryFee(deliveryAddress);
}

function deliveryFeeFromFormData(formData: FormData, address: string) {
  const lat = formData.get("deliveryLat");
  const lon = formData.get("deliveryLon");
  if (lat && lon) {
    return getDeliveryFeeFromCoords([Number(lon), Number(lat)]);
  }
  return getDeliveryFee(address);
}

// the cart page calls this directly (not via a <form>), so it takes a
// plain argument instead of FormData. Returns the new order id instead of
// redirecting here — the caller still needs to clear localStorage first.
export async function placeOrder(
  cartItems: { productId: number; quantity: number }[],
  customer: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    deliveryAddress: string;
    deliveryCoords?: Coords;
  },
) {
  if (cartItems.length === 0) {
    return null;
  }

  // look up real prices/availability ourselves — never trust what the
  // client sent, the cart in the browser could've been tampered with
  const products = await db.product.findMany({
    where: { id: { in: cartItems.map((i) => i.productId) } },
  });

  const deliveryFee = customer.deliveryCoords
    ? await getDeliveryFeeFromCoords(customer.deliveryCoords)
    : await getDeliveryFee(customer.deliveryAddress);

  const order = await db.order.create({
    data: {
      customerName: customer.customerName,
      customerPhone: customer.customerPhone,
      customerEmail: customer.customerEmail,
      deliveryAddress: customer.deliveryAddress,
      deliveryFee,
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
  await sendOrderConfirmationEmail(customer.customerEmail, order.id);
  return order.id;
}

// tinatawag ito ng checkout form (<form action={confirmOrder}>) — dito lang
// talaga nangyayari ang pag-save sa database, pag pinindot ang "Confirm Order"
export async function confirmOrder(formData: FormData) {
  // kinukuha ang values mula sa form — kasama ang hidden inputs
  // (productId, quantity) at ang customer details na tina-type ng user
  const productId = Number(formData.get("productId"));
  const quantity = Number(formData.get("quantity"));
  const customerName = String(formData.get("customerName"));
  const customerPhone = String(formData.get("customerPhone"));
  const customerEmail = String(formData.get("customerEmail"));
  const deliveryAddress = String(formData.get("deliveryAddress"));

  // hinahanap ulit sa database — parehong dahilan sa placeOrder sa itaas,
  // hindi natin basta tinitiwalaan ang presyo mula lang sa form
  const product = await db.product.findUnique({ where: { id: productId } });

  // sakaling nabago na ang availability habang nasa checkout page pa ang user
  if (!product || !product.available) {
    redirect("/menu");
  }

  const deliveryFee = await deliveryFeeFromFormData(formData, deliveryAddress);

  const order = await db.order.create({
    data: {
      customerName,
      customerPhone,
      customerEmail,
      deliveryAddress,
      deliveryFee,
      items: {
        create: [
          {
            productId: product.id,
            quantity,
            price: product.price,
          },
        ],
      },
    },
  });

  revalidatePath("/admin/orders");
  await sendOrderConfirmationEmail(customerEmail, order.id);
  // dito na papunta pagkatapos ma-save — kasama ang bagong order id sa URL
  redirect(`/order/confirmation?id=${order.id}`);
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
