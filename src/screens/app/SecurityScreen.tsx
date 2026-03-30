import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import api from "@src/api/client";
import {
  revokeAccessToken,
  revokeRefreshToken,
} from "@src/api/mock/mockServer";
import { OWASP_MOBILE_MITIGATIONS } from "@src/security/owaspMobile";
import { SecureStorage } from "@src/storage/secureStorage";
import { useAuthStore } from "@src/store/auth.store";
import { colors } from "@src/theme/colors";

export default function SecurityScreen() {
  const insets = useSafeAreaInsets();
  const logout = useAuthStore((s) => s.logout);
  const [msg, setMsg] = useState<string | null>(null);

  async function simulateHijack() {
    setMsg(null);
    const access = await SecureStorage.getAccessToken();
    const refresh = await SecureStorage.getRefreshToken();
    if (access) revokeAccessToken(access);
    if (refresh) revokeRefreshToken(refresh);
    try {
      await api.get("/transactions", { params: { page: 1 } });
    } catch {
      setMsg("Session cleared after failed refresh.");
    }
  }

  return (
    <ScrollView
      style={[styles.root, { paddingTop: insets.top }]}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>Mobile security</Text>
      <Text style={styles.lead}>
        OWASP Mobile Top 10 mitigations applied in this build:
      </Text>
      {OWASP_MOBILE_MITIGATIONS.map((item) => (
        <View key={item.id} style={styles.card}>
          <Text style={styles.cardTitle}>
            {item.id} — {item.title}
          </Text>
          <Text style={styles.cardBody}>{item.mitigation}</Text>
        </View>
      ))}
      <Text style={styles.section}>Session hijack simulation</Text>
      <Text style={styles.body}>
        Revokes the current access token, then triggers an API call. The client
        attempts refresh once; if refresh fails, the session clears.
      </Text>
      <Pressable style={styles.btn} onPress={() => void simulateHijack()}>
        <Text style={styles.btnText}>Invalidate session</Text>
      </Pressable>
      {msg ? <Text style={styles.msg}>{msg}</Text> : null}
      <Pressable
        style={[styles.btn, styles.btnSecondary]}
        onPress={() => void logout()}
      >
        <Text style={styles.btnTextDark}>Sign out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: "700", color: colors.text, marginBottom: 8 },
  lead: { fontSize: 14, color: colors.textSecondary, marginBottom: 16 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { fontWeight: "700", color: colors.text, marginBottom: 6 },
  cardBody: { fontSize: 13, color: colors.textSecondary, lineHeight: 20 },
  section: { marginTop: 20, fontSize: 18, fontWeight: "700", color: colors.text },
  body: { fontSize: 14, color: colors.textSecondary, marginBottom: 12, lineHeight: 20 },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  btnText: { color: colors.white, fontWeight: "600" },
  btnSecondary: {
    marginTop: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  btnTextDark: { color: colors.text, fontWeight: "600" },
  msg: { marginTop: 12, color: colors.text, fontSize: 14 },
});
