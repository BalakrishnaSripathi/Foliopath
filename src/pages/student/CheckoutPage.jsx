import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import { toast } from "react-hot-toast";
import Header from "../../components/layout/Header";
import { useAuth } from "../../context/AuthContext";
import { useCart, useEnrollmentSyncActions } from "../../hooks/useLearningData";
import { checkoutCart, getMyOrders } from "../../api/orderService";
import { getCourseById } from "../../api/courseService";
import { getKitById } from "../../api/interviewKitService";
import { getPaymentStatus, payOrder } from "../../api/paymentService";
import { queryKeys } from "../../lib/queryClient";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80";

const rupees = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

/** Live course details for the checkout description / duration columns. */
function ItemDescription({ item }) {
  const isKit = item.itemType === "KIT" || Boolean(item.kitId);
  const { data } = useQuery({
    queryKey: isKit
      ? ["kit", item.kitId]
      : queryKeys.course(item.courseId),
    queryFn: async () =>
      isKit
        ? (await getKitById(item.kitId)).data
        : (await getCourseById(item.courseId)).data,
    enabled: Boolean(isKit ? item.kitId : item.courseId),
  });

  const moduleCount = data?.modules?.length ?? data?.courseModules?.length ?? 0;
  const description =
    data?.shortDescription || data?.description || "Lifetime access to all content.";

  return (
    <div className="mt-3 grid gap-2 text-xs text-slate-500 sm:grid-cols-2">
      <p className="line-clamp-2">{description}</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:justify-end">
        <span className="inline-flex items-center gap-1">
          <CalendarDays className="h-3.5 w-3.5 text-[#00A86B]" />
          Self-paced · No fixed batch
        </span>
        <span className="inline-flex items-center gap-1">
          <BookOpen className="h-3.5 w-3.5 text-[#00A86B]" />
          {moduleCount > 0 ? `${moduleCount} modules` : "Lifetime access"}
        </span>
      </div>
    </div>
  );
}

