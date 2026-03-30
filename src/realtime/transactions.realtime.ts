import type { TransactionDetail, TransactionStatus } from "@src/api/types";
import {
  mockApplyRealtimeUpdate,
  mockInsertRealtimeTransaction,
  mockPeekTransaction,
  mockRandomExistingId,
} from "@src/api/mock/mockServer";
import { useTransactionStore } from "@src/store";

const statuses: TransactionStatus[] = [
  "pending",
  "processing",
  "success",
  "failed",
];

function nextDelayMs() {
  return 5000 + Math.floor(Math.random() * 3000);
}

let timer: ReturnType<typeof setTimeout> | null = null;

function tick() {
  const store = useTransactionStore.getState();
  const r = Math.random();

  if (r < 0.33) {
    const id = `rt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const tx: TransactionDetail = {
      id,
      reference: `REF-RT-${Math.floor(Math.random() * 9000 + 1000)}`,
      amount: Math.round((Math.random() * 500 + 1) * 100) / 100,
      currency: "USD",
      status: "pending",
      createdAt: new Date().toISOString(),
      deviceModel: "Simulator",
      osVersion: "iOS 18",
      ipAddress: "10.0.0.1",
      internalNotes: "",
      flagged: false,
    };
    mockInsertRealtimeTransaction(tx);
    store.upsertTransaction(tx);
  } else if (r < 0.66) {
    const id = mockRandomExistingId();
    if (!id) return;
    const row = mockPeekTransaction(id);
    if (!row) return;
    const nextStatus = statuses[(statuses.indexOf(row.status) + 1) % statuses.length];
    mockApplyRealtimeUpdate(id, { status: nextStatus });
    const updated = mockPeekTransaction(id);
    if (updated) store.upsertTransaction(updated);
  } else {
    const id = mockRandomExistingId();
    if (!id) return;
    const row = mockPeekTransaction(id);
    if (!row) return;
    store.upsertTransaction(row);
  }
}

function schedule() {
  timer = setTimeout(() => {
    tick();
    schedule();
  }, nextDelayMs());
}

export function startTransactionStream() {
  schedule();
  return () => {
    if (timer) clearTimeout(timer);
    timer = null;
  };
}
