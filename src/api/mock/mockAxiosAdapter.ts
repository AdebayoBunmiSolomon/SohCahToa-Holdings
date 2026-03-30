import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import axios from "axios";
import {
  mockGetTransaction,
  mockListTransactions,
  mockLogin,
  mockPatchTransaction,
  mockRefresh,
} from "@src/api/mock/mockServer";

function parseJson(config: InternalAxiosRequestConfig): Record<string, unknown> {
  const d = config.data;
  if (d == null) return {};
  if (typeof d === "string") {
    try {
      return JSON.parse(d) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  if (typeof d === "object") return d as Record<string, unknown>;
  return {};
}

function bearer(config: InternalAxiosRequestConfig): string | null {
  const h =
    config.headers?.Authorization ??
    (config.headers as Record<string, unknown>)?.authorization;
  if (typeof h !== "string") return null;
  const m = h.match(/^Bearer\s+(.+)$/i);
  return m ? m[1] : null;
}

function pathKey(config: InternalAxiosRequestConfig): string {
  const u = config.url ?? "";
  const b = (config.baseURL ?? "").replace(/\/$/, "");
  const full = u.startsWith("http") ? u : `${b}/${u}`.replace(/([^:]\/)\/+/g, "$1");
  try {
    const p = new URL(full).pathname.replace(/^\//, "");
    return p;
  } catch {
    return u.replace(/^\//, "");
  }
}

function reject401(config: InternalAxiosRequestConfig) {
  return Promise.reject(
    axios.AxiosError.from(
      new Error("Unauthorized"),
      axios.AxiosError.ERR_BAD_REQUEST,
      config,
      undefined,
      { status: 401, statusText: "Unauthorized", data: {}, headers: {}, config },
    ),
  );
}

function ok<T>(config: InternalAxiosRequestConfig, data: T, status = 200): AxiosResponse<T> {
  return {
    data,
    status,
    statusText: "OK",
    headers: {},
    config,
  };
}

export const mockAxiosAdapter: AxiosAdapter = async (config) => {
  const method = (config.method ?? "get").toLowerCase();
  const path = pathKey(config);

  if (method === "post" && path === "login") {
    const body = parseJson(config);
    const data = mockLogin({
      email: body.email as string | undefined,
      password: body.password as string | undefined,
    });
    return ok(config, data);
  }

  if (method === "post" && path === "refresh") {
    const body = parseJson(config);
    try {
      const data = mockRefresh({
        refreshToken: body.refreshToken as string | undefined,
      });
      return ok(config, data);
    } catch {
      return reject401(config);
    }
  }

  const token = bearer(config);

  if (method === "get" && path === "transactions") {
    try {
      const p = (config.params ?? {}) as Record<string, unknown>;
      const data = mockListTransactions(token, {
        page: Number(p.page) || 1,
        search: p.search as string | undefined,
        status: p.status as string | undefined,
      });
      return ok(config, data);
    } catch {
      return reject401(config);
    }
  }

  const detailMatch = path.match(/^transactions\/([^/]+)$/);
  if (method === "get" && detailMatch) {
    try {
      const data = mockGetTransaction(token, detailMatch[1]);
      return ok(config, data);
    } catch (e) {
      const err = e as { response?: { status: number } };
      if (err.response?.status === 404) {
        return Promise.reject(
          axios.AxiosError.from(
            new Error("Not found"),
            axios.AxiosError.ERR_BAD_REQUEST,
            config,
            undefined,
            {
              status: 404,
              statusText: "Not Found",
              data: {},
              headers: {},
              config,
            },
          ),
        );
      }
      return reject401(config);
    }
  }

  if (method === "patch" && detailMatch) {
    try {
      const data = mockPatchTransaction(token, detailMatch[1], parseJson(config) as {
        status?: import("@src/api/types/transactions.types").TransactionStatus;
        flagged?: boolean;
        internalNote?: string;
      });
      return ok(config, data);
    } catch (e) {
      const err = e as { response?: { status: number } };
      if (err.response?.status === 404) {
        return Promise.reject(
          axios.AxiosError.from(
            new Error("Not found"),
            axios.AxiosError.ERR_BAD_REQUEST,
            config,
            undefined,
            {
              status: 404,
              statusText: "Not Found",
              data: {},
              headers: {},
              config,
            },
          ),
        );
      }
      return reject401(config);
    }
  }

  return Promise.reject(
    axios.AxiosError.from(
      new Error(`No mock for ${method} ${path}`),
      axios.AxiosError.ERR_BAD_REQUEST,
      config,
    ),
  );
};
