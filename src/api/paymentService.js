import api from "./axios";

// ==================== PAYMENTS (PaymentController) ====================

// POST /api/payments/create-order  { orderId? }
// Creates (or reuses) the Razorpay order. If orderId is omitted the
// backend picks the student's most recent pending order.
export const createRazorpayOrder = (orderId = null, forceNew = true) => {
  return api.post("/api/payments/create-order", {
    ...(orderId ? { orderId } : {}),
    forceNew,
  });
};

// POST /api/payments/verify
// GET /api/payments/status/{orderId} - re-check authoritative payment state
export const getPaymentStatus = (orderId) => {
  return api.get(`/api/payments/status/${orderId}`);
};

export const verifyPayment = ({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  return api.post("/api/payments/verify", {
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  });
};

// ==================== RAZORPAY CHECKOUT ====================

const RAZORPAY_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

let razorpayScriptPromise = null;

export const loadRazorpayScript = () => {
  if (window.Razorpay) return Promise.resolve(true);
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT_SRC;
    script.onload = () => resolve(true);
    script.onerror = () => {
      razorpayScriptPromise = null;
      reject(new Error("Failed to load Razorpay Checkout"));
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
};

/**
 * Full payment flow: create Razorpay order -> open Checkout -> verify.
 *
 * Resolves with PaymentResultResponse (including a PENDING status that must
 * be re-checked); rejects if checkout is dismissed or verification fails.
 */
export const payOrder = ({
  orderId = null,
  prefill = {},
  forceNew = true,
} = {}) => {
  return loadRazorpayScript().then(() =>
    createRazorpayOrder(orderId, forceNew).then(({ data: rzp }) => {
      const key = String(rzp?.razorpayKeyId || "").trim();
      const razorpayOrderId = String(rzp?.razorpayOrderId || "").trim();
      const amount = Number(rzp?.amountInPaise);

      if (!/^rzp_(test|live)_/.test(key)) {
        throw new Error(
          "Razorpay key is not configured correctly. Please check RAZORPAY_KEY_ID on the server."
        );
      }
      if (!razorpayOrderId.startsWith("order_")) {
        throw new Error(
          "Razorpay could not create a payment order. Please try again."
        );
      }
      if (!Number.isInteger(amount) || amount <= 0) {
        throw new Error("The payable amount is invalid. Please try again.");
      }

      const safePrefill = {
        ...(prefill.name ? { name: String(prefill.name).trim() } : {}),
        ...(prefill.email ? { email: String(prefill.email).trim() } : {}),
      };

      return new Promise((resolve, reject) => {
        const checkout = new window.Razorpay({
          key,
          amount,
          currency: String(rzp.currency || "INR").toUpperCase(),
          name: "Foliopath360",
          description: `Order ${rzp.orderNumber}`,
          order_id: razorpayOrderId,
          prefill: safePrefill,
          theme: { color: "#00A86B" },
          modal: {
            ondismiss: () =>
              reject(
                new Error(
                  "Payment was cancelled before completion. Return to checkout to retry."
                )
              ),
          },
          handler: async (response) => {
            try {
              const { data } = await verifyPayment({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              resolve(data);
            } catch (err) {
              reject(err);
            }
          },
        });
        checkout.on("payment.failed", (response) =>
          reject(
            new Error(
              response.error?.description ||
                "Payment failed. Please try again."
            )
          )
        );
        checkout.open();
      });
    })
  );
};
