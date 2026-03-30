export const OWASP_MOBILE_MITIGATIONS = [
  {
    id: "M1",
    title: "Improper platform usage",
    mitigation:
      "Use platform APIs (Keychain/SecureStore) for secrets; avoid custom crypto for tokens.",
  },
  {
    id: "M2",
    title: "Insecure data storage",
    mitigation:
      "Tokens in SecureStore; avoid AsyncStorage for credentials; minimize sensitive data on disk.",
  },
  {
    id: "M3",
    title: "Insecure communication",
    mitigation:
      "TLS only; certificate pinning in production builds; no mixed content.",
  },
  {
    id: "M4",
    title: "Insecure authentication",
    mitigation:
      "Short-lived access tokens; refresh rotation; re-auth on sensitive actions.",
  },
  {
    id: "M5",
    title: "Insufficient cryptography",
    mitigation:
      "Rely on OS keystore; avoid hardcoded keys; rotate keys server-side.",
  },
  {
    id: "M6",
    title: "Insecure authorization",
    mitigation:
      "Role checks enforced server-side; UI hides admin actions for non-admins.",
  },
  {
    id: "M7",
    title: "Poor code quality",
    mitigation:
      "Type safety; static analysis; avoid logging secrets in release builds.",
  },
  {
    id: "M8",
    title: "Code tampering",
    mitigation:
      "App signing; integrity checks; runtime detection in hardened builds.",
  },
  {
    id: "M9",
    title: "Reverse engineering",
    mitigation:
      "Obfuscation where appropriate; no secrets in client bundles; API as source of truth.",
  },
  {
    id: "M10",
    title: "Extraneous functionality",
    mitigation:
      "Strip debug bridges in production; disable dev-only endpoints.",
  },
] as const;
