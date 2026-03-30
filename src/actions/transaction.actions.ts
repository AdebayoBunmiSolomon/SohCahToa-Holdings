import { TransactionService } from "@src/api/services";
import { useTransactionStore } from "@src/store";

export async function flagTransaction(id: string) {
  const store = useTransactionStore.getState();
  const original = store.transactions[id];

  // optimistic update
  store.upsertTransaction({
    ...original,
    status: "failed",
  });

  try {
    await TransactionService.updateTransaction(id, {
      status: "failed",
    });
  } catch (e) {
    // rollback
    store.upsertTransaction(original);
  }
}
