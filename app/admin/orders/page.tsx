import Link from "next/link";
import { db } from "@/lib/db";
import { updateOrderStatus, deleteOrder } from "@/lib/order-actions";

const STATUSES = ["pending", "fulfilled", "cancelled"];

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  fulfilled: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default async function AdminOrdersPage() {
  const orders = await db.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: { include: { product: true } } },
  });

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <Link
        href="/admin/products"
        className="text-sm text-amber-700 hover:underline"
      >
        ← Back to products
      </Link>
      <h1 className="mt-6 text-3xl font-semibold text-zinc-900">Orders</h1>

      {orders.length === 0 ? (
        <p className="mt-4 text-zinc-600">No orders yet.</p>
      ) : (
        <ul className="mt-8 space-y-6">
          {orders.map((order) => {
            const total = order.items.reduce(
              (sum, item) => sum + item.price * item.quantity,
              0,
            );

            return (
              <li
                key={order.id}
                className="rounded-2xl border border-zinc-200 p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-zinc-900">
                      Order #{order.id}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                        STATUS_STYLES[order.status] ??
                        "bg-zinc-100 text-zinc-700"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <span className="text-sm text-zinc-500">
                    {order.createdAt.toLocaleString()}
                  </span>
                </div>

                <ul className="mt-4 divide-y divide-zinc-100 text-sm">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex justify-between py-2">
                      <span>
                        {item.product.imageEmoji} {item.product.name} ×{" "}
                        {item.quantity}
                      </span>
                      <span>₱{(item.price * item.quantity).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-2 flex items-center justify-between border-t border-zinc-100 pt-2">
                  <span className="font-medium text-zinc-900">
                    Total: ₱{total.toFixed(2)}
                  </span>

                  <div className="flex gap-2">
                    <form action={updateOrderStatus} className="flex gap-2">
                      <input type="hidden" name="id" value={order.id} />
                      <select
                        name="status"
                        defaultValue={order.status}
                        className="rounded-md border border-zinc-300 px-2 py-1 text-sm"
                      >
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        className="rounded-md bg-amber-700 px-3 py-1 text-sm text-white hover:bg-amber-800"
                      >
                        Update
                      </button>
                    </form>

                    <form action={deleteOrder}>
                      <input type="hidden" name="id" value={order.id} />
                      <button
                        type="submit"
                        className="rounded-md border border-red-200 px-3 py-1 text-sm text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </form>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
