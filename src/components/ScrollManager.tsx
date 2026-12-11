import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const SCROLL_STORAGE_PREFIX = 'cc_scroll_pos:';
const HASH_RETRY_TIMEOUT_MS = 1500;

export function getNavbarHeight(): number {
  if (typeof window === 'undefined') return 80;
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--nav-h').trim();
  const parsed = parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 80;
}

function focusScrollTarget(el: HTMLElement): void {
  if (!el.hasAttribute('tabindex')) {
    el.setAttribute('tabindex', '-1');
  }
  el.style.outlineStyle = 'none';
  el.style.outlineWidth = '0px';
  el.focus({ preventScroll: true });
}

export function scrollToTargetId(
  id: string,
  behavior: ScrollBehavior = 'smooth',
  moveFocus = true
): boolean {
  if (typeof window === 'undefined' || !id) return false;
  const el = document.getElementById(id);
  if (!el) return false;

  const navH = getNavbarHeight();
  const targetTop = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - navH - 16));
  window.scrollTo({ top: targetTop, behavior });

  if (moveFocus) {
    const activeDialog = document.querySelector('[role="dialog"][aria-modal="true"]');
    if (!activeDialog) {
      focusScrollTarget(el);
    }
  }
  return true;
}

function getStorageKey(
  historyKey: string,
  pathname: string,
  search: string,
  hash: string
): string {
  return `${SCROLL_STORAGE_PREFIX}${historyKey || 'default'}:${pathname}${search}${hash}`;
}

function readSavedScroll(key: string): number | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (raw === null) return null;
    const val = Number(raw);
    return Number.isFinite(val) && val >= 0 ? val : null;
  } catch {
    return null;
  }
}

