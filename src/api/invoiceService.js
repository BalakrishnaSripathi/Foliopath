import api from "./axios";

const DEFAULT_SORT = ["invoiceDate,DESC"];

const serializeParams = (params) => {
  const searchParams = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    if (Array.isArray(value)) {
      value.forEach((item) => searchParams.append(key, item));
    } else {
      searchParams.append(key, value);
    }
  });
  return searchParams.toString();
};

const listRequest = (url, { page = 0, size = 20, sort = DEFAULT_SORT, ...filters } = {}) =>
  api.get(url, {
    params: { ...filters, page, size, sort },
    paramsSerializer: serializeParams,
  });

export const getInvoices = (options) => listRequest("/api/invoices", options);

export const getMyInvoices = (options) =>
  listRequest("/api/invoices/my-invoices", options);

export const getInvoice = (invoiceId) =>
  api.get(`/api/invoices/${invoiceId}`);

export const createOfflineInvoice = (payload) =>
  api.post("/api/invoices/offline", payload);

export const resendInvoiceEmail = (invoiceId, email) =>
  api.post(`/api/invoices/${invoiceId}/resend-email`, email ? { email } : {});

const fetchInvoicePdf = (invoiceId, disposition) =>
  api.get(`/api/invoices/${invoiceId}/${disposition}`, { responseType: "blob" });

const getFilename = (response, invoiceId) => {
  const header = response.headers?.["content-disposition"];
  const match = header?.match(/filename="?([^";]+)"?/i);
  if (!match) return `${invoiceId}.pdf`;
  try {
    return decodeURIComponent(match[1].replace(/\+/g, " "));
  } catch {
    return match[1];
  }
};

export const openInvoicePdf = async (invoiceId) => {
  const popup = window.open("", "_blank");
  try {
    const response = await fetchInvoicePdf(invoiceId, "pdf");
    const url = URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
    if (popup) {
      popup.location.href = url;
    } else {
      window.open(url, "_blank");
    }
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (error) {
    popup?.close();
    throw error;
  }
};

export const downloadInvoicePdf = async (invoiceId) => {
  const response = await fetchInvoicePdf(invoiceId, "download");
  const url = URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = getFilename(response, invoiceId);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
};
