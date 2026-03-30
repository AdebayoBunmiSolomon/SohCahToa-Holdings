import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { TransactionStatus } from "@src/api/types";
import { maskCardLike } from "@src/security/sensitive";
import { useTransactionStore } from "@src/store/transaction.store";
import { colors } from "@src/theme/colors";

const statusColor: Record<TransactionStatus, string> = {
  pending: "#9E9E9E",
  processing: colors.primary,
  success: colors.success,
  failed: "#C62828",
};

type Props = { id: string; onPress: () => void };

function TransactionRowInner({ id, onPress }: Props) {
  const tx = useTransactionStore((s) => s.byId[id]);
  if (!tx) return null;

  return (
    <Pressable style={styles.row} onPress={onPress}>
      <View style={styles.left}>
        <Text style={styles.ref}>{maskCardLike(tx.reference)}</Text>
        <Text style={styles.meta}>
          {tx.currency} · {new Date(tx.createdAt).toLocaleString()}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.amt}>
          {tx.amount.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </Text>
        <Text style={[styles.st, { color: statusColor[tx.status] }]}>
          {tx.status}
        </Text>
      </View>
    </Pressable>
  );
}

export const TransactionRow = memo(TransactionRowInner);

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
    minHeight: 64,
  },
  left: { flex: 1, marginRight: 12 },
  ref: { fontSize: 16, fontWeight: "600", color: colors.text },
  meta: { fontSize: 12, color: colors.textSecondary, marginTop: 4 },
  right: { alignItems: "flex-end" },
  amt: { fontSize: 16, fontWeight: "700", color: colors.text },
  st: { fontSize: 12, fontWeight: "600", marginTop: 4, textTransform: "capitalize" },
});
