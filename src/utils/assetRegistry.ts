/**
 * Shared asset discovery & de-duplication helpers for /public/assets/** globs.
 * Keeps every image path unique and provides dev-only integrity checks.
 */

export function normalizePublicAssetPath(globKey: string): string {
  return globKey.replace(/^\/public/, '');
}

/**
 * Normalizes, naturally sorts, and de-duplicates public URLs extracted from `import.meta.glob`.
 * Warns in development if any duplicate normalized paths are discovered.
 */
export function collectUniquePublicPaths(
  globModules: Record<string, unknown>,
  predicate?: (publicUrl: string) => boolean,
  contextLabel = 'assetRegistry'
): string[] {
  const seen = new Set<string>();
  const uniquePaths: string[] = [];

  const sortedKeys = Object.keys(globModules).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true })
  );

  for (const key of sortedKeys) {
    const publicUrl = normalizePublicAssetPath(key);
    if (predicate && !predicate(publicUrl)) continue;

    if (seen.has(publicUrl)) {
      if (import.meta.env.DEV) {
        console.warn(`[${contextLabel}] Duplicate asset path ignored: ${publicUrl}`);
      }
      continue;
    }

    seen.add(publicUrl);
    uniquePaths.push(publicUrl);
  }

  return uniquePaths;
}

const warnedAuditMessages = new Set<string>();

export function warnDevOnce(code: string, message: string): void {
  if (!import.meta.env.DEV) return;
  const key = `${code}:${message}`;
  if (warnedAuditMessages.has(key)) return;
  warnedAuditMessages.add(key);
  console.warn(message);
}
