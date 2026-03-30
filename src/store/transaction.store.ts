import { TransactionService } from "@src/api/services";
import { Transaction } from "@src/api/types";
import { create } from "zustand";

interface TransactionState {
  transactions: Record<string, Transaction>;
  ids: string[];

  setTransactions: (list: Transaction[]) => void;
  upsertTransaction: (tx: Transaction) => void;
  fetch: (page: number) => Promise<void>;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: {},
  ids: [],

  setTransactions: (list) => {
    const map: Record<string, Transaction> = {};
    const ids: string[] = [];

    list.forEach((tx) => {
      map[tx.id] = tx;
      ids.push(tx.id);
    });

    set({ transactions: map, ids });
  },

  upsertTransaction: (tx) => {
    const state = get();

    const exists = state.transactions[tx.id];

    set({
      transactions: {
        ...state.transactions,
        [tx.id]: tx,
      },
      ids: exists ? state.ids : [tx.id, ...state.ids],
    });
  },

  fetch: async (page) => {
    const data = await TransactionService.fetchTransactions({ page });
    get().setTransactions(data);
  },
}));
