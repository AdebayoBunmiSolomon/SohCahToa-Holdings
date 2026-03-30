import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useShallow } from "zustand/react/shallow";
import type { TransactionStatus } from "@src/api/types";
import { TransactionRow } from "@src/components/TransactionRow";
import type { TransactionsStackParamList } from "@src/navigation/types";
import { useTransactionStore } from "@src/store/transaction.store";
import { colors } from "@src/theme/colors";

const STATUS_OPTIONS: Array<TransactionStatus | "all"> = [
  "all",
  "pending",
  "processing",
  "success",
  "failed",
];

const SEARCH_DEBOUNCE_MS = 400;

type Props = NativeStackScreenProps<
  TransactionsStackParamList,
  "TransactionsList"
>;

export default function TransactionsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [input, setInput] = useState("");
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const orderedIds = useTransactionStore(useShallow((s) => s.orderedIds));
  const loading = useTransactionStore((s) => s.loading);
  const refreshing = useTransactionStore((s) => s.refreshing);
  const loadingMore = useTransactionStore((s) => s.loadingMore);
  const error = useTransactionStore((s) => s.error);
  const hasMore = useTransactionStore((s) => s.hasMore);
  const statusFilter = useTransactionStore((s) => s.statusFilter);
  const setStatusFilter = useTransactionStore((s) => s.setStatusFilter);
  const loadFirstPage = useTransactionStore((s) => s.loadFirstPage);
  const loadMore = useTransactionStore((s) => s.loadMore);
  const setSearch = useTransactionStore((s) => s.setSearch);

  const scheduleSearch = useCallback(
    (q: string) => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
      searchTimer.current = setTimeout(() => {
        setSearch(q);
        void useTransactionStore.getState().loadFirstPage("initial");
      }, SEARCH_DEBOUNCE_MS);
    },
    [setSearch],
  );

  useEffect(() => {
    void useTransactionStore.getState().loadFirstPage("initial");
  }, []);

  useEffect(
    () => () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
    },
    [],
  );

  const onRefresh = useCallback(() => {
    void loadFirstPage("refresh");
  }, [loadFirstPage]);

  const onEnd = useCallback(() => {
    void loadMore();
  }, [loadMore]);

  const empty =
    !loading && !refreshing && orderedIds.length === 0 && !error;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <Text style={styles.title}>Transactions</Text>
      <TextInput
        style={styles.search}
        placeholder="Search reference or id"
        placeholderTextColor={colors.textSecondary}
        value={input}
        onChangeText={(t) => {
          setInput(t);
          scheduleSearch(t);
        }}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <View style={styles.chips}>
        {STATUS_OPTIONS.map((st) => {
          const active = statusFilter === st;
          return (
            <Pressable
              key={st}
              onPress={() => setStatusFilter(st)}
              style={[styles.chip, active && styles.chipOn]}
            >
              <Text style={[styles.chipText, active && styles.chipTextOn]}>
                {st}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? (
        <Text style={styles.errBanner}>{error}</Text>
      ) : null}
      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : null}
      {empty ? (
        <View style={styles.center}>
          <Text style={styles.empty}>No transactions match</Text>
        </View>
      ) : null}
      <FlatList
        data={orderedIds}
        keyExtractor={(id) => id}
        renderItem={({ item: id }) => (
          <TransactionRow
            id={id}
            onPress={() =>
              navigation.navigate("TransactionDetail", { id })
            }
          />
        )}
        onEndReached={hasMore ? onEnd : undefined}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator style={styles.footer} color={colors.primary} />
          ) : null
        }
        initialNumToRender={12}
        windowSize={7}
        removeClippedSubviews={Platform.OS === "android"}
        maintainVisibleContentPosition={
          Platform.OS === "ios" && orderedIds.length > 0
            ? { minIndexForVisible: 0, autoscrollToTopThreshold: 10 }
            : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  title: {
    fontSize: 28,
    fontWeight: "700",
    paddingHorizontal: 16,
    marginBottom: 8,
    color: colors.text,
  },
  search: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: colors.white,
    color: colors.text,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipOn: {
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  chipTextOn: {
    color: colors.primary,
    fontWeight: "600",
  },
  errBanner: {
    marginHorizontal: 16,
    marginBottom: 8,
    color: "#C62828",
    fontSize: 14,
  },
  center: { padding: 24, alignItems: "center" },
  empty: { fontSize: 16, color: colors.textSecondary },
  footer: { padding: 16 },
});
