import api from "@src/api/client";
import type {
  PaginatedTransactions,
  Transaction,
  TransactionDetail,
} from "../types";

export const TransactionService = {
  fetchTransactions: async (params: {
    page: number;
    search?: string;
    status?: string;
  }) => {
    const res = await api.get<PaginatedTransactions>("/transactions", {
      params,
    });
    return res.data;
  },

  getTransaction: async (id: string) => {
    const res = await api.get<TransactionDetail>(`/transactions/${id}`);
    return res.data;
  },

  updateTransaction: async (
    id: string,
    data: Partial<
      Pick<Transaction, "status"> & {
        flagged?: boolean;
        internalNote?: string;
      }
    >,
  ) => {
    const res = await api.patch<TransactionDetail>(`/transactions/${id}`, data);
    return res.data;
  },
};
