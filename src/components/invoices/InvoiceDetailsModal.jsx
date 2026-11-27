import { useState } from "react";
import { toast } from "react-hot-toast";
import {
  Download,
  Eye,
  Loader2,
  Mail,
  ReceiptText,
  Send,
  X,
} from "lucide-react";
import {
  downloadInvoicePdf,
  openInvoicePdf,
  resendInvoiceEmail,
} from "../../api/invoiceService";
import { formatDate, formatMoney, statusBadgeClass } from "../../lib/invoiceUtils";

const errorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

function Badge({ status }) {
  return (
    <span
      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${statusBadgeClass(status)}`}
    >
      {status || "-"}
    </span>
  );
}

function Detail({ label, value, mono = false }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p
        className={`mt-0.5 break-words text-sm font-semibold text-[#0B2545] ${
          mono ? "font-mono text-xs" : ""
        }`}
      >
        {value || "-"}
      </p>
    </div>
  );
}

export default function InvoiceDetailsModal({
  invoice,
  onClose,
  onUpdated,
  allowEmailOverride = false,
}) {
  const [email, setEmail] = useState("");
  const [busyAction, setBusyAction] = useState(null);

  if (!invoice) return null;

  const runAction = async (key, action, successMessage) => {
    if (busyAction) return;
    setBusyAction(key);
    try {
      await action();
      if (successMessage) toast.success(successMessage);
    } catch (error) {
      toast.error(errorMessage(error, "Action could not be completed."));
    } finally {
      setBusyAction(null);
    }
  };

  const handleResend = () =>
    runAction(
      "resend",
      async () => {
        const { data } = await resendInvoiceEmail(
          invoice.id,
          allowEmailOverride && email.trim() ? email.trim() : undefined
        );
        await onUpdated?.(data);
      },
      "Invoice email sent successfully."
    );

  const currency = invoice.currency || "INR";
  const money = (value) => formatMoney(value, currency);
  const hasDiscounts =
    Number(invoice.discountAmount) > 0 ||
    Number(invoice.couponDiscountAmount) > 0 ||
    Number(invoice.scholarshipAmount) > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-3 py-6">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <ReceiptText className="h-5 w-5 text-[#00A86B]" />
              <h2 className="truncate text-lg font-extrabold text-[#0B2545]">
                {invoice.invoiceNumber || "Invoice"}
              </h2>
              <Badge status={invoice.paymentStatus} />
              <Badge status={invoice.emailStatus} />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Issued {formatDate(invoice.invoiceDate, true)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close invoice details"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Payment details
            </h3>
            <div className="grid gap-4 rounded-xl border border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-2 lg:grid-cols-3">
              <Detail label="Student" value={invoice.studentName} />
              <Detail label="Student code" value={invoice.studentCode} />
              <Detail label="Email" value={invoice.studentEmail} />
              <Detail label="Phone" value={invoice.studentPhone} />
              <Detail label="GSTIN" value={invoice.studentGstin} />
              <Detail label="Order number" value={invoice.orderNumber} />
              <Detail label="Payment date" value={formatDate(invoice.paymentDate, true)} />
              <Detail label="Payment method" value={invoice.paymentMethod} />
              <Detail label="Payment reference" value={invoice.paymentReference} />
              <Detail label="Razorpay order" value={invoice.razorpayOrderId} mono />
              <Detail label="Razorpay payment" value={invoice.razorpayPaymentId} mono />
              <Detail label="Billing address" value={invoice.billingAddress} />
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Line items
            </h3>
            <div className="overflow-x-auto rounded-xl border border-slate-100">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Description</th>
                    <th className="px-3 py-2 text-right font-semibold">Qty</th>
                    <th className="px-3 py-2 text-right font-semibold">Unit price</th>
                    <th className="px-3 py-2 text-right font-semibold">Discount</th>
                    <th className="px-3 py-2 text-right font-semibold">Tax</th>
                    <th className="px-3 py-2 text-right font-semibold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(invoice.items || []).length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-6 text-center text-slate-400">
                        No line items found.
                      </td>
                    </tr>
                  ) : (
                    invoice.items.map((item) => (
                      <tr key={item.id || item.lineNumber} className="text-slate-600">
                        <td className="px-3 py-2.5">
                          <p className="font-semibold text-[#0B2545]">
                            {item.description || "Item"}
                          </p>
                          <p className="text-[11px] text-slate-400">{item.itemType || "-"}</p>
                        </td>
                        <td className="px-3 py-2.5 text-right">{item.quantity ?? 1}</td>
                        <td className="px-3 py-2.5 text-right">{money(item.unitPrice)}</td>
                        <td className="px-3 py-2.5 text-right">{money(item.discountAmount)}</td>
                        <td className="px-3 py-2.5 text-right">
                          {money(item.taxAmount)}
                          <span className="ml-1 text-[11px] text-slate-400">
                            @{item.taxRate ?? 0}%
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right font-bold text-[#0B2545]">
                          {money(item.lineTotal)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <section>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                Tax breakdown
              </h3>
              <div className="overflow-hidden rounded-xl border border-slate-100">
                {(invoice.taxes || []).length === 0 ? (
                  <p className="px-4 py-5 text-center text-sm text-slate-400">
                    No tax records for this invoice.
                  </p>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-3 py-2 font-semibold">Tax</th>
                        <th className="px-3 py-2 text-right font-semibold">Rate</th>
                        <th className="px-3 py-2 text-right font-semibold">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {invoice.taxes.map((tax) => (
                        <tr key={tax.id || tax.taxCode} className="text-slate-600">
                          <td className="px-3 py-2.5">
                            <p className="font-semibold text-[#0B2545]">
                              {tax.taxName || tax.taxCode || "Tax"}
                            </p>
                            <p className="text-[11px] text-slate-400">{tax.taxCode || "-"}</p>
                          </td>
                          <td className="px-3 py-2.5 text-right">{tax.taxRate ?? 0}%</td>
                          <td className="px-3 py-2.5 text-right">{money(tax.taxAmount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>

            <section>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                Amount summary
              </h3>
              <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/60 p-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-semibold">{money(invoice.subtotal)}</span>
                </div>
                {hasDiscounts && (
                  <>
                    <div className="flex justify-between text-slate-600">
                      <span>Order discount</span>
                      <span className="font-semibold text-[#00A86B]">
                        -{money(invoice.discountAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Coupon discount</span>
                      <span className="font-semibold text-[#00A86B]">
                        -{money(invoice.couponDiscountAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Scholarship</span>
                      <span className="font-semibold text-[#00A86B]">
                        -{money(invoice.scholarshipAmount)}
                      </span>
                    </div>
                  </>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Taxable amount</span>
                  <span className="font-semibold">{money(invoice.taxableAmount)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>CGST</span>
                  <span className="font-semibold">{money(invoice.cgstAmount)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>SGST</span>
                  <span className="font-semibold">{money(invoice.sgstAmount)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>IGST</span>
                  <span className="font-semibold">{money(invoice.igstAmount)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-[#0B2545]">
                  <span>Total amount</span>
                  <span className="text-[#00A86B]">{money(invoice.totalAmount)}</span>
                </div>
              </div>
            </section>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          {allowEmailOverride ? (
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:max-w-xs">
              <Mail className="h-4 w-4 flex-shrink-0 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={invoice.studentEmail || "Recipient email (optional)"}
                className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#00A86B] focus:outline-none"
              />
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Sent to {invoice.studentEmail || "the registered email"}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                runAction("view", () => openInvoicePdf(invoice.id))
              }
              disabled={Boolean(busyAction)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-600 transition hover:border-[#00A86B] hover:text-[#00A86B] disabled:opacity-60"
            >
              {busyAction === "view" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
              View PDF
            </button>
            <button
              type="button"
              onClick={() =>
                runAction("download", () => downloadInvoicePdf(invoice.id), "Invoice downloaded.")
              }
              disabled={Boolean(busyAction)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-600 transition hover:border-[#00A86B] hover:text-[#00A86B] disabled:opacity-60"
            >
              {busyAction === "download" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Download
            </button>
            <button
              type="button"
              onClick={handleResend}
              disabled={Boolean(busyAction)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#00A86B] px-3 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#008f5a] disabled:opacity-60"
            >
              {busyAction === "resend" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Resend email
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