function Stepper({ step }) {
  const steps = [
    ["1", "Cart"],
    ["2", "Checkout"],
    ["3", "Payment"],
  ];
  const activeIndex = step === "payment" ? 2 : 1;

  return (
    <div className="mb-8 flex items-center justify-center gap-2 sm:gap-4">
      {steps.map(([number, label], index) => (
        <div key={number} className="flex items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-2">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                index < activeIndex
                  ? "bg-[#00A86B] text-white"
                  : index === activeIndex
                    ? "bg-[#00A86B] text-white ring-4 ring-[#00A86B]/15"
                    : "bg-slate-200 text-slate-500"
              }`}
            >
              {number}
            </span>
            <span
              className={`text-xs font-semibold ${
                index <= activeIndex ? "text-[#0B2545]" : "text-slate-400"
              }`}
            >
              {label}
            </span>
          </div>
          {index < steps.length - 1 && (
            <span className="h-px w-6 bg-slate-200 sm:w-12" />
          )}
        </div>
      ))}
    </div>
  );
}

export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const syncEnrollments = useEnrollmentSyncActions();
  const { data: cart, isLoading } = useCart();
  const { data: orders } = useQuery({
    queryKey: queryKeys.orders,
    queryFn: async () => (await getMyOrders()).data ?? [],
  });

  const [step, setStep] = useState("details");
  const [paying, setPaying] = useState(false);
  const [pendingOrderId, setPendingOrderId] = useState(
    location.state?.orderId ?? null
  );
  const [pendingResult, setPendingResult] = useState(null);

  const pendingOrder = useMemo(
    () =>
      (orders || []).find((order) =>
        ["CREATED", "PAYMENT_PENDING"].includes(order.status)
      ) || null,
    [orders]
  );

  const fromCart = Boolean(cart?.items?.length);
  const items = fromCart ? cart.items : pendingOrder?.items || [];
  const fallbackTotal = pendingOrder?.finalAmount ?? 0;
  const subtotal = fromCart ? cart.subtotal ?? cart.total : fallbackTotal;
  const discount = fromCart ? cart.discount ?? 0 : 0;
  const total = fromCart ? cart.total : fallbackTotal;

  const showSuccess = async (result) => {
    await syncEnrollments();
    queryClient.removeQueries({ queryKey: queryKeys.cart });
    await queryClient.invalidateQueries({ queryKey: queryKeys.myInvoices });
    navigate("/StudentDashboard/my-courses", {
      replace: true,
      state: { paymentSuccess: result },
    });
  };

  const handlePayNow = async () => {
    if (paying) return;
    setPaying(true);
    try {
      let orderId;
      if (fromCart) {
        const { data: order } = await checkoutCart();
        orderId = order.id;
        setPendingOrderId(order.id);
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: queryKeys.cart }),
          queryClient.invalidateQueries({ queryKey: queryKeys.orders }),
        ]);
      } else {
        orderId = pendingOrderId || pendingOrder?.id;
      }
      if (!orderId) {
        throw new Error("Your checkout could not be started. Please try again.");
      }

      const result = await payOrder({
        orderId,
        prefill: {
          name: [user?.firstName, user?.lastName].filter(Boolean).join(" "),
          email: user?.email,
        },
      });

      if (result.paymentStatus === "SUCCESS") {
        await showSuccess(result);
      } else if (result.paymentStatus === "PENDING") {
        setPendingResult(result);
        await syncEnrollments();
        toast("Payment is processing. Check its status to confirm enrollment.", {
          icon: "⏳",
          duration: 5000,
        });
      } else {
        toast.error(result.message || "Payment could not be completed.");
        await syncEnrollments();
      }
    } catch (error) {
      console.error("Payment failed:", error);
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Payment could not be completed. Please try again."
      );
      await queryClient.invalidateQueries({ queryKey: queryKeys.cart });
      await queryClient.invalidateQueries({ queryKey: queryKeys.orders });
    } finally {
      setPaying(false);
    }
  };

  const handleCheckStatus = async () => {
    const orderId = pendingOrderId || pendingOrder?.id;
    if (!orderId || paying) return;
    setPaying(true);
    try {
      const { data } = await getPaymentStatus(orderId);
      if (data.paymentStatus === "SUCCESS") {
        await showSuccess(data);
      } else {
        toast(data.message || "Payment is still pending.", { icon: "⏳" });
        if (data.paymentStatus === "FAILED") setPendingResult(null);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not check the payment status"
      );
    } finally {
      setPaying(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-[#00A86B]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => (step === "payment" ? setStep("details") : navigate("/cart"))}
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-[#00A86B]"
        >
          <ArrowLeft className="h-4 w-4" />
          {step === "payment" ? "Back to checkout" : "Back to cart"}
        </button>

        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-[#0B2545] sm:text-3xl">
            {step === "payment" ? "Payment Details" : "Checkout"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {step === "payment"
              ? "Review your order and complete payment securely"
              : "Review your selected courses before payment"}
          </p>
        </div>
        <Stepper step={step} />

        {items.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-sm">
            <ShoppingCart className="mx-auto mb-4 h-12 w-12 text-slate-300" />
            <p className="text-slate-500">There is nothing to check out yet.</p>
            <button
              type="button"
              onClick={() => navigate("/courses")}
              className="mt-6 rounded-xl bg-[#00A86B] px-6 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-[#008f5a]"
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
                    className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
                  >
                    <div className="flex gap-4">
                      <img
                        src={item.thumbnailUrl || DEFAULT_IMAGE}
                        alt={title}
                        className="h-24 w-32 flex-shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                          {item.courseCode || "Interview Kit"}
                        </p>
                        <h2 className="truncate font-bold text-[#0B2545]">{title}</h2>
                        <ItemDescription item={item} />
                      </div>
                      <div className="flex flex-col items-end justify-between">
                        <div className="text-right">
                          <p className="text-xs text-slate-400 line-through">
                            {rupees(item.price)}
                          </p>
                          <p className="text-lg font-black text-[#0B2545]">
                            {rupees(item.price)}
                          </p>
                          <p className="text-[11px] font-semibold text-[#00A86B]">
                            Discount {rupees(discount)}
                          </p>
                        </div>
                        {isKit && (
                          <span className="text-[10px] font-semibold text-slate-400">
                            Interview Kit
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <aside className="h-fit rounded-2xl border border-slate-100 bg-white p-6 shadow-sm lg:sticky lg:top-24">
              <h2 className="mb-4 font-bold text-[#0B2545]">Payment Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Course fee ({items.length})</span>
                  <span>{rupees(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Discount</span>
                  <span className="text-[#00A86B]">-{rupees(discount)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-[#0B2545]">
                  <span>Total payable</span>
                  <span>{rupees(total)}</span>
                </div>
              </div>

              {step === "details" ? (
                <button
                  type="button"
                  onClick={() => setStep("payment")}
                  disabled={items.length === 0}
                  className="mt-6 w-full rounded-xl bg-[#00A86B] py-3 font-bold text-white shadow-md transition hover:bg-[#008f5a] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Proceed to Pay
                </button>
              ) : (
                <>
                  <p className="mt-6 rounded-xl bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-800">
                    Payments are processed securely by Razorpay. Your enrollment is
                    confirmed once the payment is successful.
                  </p>
                  <button
                    type="button"
                    onClick={handlePayNow}
                    disabled={paying || total <= 0}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#00A86B] py-3 font-bold text-white shadow-md transition hover:bg-[#008f5a] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {paying ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-4 w-4" /> Pay Now {rupees(total)}
                      </>
                    )}
                  </button>
                  {pendingResult && (
                    <button
                      type="button"
                      onClick={handleCheckStatus}
                      disabled={paying}
                      className="mt-3 w-full rounded-xl border border-amber-300 bg-amber-50 py-2.5 text-sm font-bold text-amber-700 transition hover:bg-amber-100 disabled:opacity-60"
                    >
                      Check payment status
                    </button>
                  )}
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-400">
                    <Lock className="h-3.5 w-3.5" />
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Secured by Razorpay · UPI, cards, QR &amp; net banking
                  </p>
                </>
              )}
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
