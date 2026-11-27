import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve();
  });
  failedQueue = [];
};

export const clearAuthAndRedirect = () => {
  // Flag for the Login page so it can tell the user why they were logged out
  try {
    sessionStorage.setItem("auth.sessionExpired", "true");
  } catch {
    /* storage unavailable */
  }
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("role");
  localStorage.removeItem("user");
  window.dispatchEvent(new Event("auth:cleared"));
  window.location.replace("/login");
};

export const refreshAccessToken = async () => {
  const refreshTokenValue = localStorage.getItem("refreshToken");
  if (!refreshTokenValue) {
    const error = new Error("No refresh token available");
    error.response = { status: 401 };
    throw error;
  }
  const { data } = await axios.post(
    `${import.meta.env.VITE_API_BASE_URL}/api/auth/refresh-token`,
    { refreshToken: refreshTokenValue }
  );
  localStorage.setItem("accessToken", data.accessToken);
  if (data.refreshToken) {
    localStorage.setItem("refreshToken", data.refreshToken);
  }
  api.defaults.headers.common.Authorization = `Bearer ${data.accessToken}`;
  return data;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/api/auth/login") &&
      !originalRequest.url?.includes("/api/auth/refresh-token")
    ) {
      const refreshTokenValue = localStorage.getItem("refreshToken");

      if (!refreshTokenValue) {
        clearAuthAndRedirect();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => api(originalRequest))
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await refreshAccessToken();
        processQueue(null);
        return api(originalRequest).catch((retryError) => {
          // Even the refreshed token was rejected -> force re-login
          if (retryError.response?.status === 401) {
            clearAuthAndRedirect();
          }
          throw retryError;
        });
      } catch (refreshError) {
        processQueue(refreshError);
        if ([400, 401, 403].includes(refreshError.response?.status)) {
          clearAuthAndRedirect();
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
