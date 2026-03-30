import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { TransactionService } from "@src/api/services";
import { addInternalNoteOptimistic, flagTransactionOptimistic } from "@src/actions/transaction.actions";
import type { TransactionsStackParamList } from "@src/navigation/types";
import { maskCardLike } from "@src/security/sensitive";
import { useAuthStore } from "@src/store/auth.store";
import { useTransactionStore } from "@src/store/transaction.store";
import { colors } from "@src/theme/colors";

type Props = NativeStackScreenProps<
  TransactionsStackParamList,
  "TransactionDetail"
>;

export default function TransactionDetailScreen({ route }: Props) {
  const { id } = route.params;
  const role = useAuthStore((s) => s.user?.role);
  const isAdmin = role === "admin";
  const mergeDetail = useTransactionStore((s) => s.mergeDetail);
  const tx = useTransactionStore((s) => s.byId[id]);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const d = await TransactionService.getTransaction(id);
      mergeDetail(d);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }, [id, mergeDetail]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !tx) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!tx) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>{err ?? "Not found"}</Text>
        <Pressable style={styles.retry} onPress={() => void load()}>
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scroll} style={styles.root}>
      <Text style={styles.title}>Transaction</Text>
      <Row label="Reference" value={maskCardLike(tx.reference)} />
      <Row label="Amount" value={`${tx.amount} ${tx.currency}`} />
      <Row label="Status" value={tx.status} />
      <Row label="Created" value={new Date(tx.createdAt).toLocaleString()} />
      <Text style={styles.section}>Metadata</Text>
      <Row label="Device" value={tx.deviceModel} />
      <Row label="OS" value={tx.osVersion} />
      <Row label="IP address" value={tx.ipAddress} />
      <Text style={styles.section}>Internal notes</Text>
      <Text style={styles.notes}>{tx.internalNotes || "—"}</Text>
      {isAdmin ? (
        <View style={styles.admin}>
          <Text style={styles.section}>Admin</Text>
          <Pressable
            style={[styles.btn, tx.flagged && styles.btnOff]}
            onPress={() => void flagTransactionOptimistic(id)}
          >
            <Text style={styles.btnText}>
              {tx.flagged ? "Flagged" : "Flag transaction"}
            </Text>
          </Pressable>
          <TextInput
            style={styles.input}
            placeholder="Add internal note"
            placeholderTextColor={colors.textSecondary}
            value={note}
            onChangeText={setNote}
            multiline
          />
          <Pressable
            style={styles.btn}
            onPress={() => {
              if (!note.trim()) return;
              void addInternalNoteOptimistic(id, note.trim());
              setNote("");
            }}
          >
            <Text style={styles.btnText}>Save note</Text>
          </Pressable>
        </View>
      ) : (
        <Text style={styles.muted}>
          Analyst role: viewing only. Admin actions hidden.
        </Text>
      )}
    </ScrollView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.lab}>{label}</Text>
      <Text style={styles.val}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, justifyContent: "center", alignItems: "center",
    backgroundColor: colors.background },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 16, color: colors.text },
  section: {
    marginTop: 20,
    marginBottom: 8,
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  lab: { color: colors.textSecondary, flex: 1 },
  val: { fontWeight: "600", color: colors.text, flex: 1, textAlign: "right" },
  notes: { color: colors.text, lineHeight: 22 },
  admin: { marginTop: 8 },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    marginBottom: 12,
  },
  btnOff: { opacity: 0.6 },
  btnText: { color: colors.white, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    minHeight: 80,
    textAlignVertical: "top",
    backgroundColor: colors.white,
    color: colors.text,
  },
  muted: { color: colors.textSecondary, marginTop: 8 },
  retry: { marginTop: 12, padding: 12 },
  retryText: { color: colors.primary, fontWeight: "600" },
});
