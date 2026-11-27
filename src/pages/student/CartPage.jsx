import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  Loader2,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { toast } from "react-hot-toast";
import Header from "../../components/layout/Header";
import { getMyOrders } from "../../api/orderService";
import { queryKeys } from "../../lib/queryClient";
import { useCart, useCartMutations } from "../../hooks/useLearningData";

const rupees = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function CartPage() {
  const navigate = useNavigate();
  const { data: cart, isLoading } = useCart();
  const { remove, clear, syncCart } = useCartMutations();
  const [removingItemId, setRemovingItemId] = useState(null);
  const { data: orders } = useQuery({
    queryKey: queryKeys.orders,
    queryFn: async () => (await getMyOrders()).data ?? [],
  });

  const pendingOrder = (orders || []).find((order) =>
    ["CREATED", "PAYMENT_PENDING"].includes(order.status)
  );

  const handleRemoveItem = async (itemId) => {
    setRemovingItemId(itemId);
    try {
      await remove.mutateAsync(itemId);
      toast.success("Item removed from cart");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to remove the item");
    } finally {
      setRemovingItemId(null);
    }
  };

  const handleClearCart = async () => {
    try {
      await clear.mutateAsync();
      toast.success("Cart cleared");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to clear the cart");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-[#00A86B]" />
      </div>
    );
  }

  const items = cart?.items || [];
  const itemCount = cart?.itemCount ?? items.length;

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-[#0B2545]">
              <ShoppingCart className="h-6 w-6" />
              My Cart
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {itemCount} item{itemCount === 1 ? "" : "s"} in your cart
            </p>
          </div>
          {itemCount > 0 && (
            <button
              type="button"
              onClick={handleClearCart}
              disabled={clear.isPending}
              className="text-sm font-semibold text-slate-500 transition-colors hover:text-red-500 disabled:opacity-60"
            >
              Clear Cart
            </button>
          )}
        </div>

        {itemCount === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-sm">
            <BookOpen className="mx-auto mb-4 h-12 w-12 text-slate-300" />
            <p className="mb-6 text-slate-500">Your cart is empty</p>

            {pendingOrder && (
              <div className="mx-auto mb-8 max-w-md rounded-xl border border-amber-200 bg-amber-50 p-5 text-left">
                <p className="font-bold text-[#0B2545]">
                  Order {pendingOrder.orderNumber} awaits payment
                </p>
                <ul className="mt-2 space-y-1">
                  {(pendingOrder.items || []).map((item) => (
                    <li
                      key={item.itemId}
                      className="flex justify-between gap-4 text-sm text-slate-600"
                    >
                      <span className="truncate">
                        {item.courseTitle || item.kitName || "Item"}
                      </span>
                      <span className="flex-shrink-0 font-semibold">
                        {rupees(item.price)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center justify-between border-t border-amber-200 pt-3">
                  <span className="font-bold text-[#0B2545]">
                    Total: {rupees(pendingOrder.finalAmount)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      navigate("/checkout", {
                        state: { orderId: pendingOrder.id },
                      })
                    }
                    className="rounded-lg bg-[#00A86B] px-4 py-2 text-sm font-bold text-white shadow transition hover:bg-[#008f5a]"
                  >
                    Complete Payment
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate("/courses")}
              className="rounded-xl bg-[#00A86B] px-6 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-[#008f5a]"
            >
              Browse Courses
            </button>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {items.map((item) => {
                const isKit = item.itemType === "KIT" || Boolean(item.kitId);
                const title = item.courseTitle || item.kitName || "Item";
                return (
                  <div
                    key={item.itemId}
                    className="flex gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
                  >
                    <img
                      src={
                        item.thumbnailUrl ||
                        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80"
                      }
                      alt={title}
                      className="h-20 w-28 flex-shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        {isKit ? "Interview Kit" : item.courseCode}
                      </p>
                      {isKit ? (
                        <p className="block truncate font-bold text-[#0B2545]">
                          {title}
                        </p>
                      ) : (
                        <Link
                          to={`/courses/${item.courseId}`}
                          className="block truncate font-bold text-[#0B2545] transition-colors hover:text-[#00A86B]"
                        >
                          {title}
                        </Link>
                      )}
                      <p className="mt-1 text-lg font-black text-[#0B2545]">
                        {rupees(item.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.itemId)}
                      disabled={removingItemId === item.itemId || remove.isPending}
                      title="Remove from cart"
                      className="self-start rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-60"
                    >
                      {removingItemId === item.itemId ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            <aside className="h-fit rounded-2xl border border-slate-100 bg-white p-6 shadow-sm lg:sticky lg:top-24">
              <h2 className="mb-4 font-bold text-[#0B2545]">Order Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{rupees(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Discount</span>
                  <span>-{rupees(cart.discount)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-[#0B2545]">
                  <span>Total</span>
                  <span>{rupees(cart.total)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  syncCart();
                  navigate("/checkout");
                }}
                disabled={itemCount === 0}
                className="mt-5 w-full rounded-xl bg-[#00A86B] py-3 font-bold text-white shadow-md transition hover:bg-[#008f5a] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Proceed to Pay
              </button>
              <p className="mt-3 text-center text-xs text-slate-400">
                Review your complete order before payment
              </p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
