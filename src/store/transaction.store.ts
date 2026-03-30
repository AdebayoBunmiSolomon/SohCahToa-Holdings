import { TransactionService } from "@src/api/services";
import type {
  Transaction,
  TransactionDetail,
  TransactionStatus,
} from "@src/api/types";
import { create } from "zustand";

export type StatusFilter = TransactionStatus | "all";

function isDetail(
  tx: Transaction | TransactionDetail,
): tx is TransactionDetail {
  return "deviceModel" in tx && typeof tx.deviceModel === "string";
}

function mergeTx(
  prev: TransactionDetail | undefined,
  tx: Transaction | TransactionDetail,
): TransactionDetail {
  if (!prev) {
    if (isDetail(tx)) return { ...tx };
    return {
      ...tx,
      deviceModel: "—",
      osVersion: "—",
      ipAddress: "—",
      internalNotes: "",
      flagged: false,
    };
  }
  return { ...prev, ...tx };
}

function detailEqual(a: TransactionDetail, b: TransactionDetail): boolean {
  return (
    a.id === b.id &&
    a.status === b.status &&
    a.reference === b.reference &&
    a.amount === b.amount &&
    a.currency === b.currency &&
    a.createdAt === b.createdAt &&
    a.deviceModel === b.deviceModel &&
    a.osVersion === b.osVersion &&
    a.ipAddress === b.ipAddress &&
    a.internalNotes === b.internalNotes &&
    a.flagged === b.flagged
  );
}

interface TransactionState {
  byId: Record<string, TransactionDetail>;
  orderedIds: string[];
  page: number;
  hasMore: boolean;
  statusFilter: StatusFilter;
  search: string;
  loading: boolean;
  refreshing: boolean;
  loadingMore: boolean;
  error: string | null;

  reset: () => void;
  upsertTransaction: (tx: Transaction | TransactionDetail) => void;
  mergeDetail: (detail: TransactionDetail) => void;
  setStatusFilter: (f: StatusFilter) => void;
  setSearch: (q: string) => void;
  loadFirstPage: (mode?: "initial" | "refresh") => Promise<void>;
  loadMore: () => Promise<void>;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  byId: {},
  orderedIds: [],
  page: 1,
  hasMore: true,
  statusFilter: "all",
  search: "",
  loading: false,
  refreshing: false,
  loadingMore: false,
  error: null,

  reset: () =>
    set({
      byId: {},
      orderedIds: [],
      page: 1,
      hasMore: true,
      search: "",
      statusFilter: "all",
      loading: false,
      refreshing: false,
      loadingMore: false,
      error: null,
    }),

  upsertTransaction: (tx) => {
    const s = get();
    const prev = s.byId[tx.id];
    const merged = mergeTx(prev, tx);
    if (prev && detailEqual(prev, merged)) return;
    const nextById = { ...s.byId, [tx.id]: merged };
    const exists = s.orderedIds.includes(tx.id);
    const orderedIds = exists ? s.orderedIds : [tx.id, ...s.orderedIds];
    set({ byId: nextById, orderedIds });
  },

  mergeDetail: (detail) => {
    const s = get();
    const prev = s.byId[detail.id];
    const merged = mergeTx(prev, detail);
    if (prev && detailEqual(prev, merged)) return;
    set({ byId: { ...s.byId, [detail.id]: merged } });
  },

  setStatusFilter: (f) => {
    set({ statusFilter: f });
    void get().loadFirstPage("initial");
  },

  setSearch: (q) => set({ search: q }),

  loadFirstPage: async (mode = "initial") => {
    const { statusFilter, search } = get();
    if (mode === "refresh") {
      set({ refreshing: true, error: null });
    } else {
      set({ loading: true, error: null });
    }
    try {
      const res = await TransactionService.fetchTransactions({
        page: 1,
        search: search.trim() || undefined,
        status: statusFilter === "all" ? undefined : statusFilter,
      });
      const byId = { ...get().byId };
      for (const it of res.items) {
        const prev = byId[it.id];
        byId[it.id] = mergeTx(prev, it);
      }
      set({
        orderedIds: res.items.map((i) => i.id),
        byId,
        page: 1,
        hasMore: res.hasMore,
        loading: false,
        refreshing: false,
        error: null,
      });
    } catch (e) {
      set({
        loading: false,
        refreshing: false,
        error: e instanceof Error ? e.message : "Request failed",
      });
    }
  },

  loadMore: async () => {
    const { page, hasMore, loadingMore, loading, statusFilter, search } = get();
    if (!hasMore || loadingMore || loading) return;
    set({ loadingMore: true, error: null });
    try {
      const nextPage = page + 1;
      const res = await TransactionService.fetchTransactions({
        page: nextPage,
        search: search.trim() || undefined,
        status: statusFilter === "all" ? undefined : statusFilter,
      });
      const byId = { ...get().byId };
      const orderedIds = [...get().orderedIds];
      for (const it of res.items) {
        byId[it.id] = mergeTx(byId[it.id], it);
        if (!orderedIds.includes(it.id)) orderedIds.push(it.id);
      }
      set({
        byId,
        orderedIds,
        page: nextPage,
        hasMore: res.hasMore,
        loadingMore: false,
      });
    } catch (e) {
      set({
        loadingMore: false,
        error: e instanceof Error ? e.message : "Request failed",
      });
    }
  },
}));

