import { Transaction } from "@src/api/types";
import { useTransactionStore } from "@src/store";

export function startTransactionStream() {
  setInterval(() => {
    const randomEvent = Math.random();

    const store = useTransactionStore.getState();

    const fakeTx: Transaction = {
      id: Math.random().toString(),
      reference: "REF123",
      amount: 200,
      currency: "USD",
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    if (randomEvent < 0.33) {
      // new transaction
      store.upsertTransaction(fakeTx);
    } else if (randomEvent < 0.66) {
      // update existing
      const id = store.ids[0];
      if (!id) return;

      store.upsertTransaction({
        ...store.transactions[id],
        status: "success",
      });
    } else {
      // duplicate event
      const id = store.ids[0];
      if (!id) return;

      store.upsertTransaction(store.transactions[id]);
    }
  }, 6000);
}
