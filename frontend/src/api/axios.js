import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing = null;

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    const isAuthCall = original?.url?.includes("/login/") || original?.url?.includes("/token/refresh/");
    if (err.response?.status === 401 && !original._retry && !isAuthCall) {
      const refresh = localStorage.getItem("refresh");
      if (refresh) {
        original._retry = true;
        try {
          refreshing = refreshing || axios.post(`${API_URL}/token/refresh/`, { refresh });
          const { data } = await refreshing;
          refreshing = null;
          localStorage.setItem("access", data.access);
          original.headers.Authorization = `Bearer ${data.access}`;
          return api(original);
        } catch {
          refreshing = null;
        }
      }
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

/** Turns any DRF error response into one readable message. */
export const getErrorMessage = (err) => {
  const data = err?.response?.data;
  if (!err?.response) return "Network error. Is the backend server running?";
  if (!data) return `Request failed (${err.response.status}).`;
  if (typeof data === "string") return `Request failed (${err.response.status}).`;
  if (data.detail) return data.detail;
  return Object.entries(data)
    .map(([k, v]) => `${k === "non_field_errors" ? "" : k + ": "}${[].concat(v).join(" ")}`)
    .join(" | ");
};

/** Image URLs from Django are absolute already; keep relative ones working too. */
export const imageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  return API_URL.replace(/\/api\/?$/, "") + path;
};

export const money = (v) => `৳${Number(v || 0).toFixed(2)}`;

export default api;
