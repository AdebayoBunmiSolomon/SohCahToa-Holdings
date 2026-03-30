export function maskCardLike(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length < 4) return "••••";
  const last4 = digits.slice(-4);
  return `•••• ${last4}`;
}

export function sanitizeForLog(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === "string") {
    if (value.length > 12 && /^[A-Za-z0-9._-]+$/.test(value)) {
      return "[token redacted]";
    }
    return value;
  }
  if (typeof value === "object" && !Array.isArray(value)) {
    const o = value as Record<string, unknown>;
    const next: Record<string, unknown> = {};
    for (const k of Object.keys(o)) {
      if (/authorization|token|password/i.test(k)) {
        next[k] = "[redacted]";
      } else {
        next[k] = sanitizeForLog(o[k]);
      }
    }
    return next;
  }
  return value;
}
