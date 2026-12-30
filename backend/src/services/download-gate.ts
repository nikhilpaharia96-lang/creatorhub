export interface EntitlementRecord {
  expiresAt: Date;
  downloadsUsed: number;
  /** null means unlimited downloads (expiry still applies). */
  downloadLimit: number | null;
}

/** Remaining downloads, or null when the entitlement is unlimited. */
export function downloadsRemaining(entitlement: EntitlementRecord): number | null {
  if (entitlement.downloadLimit === null) return null;
  return Math.max(0, entitlement.downloadLimit - entitlement.downloadsUsed);
}

export type DownloadGateResult =
  | { allowed: true }
  | { allowed: false; reason: "expired" | "limit_reached" };

/**
 * Pure gate-check for whether a download should be permitted, given
 * an entitlement record. Extracted from download-routes.ts so the
 * exact rule (expiry checked before limit, both independent of any
 * DB call) is unit-testable without a live database.
 */
export function checkDownloadAllowed(
  entitlement: EntitlementRecord,
  now: Date = new Date()
): DownloadGateResult {
  if (entitlement.expiresAt < now) {
    return { allowed: false, reason: "expired" };
  }
  if (entitlement.downloadLimit !== null && entitlement.downloadsUsed >= entitlement.downloadLimit) {
    return { allowed: false, reason: "limit_reached" };
  }
  return { allowed: true };
}

export type EntitlementStatus = "available" | "exhausted" | "expired";

/** Classifies an entitlement for display/filtering (library tabs, stats). */
export function entitlementStatus(
  entitlement: EntitlementRecord,
  now: Date = new Date()
): EntitlementStatus {
  const gate = checkDownloadAllowed(entitlement, now);
  if (gate.allowed) return "available";
  return gate.reason === "expired" ? "expired" : "exhausted";
}
