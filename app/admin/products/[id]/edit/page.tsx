import { Suspense } from "react";
import { notFound } from "next/navigation";
import ProductForm from "@/components/ProductForm";
import { db } from "@/lib/db";
import { updateProduct } from "@/lib/actions";

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <h1 className="text-3xl font-semibold text-zinc-900">Edit Product</h1>

      {/* keep params/db call unawaited here, cache components build fails otherwise */}
      <Suspense fallback={<FormSkeleton />}>
        <EditProductForm params={params} />
      </Suspense>
    </div>
  );
}

async function EditProductForm({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await db.product.findUnique({ where: { id: Number(id) } });

  if (!product) {
    notFound();
  }

  return <ProductForm action={updateProduct} product={product} />;
}

function FormSkeleton() {
  return (
    <div className="mt-8 flex flex-col gap-4 animate-pulse">
      <div className="h-10 rounded-md bg-zinc-200" />
      <div className="h-20 rounded-md bg-zinc-200" />
      <div className="h-10 rounded-md bg-zinc-200" />
    </div>
  );
}
