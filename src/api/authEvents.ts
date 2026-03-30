let sessionExpiredHandler: (() => void) | undefined;

export function setSessionExpiredHandler(cb: () => void) {
  sessionExpiredHandler = cb;
}

export function clearSessionExpiredHandler() {
  sessionExpiredHandler = undefined;
}

export function emitSessionExpired() {
  sessionExpiredHandler?.();
}
