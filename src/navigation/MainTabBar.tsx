import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  TabCalculatorIcon,
  TabCardIcon,
  TabHomeIcon,
  TabTransferContainer,
} from "@src/components/icons/TabBarIcons";
import { colors } from "@src/theme/colors";

const PROFILE_URI =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face";

export function MainTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  function go(
    name: "Home" | "Calculator" | "Transfer" | "Cards" | "Profile",
  ) {
    const route = state.routes.find((r) => r.name === name);
    if (!route) return;
    const event = navigation.emit({
      type: "tabPress",
      target: route.key,
      canPreventDefault: true,
    });
    if (!event.defaultPrevented) {
      navigation.navigate(name as never);
    }
  }

  function isFocused(name: string) {
    return state.routes[state.index]?.name === name;
  }

  return (
    <View
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, 10) },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.sideGroup}>
          <Pressable
            style={styles.sideTab}
            onPress={() => go("Home")}
            accessibilityRole="button"
            accessibilityState={{ selected: isFocused("Home") }}
          >
            <TabHomeIcon
              size={24}
              color={
                isFocused("Home") ? colors.primary : colors.textSecondary
              }
            />
            <Text
              style={[
                styles.label,
                isFocused("Home") ? styles.labelActive : styles.labelInactive,
              ]}
            >
              Home
            </Text>
          </Pressable>

          <Pressable
            style={styles.sideTab}
            onPress={() => go("Calculator")}
            accessibilityRole="button"
            accessibilityState={{ selected: isFocused("Calculator") }}
          >
            <TabCalculatorIcon
              size={24}
              color={
                isFocused("Calculator")
                  ? colors.primary
                  : colors.textSecondary
              }
            />
            <Text
              style={[
                styles.label,
                isFocused("Calculator")
                  ? styles.labelActive
                  : styles.labelInactive,
              ]}
            >
              Calculator
            </Text>
          </Pressable>
        </View>

        <View style={styles.centerSlot}>
          <Pressable
            style={styles.centerFab}
            onPress={() => go("Transfer")}
            accessibilityRole="button"
            accessibilityLabel="Transfer"
            accessibilityState={{ selected: isFocused("Transfer") }}
          >
            <TabTransferContainer width={54} height={44} />
          </Pressable>
        </View>

        <View style={styles.sideGroup}>
          <Pressable
            style={styles.sideTab}
            onPress={() => go("Cards")}
            accessibilityRole="button"
            accessibilityState={{ selected: isFocused("Cards") }}
          >
            <View style={styles.iconWithBadge}>
              <TabCardIcon
                size={24}
                color={
                  isFocused("Cards") ? colors.primary : colors.textSecondary
                }
              />
              <View style={styles.badgeDot} />
            </View>
            <Text
              style={[
                styles.label,
                isFocused("Cards") ? styles.labelActive : styles.labelInactive,
              ]}
            >
              Cards
            </Text>
          </Pressable>

          <Pressable
            style={styles.sideTab}
            onPress={() => go("Profile")}
            accessibilityRole="button"
            accessibilityState={{ selected: isFocused("Profile") }}
          >
            <Image
              source={{ uri: PROFILE_URI }}
              style={[
                styles.avatar,
                isFocused("Profile") && styles.avatarFocused,
              ]}
            />
            <Text
              style={[
                styles.label,
                isFocused("Profile")
                  ? styles.labelActive
                  : styles.labelInactive,
              ]}
            >
              Profile
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#E5E5E5",
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    paddingHorizontal: 4,
    paddingTop: 8,
  },
  sideGroup: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    minWidth: 0,
  },
  sideTab: {
    flex: 1,
    alignItems: "center",
    paddingBottom: 4,
    minWidth: 0,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 4,
  },
  labelActive: {
    color: colors.primary,
  },
  labelInactive: {
    color: colors.textSecondary,
  },
  centerSlot: {
    width: 56,
    alignItems: "center",
    justifyContent: "flex-end",
    marginBottom: 4,
  },
  centerFab: {
    marginTop: -22,
    alignSelf: "center",
  },
  iconWithBadge: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeDot: {
    position: "absolute",
    top: -1,
    right: -6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.border,
  },
  avatarFocused: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
});
