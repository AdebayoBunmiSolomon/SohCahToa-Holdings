import axios from "axios";
import { SecureStorage } from "@src/storage/secureStorage";

const api = axios.create({
  baseURL: "https://mock-api.com",
});

let isRefreshing = false;
let subscribers: ((token: string) => void)[] = [];

function subscribeTokenRefresh(cb: (token: string) => void) {
  subscribers.push(cb);
}

function onRefreshed(token: string) {
  subscribers.forEach((cb) => cb(token));
  subscribers = [];
}

async function refreshToken() {
  const refreshToken = await SecureStorage.getRefreshToken();

  const res = await axios.post("/refresh", { refreshToken });

  const newAccess = res.data.accessToken;
  const newRefresh = res.data.refreshToken;

  await SecureStorage.setTokens(newAccess, newRefresh);

  return newAccess;
}

api.interceptors.request.use(async (config) => {
  if (config.skipAuth) return config;

  const token = await SecureStorage.getAccessToken();

  if (token) {
    config.headers?.set("Authorization", `Bearer ${token}`);
  }

  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;

    // 👇 If this request skips auth, don't try refresh
    if (originalRequest?.skipAuth) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve) => {
          subscribeTokenRefresh((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const newToken = await refreshToken();

        isRefreshing = false;
        onRefreshed(newToken);

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (err) {
        isRefreshing = false;
        await SecureStorage.clear();
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
