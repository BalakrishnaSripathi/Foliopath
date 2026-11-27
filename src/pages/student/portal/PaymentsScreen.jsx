import { useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import {
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  Eye,
  FileText,
  Receipt,
  Search,
  Send,
  Wallet,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import {
  downloadInvoicePdf,
  openInvoicePdf,
  resendInvoiceEmail,
} from "../../../api/invoiceService";
import { usePortalInvoices } from "./portalApi";
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  PortalPage,
  SearchField,
  SectionHeading,
  StatCard,
} from "./PortalUI";

const parseMoney = (value) => Number(String(value || "").replace(/[^\d.]/g, "")) || 0;

export default function PaymentsScreen() {
  const { user } = useAuth();
  const { invoices, purchases, isLoading, refetch } = usePortalInvoices();
  const [tab, setTab] = useState("Purchase History");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState(null);
  const source = tab === "GST Invoices" ? invoices : purchases;
  const visible = source.filter((invoice) =>
    `${invoice.title} ${invoice.number}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  const totals = useMemo(() => {
    const amount = purchases.reduce((sum, item) => sum + (item.amountValue || parseMoney(item.amount)), 0);
    const gst = invoices.reduce((sum, item) => sum + (item.gstValue || parseMoney(item.gst)), 0);
    const paid = invoices.filter((item) => String(item.status).toLowerCase().includes("paid")).length;
    return { amount, gst, paid };
  }, [purchases, invoices]);

  const formatRupees = (value) => `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

  const runInvoiceAction = async (invoice, action) => {
    if (!String(invoice.id).match(/^\d+$/)) {
      toast("This demo record has no live invoice in the backend.");
      return;
    }
    setBusyId(`${invoice.id}-${action}`);
    try {
      if (action === "download") await downloadInvoicePdf(invoice.id);
      if (action === "open") await openInvoicePdf(invoice.id);
      if (action === "email") {
        await resendInvoiceEmail(invoice.id, user?.email);
        toast.success("Invoice emailed successfully.");
      }
      if (action === "refetch") await refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "The invoice action could not be completed.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <PortalPage className="px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-5">
        <PageHeader
          eyebrow="Billing"
          title="Payments"
          description="Review purchases, download GST invoices, and keep your records organized."
          actions={<button type="button" onClick={refetch} className="fp-secondary-btn px-4 py-2.5 text-xs">Refresh records</button>}
        />

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Total invested" value={formatRupees(totals.amount)} icon={Wallet} note="Lifetime" tone="emerald" />
          <StatCard label="GST invoices" value={invoices.length} icon={CreditCard} note="Available" tone="navy" />
          <StatCard label="GST claimed" value={formatRupees(totals.gst)} icon={Receipt} note="Eligible" tone="amber" />
          <StatCard label="Paid invoices" value={totals.paid} icon={CheckCircle2} note="All clear" tone="violet" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {["Purchase History", "GST Invoices"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                className={`fp-chip px-4 py-2 text-xs ${tab === item ? "fp-chip-active" : ""}`}
              >
                {item}
              </button>
            ))}
          </div>
          <SearchField value={search} onChange={setSearch} placeholder="Search invoice or course" className="w-full sm:w-72" />
        </div>

        {visible.length === 0 ? (
          <EmptyState icon={Search} title="No records found" description={isLoading ? "Loading your latest payment records." : "Try a different search term."} />
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {visible.map((invoice) => (
              <Card key={`${tab}-${invoice.id}`} className="p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#6D28D9]">
                      <FileText size={19} />
                    </div>
                    <div>
                      <p className="font-mono text-[11px] fp-muted">{invoice.number}</p>
                      <h3 className="font-display mt-0.5 text-sm font-bold fp-text">{invoice.title}</h3>
                    </div>
                  </div>
                  <Badge tone="emerald">{invoice.status}</Badge>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl fp-soft-card p-3"><p className="flex items-center gap-1 text-[10px] fp-muted"><Calendar size={11} /> Date</p><p className="mt-1 text-xs font-bold fp-text">{invoice.date}</p></div>
                  <div className="rounded-xl fp-soft-card p-3"><p className="text-[10px] fp-muted">Amount</p><p className="mt-1 text-xs font-bold fp-text">{invoice.amount}</p></div>
                  <div className="rounded-xl fp-soft-card p-3"><p className="text-[10px] fp-muted">GST</p><p className="mt-1 text-xs font-bold fp-text">{invoice.gst}</p></div>
                  <div className="rounded-xl fp-soft-card p-3"><p className="text-[10px] fp-muted">Method</p><p className="mt-1 text-xs font-bold fp-text">{invoice.method}</p></div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t fp-divider pt-4">
                  {tab === "GST Invoices" ? (
                    <>
                      <button type="button" disabled={Boolean(busyId)} onClick={() => runInvoiceAction(invoice, "download")} className="fp-primary-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs">
                        <Download size={14} /> Download GST invoice
                      </button>
                      <button type="button" disabled={Boolean(busyId)} onClick={() => runInvoiceAction(invoice, "open")} className="fp-secondary-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs">
                        <Eye size={14} /> View PDF
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => setTab("GST Invoices")} className="fp-primary-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs">
                      <Eye size={14} /> View invoice
                    </button>
                  )}
                  <button type="button" disabled={Boolean(busyId)} onClick={() => runInvoiceAction(invoice, "email")} className="fp-secondary-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs">
                    <Send size={14} /> Email invoice
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}

        <Card className="p-5 sm:p-6">
          <SectionHeading title="Need help with a payment?" description="Our billing support team can help with invoices and GST details." />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="fp-secondary-btn px-4 py-2 text-xs">Contact billing support</button>
            <button type="button" className="fp-secondary-btn px-4 py-2 text-xs">View refund policy</button>
          </div>
        </Card>
      </div>
    </PortalPage>
  );
}
