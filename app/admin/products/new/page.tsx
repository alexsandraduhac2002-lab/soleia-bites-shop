import ProductForm from "@/components/ProductForm";
import { createProduct } from "@/lib/actions";

export default function NewProductPage() {
  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <h1 className="text-3xl font-semibold text-zinc-900">Add Product</h1>
      <ProductForm action={createProduct} />
    </div>
  );
}
