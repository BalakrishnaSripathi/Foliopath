import { useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  Loader2,
  Plus,
  ReceiptText,
  RefreshCw,
  Search,
  Send,
} from "lucide-react";
import {
  downloadInvoicePdf,
  getInvoices,
  openInvoicePdf,
  resendInvoiceEmail,
} from "../../api/invoiceService";
import { queryKeys } from "../../lib/queryClient";
import { formatDate, formatMoney, statusBadgeClass } from "../../lib/invoiceUtils";
import InvoiceDetailsModal from "../../components/invoices/InvoiceDetailsModal";
import OfflineInvoiceModal from "../../components/invoices/OfflineInvoiceModal";

const INITIAL_FILTERS = {
  invoiceNumber: "",
  studentName: "",
  studentId: "",
  email: "",
  courseId: "",
  paymentStatus: "",
  dateFrom: "",
  dateTo: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0B2545] focus:border-[#00A86B] focus:outline-none";
const labelClass =
  "mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400";

function Badge({ status }) {
  return (
    <span
      className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusBadgeClass(status)}`}
    >
      {status || "-"}
    </span>
  );
}

function IconButton({ icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#00A86B]/10 hover:text-[#00A86B]"
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

export default function AdminInvoicesPage() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(0);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [offlineOpen, setOfflineOpen] = useState(false);

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: [...queryKeys.invoices, filters, page],
    queryFn: async () => (await getInvoices({ ...filters, page, size: 20 })).data,
    placeholderData: keepPreviousData,
  });

  const invoices = data?.content || [];
  const totalPages = data?.totalPages || 0;
  const pageTotal = invoices.reduce(
    (sum, invoice) => sum + Number(invoice.totalAmount || 0),
    0
  );

  const handleFilterChange = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(0);
  };

  const refreshInvoices = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.invoices }),
      queryClient.invalidateQueries({ queryKey: queryKeys.myInvoices }),
      queryClient.invalidateQueries({ queryKey: queryKeys.invoice }),
    ]);
  };

  const handleUpdated = async (updated) => {
    if (updated) setSelectedInvoice(updated);
    await refreshInvoices();
  };

  const handleOfflineCreated = async (invoice) => {
    setOfflineOpen(false);
    await refreshInvoices();
    if (invoice) setSelectedInvoice(invoice);
  };

  const handleDownload = async (invoice) => {
    try {
      await downloadInvoicePdf(invoice.id);
      toast.success("Invoice downloaded.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not download the invoice.");
    }
  };

  const handleView = async (invoice) => {
    try {
      await openInvoicePdf(invoice.id);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not open the invoice PDF.");
    }
  };

  const handleResend = async (invoice) => {
    try {
      await resendInvoiceEmail(invoice.id);
      toast.success("Invoice email sent.");
      await refreshInvoices();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not resend the invoice email.");
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#0B2545]">
            <ReceiptText className="h-6 w-6 text-[#00A86B]" />
            Invoices
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Search invoices, manage email delivery and record offline payments.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-600 transition hover:border-[#00A86B] hover:text-[#00A86B] disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setOfflineOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#00A86B] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#008f5a]"
          >
            <Plus className="h-4 w-4" />
            Record offline payment
          </button>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[
          { label: "Total invoices", value: data?.totalElements ?? 0 },
          { label: "On this page", value: invoices.length },
          { label: "Page total", value: formatMoney(pageTotal) },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {card.label}
            </p>
            <p className="mt-1 text-xl font-extrabold text-[#0B2545]">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="mb-5 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={labelClass} htmlFor="admin-invoice-number">
              Invoice number
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="admin-invoice-number"
                value={filters.invoiceNumber}
                onChange={(event) =>
                  handleFilterChange("invoiceNumber", event.target.value)
                }
                placeholder="INV-2026-000001"
                className={`${inputClass} pl-9`}
              />
            </div>
          </div>
          <div>
            <label className={labelClass} htmlFor="admin-invoice-student">
              Student name
            </label>
            <input
              id="admin-invoice-student"
              value={filters.studentName}
              onChange={(event) =>
                handleFilterChange("studentName", event.target.value)
              }
              placeholder="Student name"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="admin-invoice-email">
              Email
            </label>
            <input
              id="admin-invoice-email"
              type="email"
              value={filters.email}
              onChange={(event) => handleFilterChange("email", event.target.value)}
              placeholder="student@example.com"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="admin-invoice-student-id">
              Student ID
            </label>
            <input
              id="admin-invoice-student-id"
              value={filters.studentId}
              onChange={(event) =>
                handleFilterChange("studentId", event.target.value)
              }
              placeholder="UUID"
              className={`${inputClass} font-mono`}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="admin-invoice-course-id">
              Course ID
            </label>
            <input
              id="admin-invoice-course-id"
              value={filters.courseId}
              onChange={(event) =>
                handleFilterChange("courseId", event.target.value)
              }
              placeholder="UUID"
              className={`${inputClass} font-mono`}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="admin-invoice-status">
              Payment status
            </label>
            <select
              id="admin-invoice-status"
              value={filters.paymentStatus}
              onChange={(event) =>
                handleFilterChange("paymentStatus", event.target.value)
              }
              className={inputClass}
            >
              <option value="">All statuses</option>
              {["SUCCESS", "PENDING", "FAILED", "CREATED", "REFUNDED"].map(
                (status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                )
              )}
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="admin-invoice-from">
              From date
            </label>
            <input
              id="admin-invoice-from"
              type="date"
              value={filters.dateFrom}
              onChange={(event) => handleFilterChange("dateFrom", event.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="admin-invoice-to">
              To date
            </label>
            <input
              id="admin-invoice-to"
              type="date"
              value={filters.dateTo}
              onChange={(event) => handleFilterChange("dateTo", event.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm">
        <table className="w-full min-w-[1000px] text-left text-sm">
          <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-4 py-3 font-semibold">Invoice</th>
              <th className="px-4 py-3 font-semibold">Student</th>
              <th className="px-4 py-3 font-semibold">Course</th>
              <th className="px-4 py-3 font-semibold">Order</th>
              <th className="px-4 py-3 text-right font-semibold">Amount</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={8} className="px-4 py-16 text-center">
                  <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#00A86B]" />
                </td>
              </tr>
            ) : invoices.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-16 text-center">
                  <FileText className="mx-auto mb-3 h-10 w-10 text-slate-300" />
                  <p className="font-semibold text-slate-500">No invoices found</p>
                </td>
              </tr>
            ) : (
              invoices.map((invoice) => (
                <tr key={invoice.id} className="transition hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setSelectedInvoice(invoice)}
                      className="font-mono font-bold text-[#0B2545] hover:text-[#00A86B]"
                    >
                      {invoice.invoiceNumber}
                    </button>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {formatDate(invoice.invoiceDate, true)}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#0B2545]">
                      {invoice.studentName || "-"}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {invoice.studentEmail || "-"}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {invoice.courseName || "-"}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-mono text-[11px] text-slate-600">
                      {invoice.orderNumber || "-"}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {invoice.paymentMethod || "-"}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-[#00A86B]">
                    {formatMoney(invoice.totalAmount, invoice.currency)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge status={invoice.paymentStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <Badge status={invoice.emailStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-0.5">
                      <IconButton
                        icon={Eye}
                        label="View details"
                        onClick={() => setSelectedInvoice(invoice)}
                      />
                      <IconButton
                        icon={FileText}
                        label="View PDF"
                        onClick={() => handleView(invoice)}
                      />
                      <IconButton
                        icon={Download}
                        label="Download PDF"
                        onClick={() => handleDownload(invoice)}
                      />
                      <IconButton
                        icon={Send}
                        label="Resend email"
                        onClick={() => handleResend(invoice)}
                      />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-5 flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-sm">
          <p className="text-xs text-slate-500">
            Page {(data?.number ?? 0) + 1} of {totalPages} ·{" "}
            {data?.totalElements ?? 0} invoices
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(0, current - 1))}
              disabled={page === 0}
              className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-[#00A86B] hover:text-[#00A86B] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPage((current) => Math.min(totalPages - 1, current + 1))}
              disabled={page >= totalPages - 1}
              className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-[#00A86B] hover:text-[#00A86B] disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <InvoiceDetailsModal
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
        onUpdated={handleUpdated}
        allowEmailOverride
      />
      <OfflineInvoiceModal
        open={offlineOpen}
        onClose={() => setOfflineOpen(false)}
        onCreated={handleOfflineCreated}
      />
    </div>
  );
}
