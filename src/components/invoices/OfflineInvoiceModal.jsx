import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { Loader2, ReceiptText, X } from "lucide-react";
import { createOfflineInvoice } from "../../api/invoiceService";

const EMPTY_FORM = {
  orderId: "",
  paymentMethod: "CASH",
  paymentReference: "",
  paidAt: "",
  amount: "",
  couponDiscount: "",
  scholarshipAmount: "",
  billingAddress: "",
  gstin: "",
};

const PAYMENT_METHODS = [
  "CASH",
  "UPI",
  "BANK_TRANSFER",
  "CHEQUE",
  "DD",
  "OTHER",
];

const fieldClass =
  "w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0B2545] focus:border-[#00A86B] focus:outline-none";
const labelClass =
  "mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400";

export default function OfflineInvoiceModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (open) setForm(EMPTY_FORM);
  }, [open]);

  const mutation = useMutation({
    mutationFn: createOfflineInvoice,
    onSuccess: async (response) => {
      toast.success("Offline payment recorded and invoice generated.");
      await onCreated?.(response.data);
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Could not record the offline payment."
      );
    },
  });

  if (!open) return null;

  const setField = (key) => (event) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.orderId.trim()) {
      toast.error("Order ID is required.");
      return;
    }
    if (!form.paymentMethod.trim()) {
      toast.error("Payment method is required.");
      return;
    }

    const payload = {
      orderId: form.orderId.trim(),
      paymentMethod: form.paymentMethod.trim(),
      paymentReference: form.paymentReference.trim() || undefined,
      paidAt: form.paidAt || undefined,
      billingAddress: form.billingAddress.trim() || undefined,
      gstin: form.gstin.trim() || undefined,
    };
    if (form.amount !== "") payload.amount = Number(form.amount);
    if (form.couponDiscount !== "")
      payload.couponDiscount = Number(form.couponDiscount);
    if (form.scholarshipAmount !== "")
      payload.scholarshipAmount = Number(form.scholarshipAmount);

    mutation.mutate(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-3 py-6">
      <form
        onSubmit={handleSubmit}
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <ReceiptText className="h-5 w-5 text-[#00A86B]" />
            <div>
              <h2 className="text-lg font-extrabold text-[#0B2545]">
                Record offline payment
              </h2>
              <p className="text-xs text-slate-500">
                Marks the order paid, enrolls the student and generates an invoice.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close offline payment form"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-4 px-5 py-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="offline-order-id">
              Order ID *
            </label>
            <input
              id="offline-order-id"
              value={form.orderId}
              onChange={setField("orderId")}
              placeholder="3fa85f64-5717-4562-b3fc-2c963f66afa6"
              className={`${fieldClass} font-mono`}
              required
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="offline-method">
              Payment method *
            </label>
            <select
              id="offline-method"
              value={form.paymentMethod}
              onChange={setField("paymentMethod")}
              className={fieldClass}
              required
            >
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass} htmlFor="offline-reference">
              Payment reference
            </label>
            <input
              id="offline-reference"
              value={form.paymentReference}
              onChange={setField("paymentReference")}
              placeholder="Receipt / UPI / cheque number"
              className={fieldClass}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="offline-paid-at">
              Paid at
            </label>
            <input
              id="offline-paid-at"
              type="datetime-local"
              value={form.paidAt}
              onChange={setField("paidAt")}
              className={fieldClass}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="offline-amount">
              Amount
            </label>
            <input
              id="offline-amount"
              type="number"
              min="0"
              step="0.01"
              value={form.amount}
              onChange={setField("amount")}
              placeholder="Leave blank to use order total"
              className={fieldClass}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="offline-coupon">
              Coupon discount
            </label>
            <input
              id="offline-coupon"
              type="number"
              min="0"
              step="0.01"
              value={form.couponDiscount}
              onChange={setField("couponDiscount")}
              placeholder="0.00"
              className={fieldClass}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="offline-scholarship">
              Scholarship amount
            </label>
            <input
              id="offline-scholarship"
              type="number"
              min="0"
              step="0.01"
              value={form.scholarshipAmount}
              onChange={setField("scholarshipAmount")}
              placeholder="0.00"
              className={fieldClass}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="offline-gstin">
              GSTIN
            </label>
            <input
              id="offline-gstin"
              value={form.gstin}
              onChange={setField("gstin")}
              placeholder="Optional"
              className={fieldClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="offline-address">
              Billing address
            </label>
            <textarea
              id="offline-address"
              rows={3}
              value={form.billingAddress}
              onChange={setField("billingAddress")}
              placeholder="Optional — defaults to the student profile address"
              className={fieldClass}
            />
          </div>

          <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800 sm:col-span-2">
            If you enter an amount, it must match the order total after coupon and
            scholarship adjustments.
          </p>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-[#00A86B] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#008f5a] disabled:opacity-60"
          >
            {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {mutation.isPending ? "Recording..." : "Record payment"}
          </button>
        </div>
      </form>
    </div>
  );
}
