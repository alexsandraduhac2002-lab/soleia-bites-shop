"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function parseProductForm(formData: FormData) {
  return {
    name: String(formData.get("name")),
    description: String(formData.get("description")),
    price: Number(formData.get("price")),
    category: String(formData.get("category")),
    imageEmoji: String(formData.get("imageEmoji") || "🥐"),
    // checkbox only shows up in FormData when checked
    available: formData.get("available") === "on",
    bestSeller: formData.get("bestSeller") === "on",
  };
}

export async function createProduct(formData: FormData) {
  const data = parseProductForm(formData);
  await db.product.create({ data });

  // revalidate or the new product won't show up til next deploy
  revalidatePath("/menu");
  revalidatePath("/admin/products");
  revalidatePath("/");
  redirect("/admin/products");
}

export async function updateProduct(formData: FormData) {
  const id = Number(formData.get("id"));
  const data = parseProductForm(formData);
  await db.product.update({ where: { id }, data });

  revalidatePath("/menu");
  revalidatePath(`/menu/${id}`);
  revalidatePath("/admin/products");
  revalidatePath("/");
  redirect("/admin/products");
}

export async function deleteProduct(formData: FormData) {
  const id = Number(formData.get("id"));
  await db.product.delete({ where: { id } });

  revalidatePath("/menu");
  revalidatePath("/admin/products");
}
