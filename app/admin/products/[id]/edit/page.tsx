import { notFound } from "next/navigation";
import ProductForm from "@/components/ProductForm";
import { db } from "@/lib/db";
import { updateProduct } from "@/lib/actions";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await db.product.findUnique({ where: { id: Number(id) } });

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <h1 className="text-3xl font-semibold text-zinc-900">Edit Product</h1>
      <ProductForm action={updateProduct} product={product} />
    </div>
  );
}
