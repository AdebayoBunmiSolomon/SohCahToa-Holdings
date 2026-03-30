export type TransactionStatus =
  | "pending"
  | "processing"
  | "success"
  | "failed";

export interface Transaction {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  status: TransactionStatus;
  createdAt: string;
}

export interface TransactionDetail extends Transaction {
  deviceModel: string;
  osVersion: string;
  ipAddress: string;
  internalNotes: string;
  flagged?: boolean;
}

export interface PaginatedTransactions {
  items: Transaction[];
  hasMore: boolean;
  page: number;
}

export function toTransaction(r: TransactionDetail): Transaction {
  return {
    id: r.id,
    reference: r.reference,
    amount: r.amount,
    currency: r.currency,
    status: r.status,
    createdAt: r.createdAt,
  };
}
