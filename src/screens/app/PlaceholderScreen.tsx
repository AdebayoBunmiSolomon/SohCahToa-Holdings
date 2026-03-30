import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "@src/theme/colors";

type Props = { route: { params?: { title?: string } } };

export default function PlaceholderScreen({ route }: Props) {
  const insets = useSafeAreaInsets();
  const title = route.params?.title ?? "Screen";
  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.sub}>Coming soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
  },
  sub: {
    marginTop: 8,
    fontSize: 15,
    color: colors.textSecondary,
  },
});
