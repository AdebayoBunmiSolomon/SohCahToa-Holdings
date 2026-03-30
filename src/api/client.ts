import axios from "axios";
import { emitSessionExpired } from "@src/api/authEvents";
import { mockAxiosAdapter } from "@src/api/mock/mockAxiosAdapter";
import { SecureStorage } from "@src/storage/secureStorage";

const api = axios.create({
  baseURL: "https://api.local",
  adapter: mockAxiosAdapter,
});

let isRefreshing = false;
const subscribers: ((token: string) => void)[] = [];

function subscribeTokenRefresh(cb: (token: string) => void) {
  subscribers.push(cb);
}

function onRefreshed(token: string) {
  subscribers.forEach((cb) => cb(token));
  subscribers.length = 0;
}

async function refreshAccessToken() {
  const refreshToken = await SecureStorage.getRefreshToken();
  const res = await api.post<{
    accessToken: string;
    refreshToken: string;
  }>(
    "/refresh",
    { refreshToken },
    { skipAuth: true, skipRefresh: true },
  );
  await SecureStorage.setTokens(res.data.accessToken, res.data.refreshToken);
  return res.data.accessToken;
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
    const originalRequest = error.config as typeof error.config & {
      skipAuth?: boolean;
      skipRefresh?: boolean;
      _retry?: boolean;
    };

    if (!error.response) {
      return Promise.reject(error);
    }

    if (originalRequest?.skipRefresh && error.response.status === 401) {
      subscribers.length = 0;
      await SecureStorage.clear();
      emitSessionExpired();
      return Promise.reject(error);
    }

    if (originalRequest?.skipAuth) {
      return Promise.reject(error);
    }

    if (error.response.status !== 401 || !originalRequest) {
      return Promise.reject(error);
    }

    if (originalRequest._retry) {
      subscribers.length = 0;
      await SecureStorage.clear();
      emitSessionExpired();
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        subscribeTokenRefresh((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          resolve(api(originalRequest));
        });
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const newToken = await refreshAccessToken();
      isRefreshing = false;
      onRefreshed(newToken);
      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return api(originalRequest);
    } catch (err) {
      isRefreshing = false;
      subscribers.length = 0;
      await SecureStorage.clear();
      emitSessionExpired();
      return Promise.reject(err);
    }
  },
);

export default api;
