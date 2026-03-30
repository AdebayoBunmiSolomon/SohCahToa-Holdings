export type TransactionStatus = "pending" | "processing" | "success" | "failed";

export interface Transaction {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  status: TransactionStatus;
  createdAt: string;
}
