import { Ionicons } from "@expo/vector-icons";
import {
  IconExportTransferOut,
  IconReceiveMoney,
  IconTransferIn,
  IconWalletAdd,
  IconWalletMinus,
} from "@src/components/icons/HomeScreenIcons";
import { LinearGradient } from "expo-linear-gradient";
import { useMemo, useState } from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "@src/theme/colors";

function cardShadow() {
  return Platform.select({
    ios: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
    },
    android: { elevation: 3 },
    default: {},
  });
}

const PROFILE_URI =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face";

const TOP_FILTERS = ["FX bought", "FX sold", "Others"] as const;
const TX_FILTERS = ["All", "FX", "Card", "PTA", "BTA", "Medicals"] as const;

type TopFilter = (typeof TOP_FILTERS)[number];
type TxFilter = (typeof TX_FILTERS)[number];

function greetingLine() {
  const h = new Date().getHours();
  if (h < 12) return { line: "Good morning", tail: "☀️" };
  if (h < 17) return { line: "Good afternoon", tail: "☀️" };
  return { line: "Good evening", tail: "✨" };
}

function splitBalanceParts(n: number) {
  const [intRaw, dec] = n.toFixed(2).split(".");
  const whole = Number(intRaw).toLocaleString("en-US");
  return { whole, frac: `.${dec}` };
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(width - 48, 300);

  const [topFilter, setTopFilter] = useState<TopFilter>("FX bought");
  const [txFilter, setTxFilter] = useState<TxFilter>("All");
  const [balanceHidden, setBalanceHidden] = useState(false);
  const [account, setAccount] = useState<"usd" | "medicals">("usd");

  const greet = useMemo(() => greetingLine(), []);

  const balanceAmount = account === "usd" ? 67048.0 : 12450.33;
  const accountLabel =
    account === "usd" ? "🇺🇸  USD" : "Medicals";
  const balanceParts = useMemo(
    () => splitBalanceParts(balanceAmount),
    [balanceAmount],
  );
  const cardBalanceParts = useMemo(() => splitBalanceParts(3048.0), []);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 32 }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerRow}>
          <Image source={{ uri: PROFILE_URI }} style={styles.avatar} />
          <View style={styles.headerTextWrap}>
            <Text style={styles.greetLine}>
              {greet.line} {greet.tail}
            </Text>
            <Text style={styles.userName}>Emmanuel Israel</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable style={styles.iconBtn} hitSlop={8}>
              <Ionicons name="search-outline" size={22} color={colors.text} />
            </Pressable>
            <Pressable style={styles.iconBtn} hitSlop={8}>
              <View>
                <Ionicons
                  name="notifications-outline"
                  size={22}
                  color={colors.text}
                />
                <View style={styles.notifDot} />
              </View>
            </Pressable>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.topChipsRow}
        >
          {TOP_FILTERS.map((label) => {
            const active = topFilter === label;
            return (
              <Pressable
                key={label}
                onPress={() => setTopFilter(label)}
                style={[styles.topChip, active && styles.topChipActive]}
              >
                <Text
                  style={[styles.topChipText, active && styles.topChipTextActive]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.balanceBlock}>
          <View style={styles.balanceTopRow}>
            <View style={styles.balanceLabelRow}>
              <Text style={styles.balanceLabel}>Total FX units</Text>
              <Pressable
                onPress={() => setBalanceHidden((v) => !v)}
                hitSlop={10}
                style={styles.eyeBtn}
              >
                <Ionicons
                  name={balanceHidden ? "eye-off" : "eye"}
                  size={20}
                  color={colors.text}
                />
              </Pressable>
            </View>
            <Pressable
              onPress={() =>
                setAccount((a) => (a === "usd" ? "medicals" : "usd"))
              }
              style={styles.accountPill}
            >
              <Text style={styles.accountPillText}>{accountLabel}</Text>
              <Ionicons name="chevron-down" size={16} color={colors.white} />
            </Pressable>
          </View>
          <View style={styles.balanceAmountRow}>
            <View style={styles.currencyPill}>
              <Text style={styles.currencyPillText}>$</Text>
            </View>
            {balanceHidden ? (
              <Text style={styles.balanceWhole}>•••</Text>
            ) : (
              <View style={styles.balanceIntFrac}>
                <Text style={styles.balanceWhole}>{balanceParts.whole}</Text>
                <Text style={styles.balanceFrac}>{balanceParts.frac}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.quickRow}>
          <Pressable style={styles.quickCard}>
            <IconWalletMinus size={28} color={colors.text} />
            <Text style={styles.quickLabel}>Buy FX</Text>
          </Pressable>
          <Pressable style={styles.quickCard}>
            <IconWalletAdd size={28} color={colors.text} />
            <Text style={styles.quickLabel}>Sell FX</Text>
          </Pressable>
          <Pressable style={styles.quickCard}>
            <IconReceiveMoney size={28} color={colors.text} />
            <Text style={styles.quickLabel}>Receive money</Text>
          </Pressable>
        </View>

        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Cards</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cardsScroll}
        >
          <View style={[styles.bankCardWrap, { width: cardWidth }]}>
            <LinearGradient
              colors={["#6b2d12", "#c94a0f", "#f55d10", "#ff8f4a"]}
              locations={[0, 0.35, 0.65, 1]}
              start={{ x: 0, y: 1 }}
              end={{ x: 1, y: 0 }}
              style={styles.bankCard}
            >
              <View style={styles.cardPattern} />
              <View style={styles.cardGlow} />
              <View style={styles.cardTopRow}>
                <View style={styles.cardTopLeft}>
                  <View style={styles.chip}>
                    <View style={styles.chipLine} />
                    <View style={styles.chipLine} />
                    <View style={styles.chipLine} />
                  </View>
                  <Text style={styles.cardKind}>Prepaid card</Text>
                </View>
                <Text style={styles.visa}>VISA</Text>
              </View>
              <View style={styles.cardBottomRow}>
                <View style={styles.cardLeftCol}>
                  <Text style={styles.cardNumber}>• • • •  7093</Text>
                  <View style={styles.validBlock}>
                    <Text style={styles.validThru}>VALID{"\n"}THRU</Text>
                    <Text style={styles.validDate}>08/27</Text>
                  </View>
                </View>
                <View style={styles.cardRightCol}>
                  <View style={styles.cardBalanceAmountRow}>
                    {balanceHidden ? (
                      <Text style={styles.cardBalanceWhole}>$•••</Text>
                    ) : (
                      <View style={styles.cardIntFrac}>
                        <Text style={styles.cardBalanceWhole}>
                          ${cardBalanceParts.whole}
                        </Text>
                        <Text style={styles.cardBalanceFrac}>
                          {cardBalanceParts.frac}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.cardName}>Emmanuel Israel</Text>
                </View>
              </View>
            </LinearGradient>
          </View>

          <Pressable style={[styles.addCardSlot, { minHeight: cardWidth * 0.58 }]}>
            <Ionicons name="add" size={32} color={colors.text} />
          </Pressable>
        </ScrollView>

        <View style={styles.recentHead}>
          <Text style={styles.sectionTitle}>Recent transactions</Text>
          <Pressable style={styles.txChip}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.txChipsRow}
        >
          {TX_FILTERS.map((label) => {
            const active = txFilter === label;
            return (
              <Pressable
                key={label}
                onPress={() => setTxFilter(label)}
                style={[styles.txChip, active && styles.txChipActive]}
              >
                <Text
                  style={[styles.txChipText, active && styles.txChipTextActive]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.txList}>
          <View style={styles.txRow}>
            <View style={[styles.txIcon, styles.txIconOut]}>
              <IconExportTransferOut size={20} color={colors.primary} />
            </View>
            <View style={styles.txMid}>
              <Text style={styles.txTitle}>Transfer to Ruth</Text>
              <Text style={styles.txDate}>Fri, Apr 18, 2025</Text>
            </View>
            <Text style={styles.txAmtNeg}>-$7.64</Text>
          </View>
          <View style={styles.txRow}>
            <View style={[styles.txIcon, styles.txIconIn]}>
              <IconTransferIn size={20} color={colors.success} />
            </View>
            <View style={styles.txMid}>
              <Text style={styles.txTitle}>Transfer from Tobi</Text>
              <Text style={styles.txDate}>Sat, Mar 2, 2025</Text>
            </View>
            <Text style={styles.txAmtPos}>$3.00</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.white,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.border,
  },
  headerTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  greetLine: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  userName: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  iconBtn: {
    padding: 8,
  },
  notifDot: {
    position: "absolute",
    top: 2,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  topChipsRow: {
    gap: 10,
    paddingBottom: 20,
  },
  topChip: {
    paddingHorizontal: 18,
    paddingVertical: 5,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  topChipActive: {
    borderColor: colors.primary,
    backgroundColor: "#FFF7ED",
  },
  topChipText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  topChipTextActive: {
    color: colors.primary,
  },
  balanceBlock: {
    marginBottom: 22,
  },
  balanceTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  balanceLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  balanceLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  eyeBtn: {
    padding: 2,
  },
  accountPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#111",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  accountPillText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: "600",
  },
  balanceAmountRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  currencyPill: {
    backgroundColor: "#EEEEEE",
    padding: 5,
    paddingVertical: 5,
    borderRadius: 999,
    justifyContent: "center",
    alignItems: "center",
  },
  currencyPillText: {
    fontSize: 12,
    color: "#000000",
    fontWeight: "700",
  },
  balanceIntFrac: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  balanceWhole: {
    fontSize: 34,
    fontWeight: "700",
    color: "#000000",
    letterSpacing: -0.5,
  },
  balanceFrac: {
    fontSize: 15,
    fontWeight: "700",
    color: "#000000",
    marginBottom: 4,
    paddingLeft: 1,
  },
  quickRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 28,
  },
  quickCard: {
    flex: 1,
    borderRadius: 25,
    paddingVertical: 18,
    paddingHorizontal: 8,
    alignItems: "center",
    gap: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  quickLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text,
    textAlign: "center",
  },
  sectionHead: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 12,
    color: colors.text,
  },
  cardsScroll: {
    gap: 14,
    paddingBottom: 8,
  },
  bankCardWrap: {
    borderRadius: 22,
    overflow: "visible",
  },
  bankCard: {
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 20,
    minHeight: 196,
    overflow: "hidden",
    justifyContent: "space-between",
  },
  cardPattern: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.14,
    backgroundColor: "#fff",
    transform: [{ skewX: "-18deg" }, { scaleX: 1.8 }, { translateX: -40 }],
  },
  cardGlow: {
    position: "absolute",
    top: -30,
    right: -20,
    width: "70%",
    height: "120%",
    opacity: 0.18,
    backgroundColor: "#fff",
    transform: [{ rotate: "-35deg" }],
    borderRadius: 80,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 1,
  },
  cardTopLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flexShrink: 1,
  },
  chip: {
    width: 44,
    height: 32,
    borderRadius: 5,
    backgroundColor: "#c9a227",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    paddingHorizontal: 5,
    paddingVertical: 5,
    justifyContent: "space-between",
  },
  chipLine: {
    height: 2,
    borderRadius: 1,
    backgroundColor: "rgba(60,40,10,0.45)",
    marginBottom: 3,
  },
  cardKind: {
    color: "rgba(255,255,255,0.98)",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  visa: {
    color: colors.white,
    fontSize: 24,
    fontWeight: "800",
    fontStyle: "italic",
    letterSpacing: 3,
    zIndex: 1,
  },
  cardBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 28,
    zIndex: 1,
  },
  cardLeftCol: {
    alignItems: "flex-start",
    flex: 1,
    paddingRight: 12,
  },
  cardNumber: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 3,
  },
  validBlock: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 5,
  },
  validThru: {
    color: colors.white,
    fontSize: 7,
    lineHeight: 10,
  },
  validDate: {
    color: colors.white,
    fontSize: 15,
    letterSpacing: 1,
  },
  cardRightCol: {
    alignItems: "flex-end",
    maxWidth: "52%",
  },
  cardBalanceAmountRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 6,
  },
  cardCurrencyPill: {
    backgroundColor: "rgba(255,255,255,0.38)",
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.45)",
  },
  cardCurrencyPillText: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.white,
  },
  cardIntFrac: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  cardBalanceWhole: {
    color: colors.white,
    fontSize: 26,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  cardBalanceFrac: {
    color: "rgba(255,255,255,0.95)",
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 3,
    paddingLeft: 1,
  },
  cardName: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "500",
    textAlign: "right",
  },
  addCardSlot: {
    width: 70,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.text,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  recentHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 14,
  },
  seeAll: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text,
  },
  txChipsRow: {
    gap: 8,
    marginBottom: 18,
  },
  txChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  txChipActive: {
    borderColor: colors.primary,
    backgroundColor: "#FFF7ED",
  },
  txChipText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textSecondary,
  },
  txChipTextActive: {
    color: colors.primary,
    fontWeight: "600",
  },
  txList: {
    backgroundColor:colors.background,
    borderRadius: 20,
    padding: 12,
  },
  txRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },
  txIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  txIconOut: {
    backgroundColor: "rgba(255,122,0,0.15)",
  },
  txIconIn: {
    backgroundColor: "rgba(76,175,80,0.15)",
  },
  txMid: {
    flex: 1,
  },
  txTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  txDate: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
  },
  txAmtNeg: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  txAmtPos: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.success,
  },
});
