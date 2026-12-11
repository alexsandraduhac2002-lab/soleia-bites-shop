import Link from "next/link";
import { db } from "@/lib/db";
import { deleteProduct } from "@/lib/actions";

// Note: this page has no login check yet — anyone who knows the URL
// can reach it. That's fine for now; we'll add admin authentication
// as its own later step, once the CRUD itself is solid.
export default async function AdminProductsPage() {
  const products = await db.product.findMany({ orderBy: { id: "asc" } });

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold text-zinc-900">Products</h1>
        <Link
          href="/admin/products/new"
          className="rounded-full bg-amber-700 px-5 py-2 text-sm font-medium text-white hover:bg-amber-800"
        >
          + Add Product
        </Link>
      </div>

      <table className="mt-8 w-full text-left text-sm">
        <thead>
          <tr className="border-b border-zinc-200 text-zinc-500">
            <th className="py-2 font-medium">Name</th>
            <th className="py-2 font-medium">Category</th>
            <th className="py-2 font-medium">Price</th>
            <th className="py-2 font-medium">Status</th>
            <th className="py-2"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {products.map((product) => (
            <tr key={product.id}>
              <td className="py-3">
                {product.imageEmoji} {product.name}
              </td>
              <td className="py-3 text-zinc-600">{product.category}</td>
              <td className="py-3 text-zinc-600">
                ${product.price.toFixed(2)}
              </td>
              <td className="py-3">
                {product.available ? (
                  <span className="text-green-700">Available</span>
                ) : (
                  <span className="text-red-600">Sold out</span>
                )}
              </td>
              <td className="py-3 text-right">
                <Link
                  href={`/admin/products/${product.id}/edit`}
                  className="text-amber-700 hover:underline"
                >
                  Edit
                </Link>
                {/* A form is the standard way to call a Server Action
                    that changes data — no onClick/fetch needed. */}
                <form
                  action={deleteProduct}
                  className="ml-4 inline"
                >
                  <input type="hidden" name="id" value={product.id} />
                  <button
                    type="submit"
                    className="text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
