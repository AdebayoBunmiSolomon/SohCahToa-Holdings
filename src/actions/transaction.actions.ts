import { TransactionService } from "@src/api/services";
import { useTransactionStore } from "@src/store";

export async function flagTransactionOptimistic(id: string) {
  const store = useTransactionStore.getState();
  const original = store.byId[id];
  if (!original) return;
  store.upsertTransaction({ ...original, flagged: true });
  try {
    await TransactionService.updateTransaction(id, { flagged: true });
  } catch {
    store.upsertTransaction(original);
  }
}

export async function addInternalNoteOptimistic(id: string, internalNote: string) {
  const store = useTransactionStore.getState();
  const original = store.byId[id];
  if (!original) return;
  const optimistic: typeof original = {
    ...original,
    internalNotes: original.internalNotes
      ? `${original.internalNotes}\n${new Date().toISOString().slice(0, 10)}: ${internalNote}`
      : `${new Date().toISOString().slice(0, 10)}: ${internalNote}`,
  };
  store.upsertTransaction(optimistic);
  try {
    await TransactionService.updateTransaction(id, { internalNote });
    const fresh = await TransactionService.getTransaction(id);
    store.mergeDetail(fresh);
  } catch {
    store.upsertTransaction(original);
  }
}
