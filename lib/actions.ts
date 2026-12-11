"use server";

// Every function in this file runs on the SERVER, never in the
// browser — that's what "use server" at the top of the file means.
// A <form action={createProduct}> below sends the form fields here
// directly, with no API route and no fetch() call to write yourself.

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
    // A checkbox only appears in FormData at all when it's checked,
    // so its presence (not its value) is what we test for.
    available: formData.get("available") === "on",
  };
}

// CREATE
export async function createProduct(formData: FormData) {
  const data = parseProductForm(formData);
  await db.product.create({ data });

  // The menu page already ran once and its HTML is cached — without
  // this, your new product wouldn't show up until a manual refresh
  // cycle happened on its own.
  revalidatePath("/menu");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

// UPDATE
export async function updateProduct(formData: FormData) {
  const id = Number(formData.get("id"));
  const data = parseProductForm(formData);
  await db.product.update({ where: { id }, data });

  revalidatePath("/menu");
  revalidatePath(`/menu/${id}`);
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

// DELETE
export async function deleteProduct(formData: FormData) {
  const id = Number(formData.get("id"));
  await db.product.delete({ where: { id } });

  revalidatePath("/menu");
  revalidatePath("/admin/products");
}
