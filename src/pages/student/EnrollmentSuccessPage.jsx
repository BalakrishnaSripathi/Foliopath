import { useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgeCheck,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Download,
  Loader2,
  ReceiptText,
  Send,
} from "lucide-react";
import { toast } from "react-hot-toast";
import Header from "../../components/layout/Header";
import { getOrder } from "../../api/orderService";
import { getPaymentStatus } from "../../api/paymentService";
import {
  downloadInvoicePdf,
  getMyInvoices,
  resendInvoiceEmail,
} from "../../api/invoiceService";
import { queryKeys, notifyEnrollmentChanged } from "../../lib/queryClient";
import { formatMoney } from "../../lib/invoiceUtils";

const rupees = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function EnrollmentSuccessPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const stateResult = location.state?.result;

  useEffect(() => {
    const refresh = async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.enrollments }),
        queryClient.invalidateQueries({ queryKey: queryKeys.cart }),
        queryClient.invalidateQueries({ queryKey: queryKeys.orders }),
        queryClient.invalidateQueries({ queryKey: queryKeys.myInvoices }),
        queryClient.invalidateQueries({ queryKey: queryKeys.invoices }),
      ]);
      notifyEnrollmentChanged();
    };
    refresh();
  }, [queryClient]);

  const { data: order, isLoading: orderLoading } = useQuery({
    queryKey: ["order", orderId],
    queryFn: async () => (await getOrder(orderId)).data,
    enabled: Boolean(orderId),
  });

  const { data: statusResult, isLoading: statusLoading } = useQuery({
    queryKey: queryKeys.paymentStatus(orderId),
    queryFn: async () => (await getPaymentStatus(orderId)).data,
    enabled: Boolean(orderId) && !stateResult?.razorpayPaymentId,
  });

  const { data: invoicePage } = useQuery({
    queryKey: [...queryKeys.myInvoices, { orderId }],
    queryFn: async () => (await getMyInvoices({ page: 0, size: 100 })).data,
    enabled: Boolean(orderId),
    refetchInterval: (query) => {
      const found = (query.state.data?.content || []).some(
        (item) => item.orderId === orderId
      );
      return found || query.state.dataUpdateCount >= 8 ? false : 1500;
    },
  });

  const result = stateResult || statusResult;
  const invoice = (invoicePage?.content || []).find(
    (item) => item.orderId === orderId
  );

  const handleDownloadInvoice = async () => {
    if (!invoice) return;
    try {
      await downloadInvoicePdf(invoice.id);
      toast.success("Invoice downloaded.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not download the invoice.");
    }
  };

  const handleEmailInvoice = async () => {
    if (!invoice) return;
    try {
      await resendInvoiceEmail(invoice.id);
      toast.success("Invoice sent to your registered email.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not resend the invoice email.");
    }
  };

  if (orderLoading || statusLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-[#00A86B]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-emerald-100 bg-white p-8 text-center shadow-sm sm:p-12">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#00A86B]/10">
            <CheckCircle2 className="h-9 w-9 text-[#00A86B]" />
          </div>
          <h1 className="text-2xl font-bold text-[#0B2545] sm:text-3xl">
            Enrollment confirmed!
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            {result?.message ||
              "Your payment was successful and your courses are now unlocked."}
          </p>

          <div className="mt-8 space-y-3 text-left">
            {(order?.items || []).map((item) => (
              <div
                key={item.itemId}
                className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4"
              >
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-[#00A86B]/10">
                  <BookOpen className="h-5 w-5 text-[#00A86B]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#0B2545]">
                    {item.courseTitle || item.kitName || "Course"}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                    <CalendarDays className="h-3 w-3" />
                    Self-paced · No fixed batch · Enrolled
                  </p>
                </div>
                <span className="text-sm font-bold text-[#00A86B]">Enrolled</span>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-slate-100 bg-white p-5 text-left">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0B2545]">
              <ReceiptText className="h-4 w-4 text-[#00A86B]" />
              Transaction details
            </h2>
            <dl className="grid gap-2 text-xs sm:grid-cols-2">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-400">Payment ID</dt>
                <dd className="break-all font-semibold text-[#0B2545]">
                  {result?.razorpayPaymentId || "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-400">Order number</dt>
                <dd className="font-semibold text-[#0B2545]">
                  {result?.orderNumber || order?.orderNumber || "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-400">Amount paid</dt>
                <dd className="font-bold text-[#00A86B]">
                  {rupees(result?.amount ?? order?.finalAmount)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-400">Method</dt>
                <dd className="font-semibold text-[#0B2545] capitalize">
                  {result?.paymentMethod || "Razorpay"}
                </dd>
              </div>
            </dl>
          </div>

          {invoice && (
            <div className="mt-4 rounded-xl border border-[#00A86B]/20 bg-[#00A86B]/5 p-5 text-left">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-sm font-bold text-[#0B2545]">
                    <ReceiptText className="h-4 w-4 text-[#00A86B]" />
                    Tax invoice ready
                  </h2>
                  <p className="mt-1 font-mono text-xs font-semibold text-[#0B2545]">
                    {invoice.invoiceNumber}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatMoney(invoice.totalAmount, invoice.currency)} · Email status:{" "}
                    {invoice.emailStatus || "-"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadInvoice}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#00A86B]/30 bg-white px-3 py-2 text-xs font-bold text-[#00A86B] transition hover:bg-[#00A86B]/10"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download invoice
                  </button>
                  <button
                    type="button"
                    onClick={handleEmailInvoice}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#00A86B] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#008f5a]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Email invoice
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => navigate("/StudentDashboard/my-courses")}
              className="rounded-xl bg-[#00A86B] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#008f5a]"
            >
              Go to My Courses
            </button>
            <button
              type="button"
              onClick={() => navigate("/StudentDashboard/invoices")}
              className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-600 transition hover:border-[#00A86B] hover:text-[#00A86B]"
            >
              View my invoices
            </button>
            <button
              type="button"
              onClick={() => navigate("/courses")}
              className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-600 transition hover:border-[#00A86B] hover:text-[#00A86B]"
            >
              Continue browsing
            </button>
          </div>

          <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <CreditCard className="h-3.5 w-3.5" />
            <BadgeCheck className="h-3.5 w-3.5" />
            Secured by Razorpay
          </p>
        </div>
      </div>
    </div>
  );
}