function writeSavedScroll(key: string, y: number): void {
  try {
    sessionStorage.setItem(key, String(Math.max(0, Math.round(y))));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

/**
 * Single authoritative scroll controller for routes, hashes, same-page anchors,
 * and Back/Forward history restoration using native window scrolling.
 */
export const ScrollManager: React.FC = () => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const reducedMotion = useReducedMotion();

  const activeStorageKeyRef = useRef<string>(
    getStorageKey(location.key, location.pathname, location.search, location.hash)
  );
  const isInitialMountRef = useRef(true);
  const prevRouteRef = useRef<{ pathname: string; hash: string }>({
    pathname: location.pathname,
    hash: location.hash,
  });
  const cancelActiveTaskRef = useRef<(() => void) | null>(null);
  const pendingHashIdRef = useRef<string | null>(null);
  const pendingPopScrollRef = useRef<number | null>(null);

  // Disable browser's native scroll restoration so history POP does not fight React Router
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  // Track current scroll position per history entry key
  useEffect(() => {
    let rafId = 0;

    const persistCurrent = () => {
      writeSavedScroll(activeStorageKeyRef.current, window.scrollY);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        persistCurrent();
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', persistCurrent);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', persistCurrent);
      if (rafId) window.cancelAnimationFrame(rafId);
      persistCurrent();
    };
  }, []);

  // Re-run pending hash scroll or POP restoration once AnimatePresence page exit/enter finishes
  useEffect(() => {
    const onTransitionComplete = () => {
      const targetId = pendingHashIdRef.current;
      if (targetId) {
        const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';
        if (scrollToTargetId(targetId, behavior, true)) {
          pendingHashIdRef.current = null;
        }
        return;
      }
      const savedY = pendingPopScrollRef.current;
      if (savedY !== null) {
        window.scrollTo({ top: savedY, behavior: 'auto' });
      }
    };
    window.addEventListener('cc:page-transition-complete', onTransitionComplete);
    return () => {
      window.removeEventListener('cc:page-transition-complete', onTransitionComplete);
    };
  }, [reducedMotion]);

  // Same-page hashchange fallback listener (for direct hash mutations)
  useEffect(() => {
    const onHashChange = () => {
      const rawHash = window.location.hash.replace(/^#/, '');
      if (!rawHash) return;
      const decodedId = decodeURIComponent(rawHash);
      const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';
      scrollToTargetId(decodedId, behavior, true);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [reducedMotion]);

  // Synchronously handle scroll before first paint on route/hash changes
  useLayoutEffect(() => {
    if (cancelActiveTaskRef.current) {
      cancelActiveTaskRef.current();
      cancelActiveTaskRef.current = null;
    }

    const storageKey = getStorageKey(
      location.key,
      location.pathname,
      location.search,
      location.hash
    );
    const isInitialMount = isInitialMountRef.current;
    isInitialMountRef.current = false;

    const prevRoute = prevRouteRef.current;
    const isSamePath = prevRoute.pathname === location.pathname;
    const preserveScroll = Boolean(
      (location.state as { preserveScroll?: boolean } | null)?.preserveScroll
    );
    const hashId = location.hash ? decodeURIComponent(location.hash.replace(/^#/, '')) : '';

    // Persist previous key's position before switching active key (skip on initial cold mount)
    if (!isInitialMount && activeStorageKeyRef.current !== storageKey) {
      writeSavedScroll(activeStorageKeyRef.current, window.scrollY);
    }
    activeStorageKeyRef.current = storageKey;

    prevRouteRef.current = { pathname: location.pathname, hash: location.hash };

    let cancelled = false;
    let rafId = 0;
    let observer: MutationObserver | null = null;
    let userInterrupted = false;

    const markInterrupted = () => {
      userInterrupted = true;
    };
    window.addEventListener('wheel', markInterrupted, { passive: true, once: true });
    window.addEventListener('touchstart', markInterrupted, { passive: true, once: true });

    const cleanup = () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      window.removeEventListener('wheel', markInterrupted);
      window.removeEventListener('touchstart', markInterrupted);
    };
    cancelActiveTaskRef.current = cleanup;

    const navTiming = performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;
    const isBrowserBackForward = navTiming?.type === 'back_forward';

    // 1. History Back / Forward (POP): restore saved scroll position (skip on direct initial load/refresh with hash)
    const shouldRestorePop =
      navigationType === 'POP' && (!isInitialMount || (isBrowserBackForward && !hashId));

    if (shouldRestorePop) {
      pendingHashIdRef.current = null;
      const savedY = readSavedScroll(storageKey);

      if (savedY !== null) {
        pendingPopScrollRef.current = savedY;
        const startTime = performance.now();
        window.scrollTo({ top: savedY, behavior: 'auto' });

        const applyPopScroll = () => {
          if (cancelled || userInterrupted) return;
          const maxScrollable = Math.max(
            0,
            document.documentElement.scrollHeight - window.innerHeight
          );
          const targetY = Math.min(savedY, maxScrollable);
          if (Math.abs(window.scrollY - targetY) > 2) {
            window.scrollTo({ top: savedY, behavior: 'auto' });
          }
        };

        const restoreLoop = () => {
          if (cancelled || userInterrupted) {
            pendingPopScrollRef.current = null;
            return;
          }
          applyPopScroll();

          const elapsed = performance.now() - startTime;
          if (
            elapsed < HASH_RETRY_TIMEOUT_MS &&
            (document.documentElement.scrollHeight - window.innerHeight < savedY ||
              Math.abs(window.scrollY - savedY) > 2 ||
              elapsed < 400)
          ) {
            rafId = window.requestAnimationFrame(restoreLoop);
          } else {
            pendingPopScrollRef.current = null;
            writeSavedScroll(storageKey, window.scrollY);
          }
        };

        // Re-apply immediately as lazy Suspense sections mount into DOM
        if (typeof MutationObserver !== 'undefined') {
          observer = new MutationObserver(() => {
            applyPopScroll();
          });
          observer.observe(document.body, { childList: true, subtree: true });
        }

        rafId = window.requestAnimationFrame(restoreLoop);
        return cleanup;
      }
      pendingPopScrollRef.current = null;
    } else {
      pendingPopScrollRef.current = null;
    }

    // 2. Hash target present (#write-to-us, #<course-id>, #fee-summary, etc.)
    if (hashId) {
      const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';
      if (!isSamePath) {
        // Start cross-page hash navigation cleanly from top before smooth-scrolling once target renders
        window.scrollTo({ top: 0, behavior: 'auto' });
      }

      pendingHashIdRef.current = hashId;
      const startTime = performance.now();
      let scrolledOnce = false;

      const scheduleFontRealign = (initialDocTop: number) => {
        if (!document.fonts?.ready) return;
        document.fonts.ready.then(() => {
          if (cancelled || userInterrupted) return;
          const el = document.getElementById(hashId);
          if (!el) return;
          const currentDocTop = el.getBoundingClientRect().top + window.scrollY;
          // Only re-align if webfont loading shifted the target's document position
          if (Math.abs(currentDocTop - initialDocTop) > 12) {
            scrollToTargetId(hashId, behavior, false);
          }
        });
      };

      const attemptHashScroll = (): boolean => {
        if (cancelled || userInterrupted) return true;
        const el = document.getElementById(hashId);
        if (!el) return false;
        const initialDocTop = el.getBoundingClientRect().top + window.scrollY;
        const found = scrollToTargetId(hashId, behavior, !scrolledOnce);
        if (found) {
          scrolledOnce = true;
          pendingHashIdRef.current = null;
          if (observer) {
            observer.disconnect();
            observer = null;
          }
          scheduleFontRealign(initialDocTop);
          return true;
        }
        return false;
      };

      const tryScrollToHash = () => {
        if (attemptHashScroll()) return;
        if (performance.now() - startTime < HASH_RETRY_TIMEOUT_MS) {
          rafId = window.requestAnimationFrame(tryScrollToHash);
        }
      };

      // Try immediately if already rendered on same page; otherwise observe lazy route mount + rAF retry
      if (!isSamePath || !attemptHashScroll()) {
        if (typeof MutationObserver !== 'undefined') {
          observer = new MutationObserver(() => {
            if (attemptHashScroll() && rafId) {
              window.cancelAnimationFrame(rafId);
              rafId = 0;
            }
          });
          observer.observe(document.body, { childList: true, subtree: true });
        }
        rafId = window.requestAnimationFrame(tryScrollToHash);
      }

      return cleanup;
    }

    pendingHashIdRef.current = null;

    // 3. Preserving scroll when closing an inline hash modal on the same route (e.g. /courses#<id> -> /courses)
    if (isSamePath && (preserveScroll || (prevRoute.hash !== '' && location.hash === ''))) {
      return cleanup;
    }

    // 4. Standard navigation without hash: instant scroll to top at start of swap
    window.scrollTo({ top: 0, behavior: 'auto' });
    writeSavedScroll(storageKey, 0);

    return cleanup;
  }, [location.key, location.pathname, location.search, location.hash, navigationType, reducedMotion]);

  return null;
};
