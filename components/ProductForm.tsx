// This component has no "use client" at the top, and doesn't need one.
// A <form action={...}> that calls a Server Action needs no useState,
// no onSubmit, no fetch — the browser submits the form, and Next.js
// routes it straight to the server function. It's a Server Component.

type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  imageEmoji: string;
  available: boolean;
};

export default function ProductForm({
  action,
  product,
}: {
  action: (formData: FormData) => Promise<void>;
  product?: Product;
}) {
  return (
    <form action={action} className="mt-8 flex flex-col gap-4">
      {/* Only present on the edit form — createProduct doesn't read it. */}
      {product && <input type="hidden" name="id" value={product.id} />}

      <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700">
        Name
        <input
          name="name"
          required
          defaultValue={product?.name}
          className="rounded-md border border-zinc-300 px-3 py-2"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700">
        Description
        <textarea
          name="description"
          required
          rows={3}
          defaultValue={product?.description}
          className="rounded-md border border-zinc-300 px-3 py-2"
        />
      </label>

      <div className="flex gap-4">
        <label className="flex flex-1 flex-col gap-1 text-sm font-medium text-zinc-700">
          Price
          <input
            name="price"
            type="number"
            step="0.01"
            min="0"
            required
            defaultValue={product?.price}
            className="rounded-md border border-zinc-300 px-3 py-2"
          />
        </label>

        <label className="flex flex-1 flex-col gap-1 text-sm font-medium text-zinc-700">
          Category
          <input
            name="category"
            required
            defaultValue={product?.category}
            placeholder="Bread, Cake, Cookie..."
            className="rounded-md border border-zinc-300 px-3 py-2"
          />
        </label>

        <label className="flex w-24 flex-col gap-1 text-sm font-medium text-zinc-700">
          Emoji
          <input
            name="imageEmoji"
            defaultValue={product?.imageEmoji ?? "🥐"}
            className="rounded-md border border-zinc-300 px-3 py-2 text-center"
          />
        </label>
      </div>

      <label className="flex items-center gap-2 text-sm font-medium text-zinc-700">
        <input
          type="checkbox"
          name="available"
          defaultChecked={product?.available ?? true}
        />
        Available (uncheck for &quot;Sold out today&quot;)
      </label>

      <button
        type="submit"
        className="mt-2 rounded-full bg-amber-700 px-6 py-2 font-medium text-white hover:bg-amber-800"
      >
        {product ? "Save Changes" : "Create Product"}
      </button>
    </form>
  );
}
