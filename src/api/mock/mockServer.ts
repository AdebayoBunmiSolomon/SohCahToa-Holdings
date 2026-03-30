import type { AuthResponse, User, UserRole } from "@src/api/types/auth.types";
import type {
  PaginatedTransactions,
  TransactionDetail,
  TransactionStatus,
} from "@src/api/types/transactions.types";
import { toTransaction } from "@src/api/types/transactions.types";

const PAGE_SIZE = 12;

let rows: TransactionDetail[] = [];
const accessTokens = new Set<string>();
const revokedAccess = new Set<string>();
const refreshToUser = new Map<string, User>();
const accessToRefresh = new Map<string, string>();

function randomToken() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 18)}`;
}

function seed() {
  if (rows.length) return;
  const statuses: TransactionStatus[] = [
    "pending",
    "processing",
    "success",
    "failed",
  ];
  for (let i = 0; i < 42; i++) {
    rows.push({
      id: `tx-${i + 1}`,
      reference: `REF-${10000 + i}`,
      amount: Math.round((Math.random() * 9999 + 5) * 100) / 100,
      currency: i % 3 === 0 ? "USD" : "NGN",
      status: statuses[i % statuses.length],
      createdAt: new Date(Date.now() - i * 86400000).toISOString(),
      deviceModel: i % 2 === 0 ? "iPhone 15" : "Pixel 8",
      osVersion: i % 2 === 0 ? "iOS 18" : "Android 15",
      ipAddress: `192.168.${i % 200}.${(i * 7) % 200}`,
      internalNotes: i % 4 === 0 ? "Routine review" : "",
      flagged: false,
    });
  }
}

export function initMockDb() {
  seed();
}

function roleFromEmail(email: string): UserRole {
  return email.toLowerCase().includes("admin") ? "admin" : "analyst";
}

export function mockLogin(body: {
  email?: string;
  password?: string;
}): AuthResponse {
  initMockDb();
  const email = body.email ?? "user@test.com";
  const user: User = {
    id: email.includes("admin") ? "u-admin" : "u-analyst",
    role: roleFromEmail(email),
  };
  const accessToken = randomToken();
  const refreshToken = randomToken();
  accessTokens.add(accessToken);
  refreshToUser.set(refreshToken, user);
  accessToRefresh.set(accessToken, refreshToken);
  return {
    accessToken,
    refreshToken,
    expiresIn: 3600,
    user,
  };
}

export function mockRefresh(body: { refreshToken?: string }): AuthResponse {
  const rt = body.refreshToken;
  if (!rt || !refreshToUser.has(rt)) {
    const err = new Error("Refresh invalid") as Error & { response?: { status: number } };
    err.response = { status: 401 };
    throw err;
  }
  const user = refreshToUser.get(rt)!;
  const newAccess = randomToken();
  const newRefresh = randomToken();
  refreshToUser.delete(rt);
  refreshToUser.set(newRefresh, user);
  accessTokens.add(newAccess);
  accessToRefresh.set(newAccess, newRefresh);
  return {
    accessToken: newAccess,
    refreshToken: newRefresh,
    expiresIn: 3600,
    user,
  };
}

export function revokeAccessToken(accessToken: string) {
  revokedAccess.add(accessToken);
}

export function revokeRefreshToken(refreshToken: string) {
  refreshToUser.delete(refreshToken);
}

export function assertValidAccess(accessToken: string | null) {
  if (!accessToken) {
    const err = new Error("Unauthorized") as Error & { response?: { status: number } };
    err.response = { status: 401 };
    throw err;
  }
  if (revokedAccess.has(accessToken) || !accessTokens.has(accessToken)) {
    const err = new Error("Unauthorized") as Error & {
      response?: { status: number };
    };
    err.response = { status: 401 };
    throw err;
  }
}

export function mockListTransactions(
  accessToken: string | null,
  params: {
    page?: number;
    search?: string;
    status?: string;
  },
): PaginatedTransactions {
  assertValidAccess(accessToken);
  initMockDb();
  const page = Math.max(1, Number(params.page) || 1);
  let list = [...rows];
  const q = (params.search ?? "").trim().toLowerCase();
  if (q) {
    list = list.filter(
      (r) =>
        r.reference.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q),
    );
  }
  const st = params.status;
  if (st && st !== "all") {
    list = list.filter((r) => r.status === st);
  }
  const start = (page - 1) * PAGE_SIZE;
  const slice = list.slice(start, start + PAGE_SIZE);
  const hasMore = start + slice.length < list.length;
  return {
    items: slice.map((r) => toTransaction(r)),
    hasMore,
    page,
  };
}

export function mockGetTransaction(
  accessToken: string | null,
  id: string,
): TransactionDetail {
  assertValidAccess(accessToken);
  initMockDb();
  const row = rows.find((r) => r.id === id);
  if (!row) {
    const err = new Error("Not found") as Error & { response?: { status: number } };
    err.response = { status: 404 };
    throw err;
  }
  return { ...row };
}

export function mockPatchTransaction(
  accessToken: string | null,
  id: string,
  body: {
    status?: TransactionStatus;
    flagged?: boolean;
    internalNote?: string;
  },
): TransactionDetail {
  assertValidAccess(accessToken);
  initMockDb();
  const idx = rows.findIndex((r) => r.id === id);
  if (idx < 0) {
    const err = new Error("Not found") as Error & { response?: { status: number } };
    err.response = { status: 404 };
    throw err;
  }
  const row = rows[idx];
  if (body.status !== undefined) row.status = body.status;
  if (body.flagged !== undefined) row.flagged = body.flagged;
  if (body.internalNote !== undefined && body.internalNote.length > 0) {
    const line = `${new Date().toISOString().slice(0, 10)}: ${body.internalNote}`;
    row.internalNotes = row.internalNotes
      ? `${row.internalNotes}\n${line}`
      : line;
  }
  rows[idx] = { ...row };
  return { ...rows[idx] };
}

export function mockInsertRealtimeTransaction(tx: TransactionDetail) {
  initMockDb();
  const i = rows.findIndex((r) => r.id === tx.id);
  if (i >= 0) rows[i] = { ...rows[i], ...tx };
  else rows = [tx, ...rows];
}

export function mockRandomExistingId(): string | null {
  initMockDb();
  if (!rows.length) return null;
  return rows[Math.floor(Math.random() * rows.length)].id;
}

export function mockPeekTransaction(id: string): TransactionDetail | null {
  initMockDb();
  const row = rows.find((r) => r.id === id);
  return row ? { ...row } : null;
}

export function mockApplyRealtimeUpdate(
  id: string,
  patch: Partial<Pick<TransactionDetail, "status">>,
) {
  initMockDb();
  const idx = rows.findIndex((r) => r.id === id);
  if (idx < 0) return;
  rows[idx] = { ...rows[idx], ...patch };
}
