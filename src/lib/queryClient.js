import { QueryClient } from "@tanstack/react-query";

export const queryKeys = {
  cart: ["cart"],
  orders: ["orders"],
  enrollments: ["enrollments"],
  course: (courseId) => ["course", courseId],
  paymentStatus: (orderId) => ["payment-status", orderId],
  invoices: ["invoices"],
  myInvoices: ["my-invoices"],
  invoice: (invoiceId) => ["invoice", invoiceId],
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: true,
      staleTime: 15_000,
    },
    mutations: {
      retry: 0,
    },
  },
});

export const notifyCartChanged = () => {
  window.dispatchEvent(new Event("cart:updated"));
};

export const notifyEnrollmentChanged = () => {
  window.dispatchEvent(new Event("enrollment:updated"));
};
