export const formatMoney = (value, currency = "INR") => {
  const amount = Number(value || 0);
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `₹${amount.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
};

export const formatDate = (value, includeTime = false) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(includeTime
      ? { hour: "2-digit", minute: "2-digit", hour12: true }
      : {}),
  });
};

const badgeStyles = {
  SUCCESS: "bg-emerald-50 text-emerald-700 border-emerald-100",
  SENT: "bg-emerald-50 text-emerald-700 border-emerald-100",
  PAID: "bg-emerald-50 text-emerald-700 border-emerald-100",
  PENDING: "bg-amber-50 text-amber-700 border-amber-100",
  CREATED: "bg-slate-100 text-slate-600 border-slate-200",
  FAILED: "bg-rose-50 text-rose-700 border-rose-100",
  REFUNDED: "bg-rose-50 text-rose-700 border-rose-100",
};

export const statusBadgeClass = (status) =>
  badgeStyles[String(status || "").toUpperCase()] ||
  "bg-slate-100 text-slate-600 border-slate-200";
