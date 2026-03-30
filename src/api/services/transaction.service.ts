import api from "@src/api/client";
import { Transaction } from "../types";

export const TransactionService = {
  fetchTransactions: async (params: {
    page: number;
    search?: string;
    status?: string;
  }) => {
    const res = await api.get<Transaction[]>("/transactions", {
      params,
    });
    return res.data;
  },

  updateTransaction: async (id: string, data: Partial<Transaction>) => {
    const res = await api.patch(`/transactions/${id}`, data);
    return res.data;
  },
};
