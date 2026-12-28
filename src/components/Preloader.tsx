import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useIsDesktop, useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE } from '@/motion';
import { collectUniquePublicPaths, warnDevOnce } from '@/utils/assetRegistry';

const WELCOME_SESSION_KEY = 'cc-welcome-seen';
const WELCOME_AUTO_CLOSE_MS = 3500;
const GEAR_FALLBACK_DELAY_MS = 1000;
const MAX_BANNER_BYTES = 400 * 1024;

const bannerAssetModules = import.meta.glob(
  '/public/assets/banner/*.{webp,jpg,jpeg,png,WEBP,JPG,JPEG,PNG}'
);

const { desktopBannerUrl, mobileBannerUrl } = (() => {
  const uniquePaths = collectUniquePublicPaths(
    bannerAssetModules,
    (publicUrl) => /^\/assets\/banner\/[^/]+$/i.test(publicUrl),
    'welcomeBanner'
  );
  const desktop = uniquePaths.find((p) =>
    /^\/assets\/banner\/banner\.(webp|jpg|jpeg|png)$/i.test(p)
  );
  const mobile = uniquePaths.find((p) =>
    /^\/assets\/banner\/banner-mobile\.(webp|jpg|jpeg|png)$/i.test(p)
  );
  return { desktopBannerUrl: desktop, mobileBannerUrl: mobile };
})();

function isExcludedPath(pathname: string): boolean {
  return (
    pathname === '/test' ||
    pathname.startsWith('/test/') ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/my-report'
  );
}

function readSessionSeen(): boolean {
  try {
    return sessionStorage.getItem(WELCOME_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function writeSessionSeen(): void {
  try {
    sessionStorage.setItem(WELCOME_SESSION_KEY, '1');
  } catch {
    // Ignore storage quota or restricted storage errors
  }
}

function shouldShowInitialWelcome(): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof navigator !== 'undefined' && navigator.webdriver === true) return false;
  if (isExcludedPath(window.location.pathname)) return false;
  if (readSessionSeen()) return false;
  return true;
}

export const Preloader: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const [visible, setVisible] = useState<boolean>(() => shouldShowInitialWelcome());

  const activeBannerUrl = useMemo(() => {
    if (!isDesktop && mobileBannerUrl) return mobileBannerUrl;
    return desktopBannerUrl ?? mobileBannerUrl;
  }, [isDesktop]);

  const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'error'>(() =>
    activeBannerUrl ? 'loading' : 'error'
  );
  const [showGearFallback, setShowGearFallback] = useState(false);

  const enterButtonRef = useRef<HTMLButtonElement | null>(null);
  const skipButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const dismiss = useCallback(() => {
    writeSessionSeen();
    setVisible(false);
  }, []);

  // Warn in dev if no banner exists or if banner exceeds 400 KB
  useEffect(() => {
    if (!visible) return;

    if (!activeBannerUrl) {
      warnDevOnce(
        'welcome-banner-missing',
        '[welcomeBanner] No banner image found at /public/assets/banner/banner.(webp|jpg|jpeg|png). Showing navy brand fallback.'
      );
      return;
    }

    let cancelled = false;
    fetch(activeBannerUrl, { method: 'HEAD' })
      .then((res) => {
        if (cancelled || !res.ok) return;
        const len = Number(res.headers.get('content-length') || '');
        if (Number.isFinite(len) && len > MAX_BANNER_BYTES) {
          warnDevOnce(
            'welcome-banner-size',
            `[welcomeBanner] "${activeBannerUrl}" is ${Math.round(len / 1024)} KB (over 400 KB). Please compress it for faster loading.`
          );
        }
      })
      .catch(() => {
        // Ignore HEAD check errors
      });

    return () => {
      cancelled = true;
    };
  }, [visible, activeBannerUrl]);

  // Preload active banner image with fetchpriority="high"
  useEffect(() => {
    if (!visible || !activeBannerUrl || typeof document === 'undefined') return;
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = activeBannerUrl;
    link.setAttribute('fetchpriority', 'high');
    document.head.appendChild(link);
    return () => {
      link.remove();
    };
  }, [visible, activeBannerUrl]);

  // Fallback gear loader only if banner image fails to load within 1 second
  useEffect(() => {
    if (!visible || !activeBannerUrl || imgStatus === 'loaded') {
      setShowGearFallback(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setShowGearFallback(true);
    }, GEAR_FALLBACK_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [visible, activeBannerUrl, imgStatus]);

  // Auto-fade out after ~3.5 seconds
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      dismiss();
    }, WELCOME_AUTO_CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [visible, dismiss]);

  // Lock page scroll, trap focus on buttons, and close on Enter / Escape while open
  useEffect(() => {
    if (!visible) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      enterButtonRef.current?.focus({ preventScroll: true });
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        e.preventDefault();
        dismiss();
        return;
      }

      if (e.key === 'Tab') {
        const focusables = [enterButtonRef.current, skipButtonRef.current].filter(
          (el): el is HTMLButtonElement => Boolean(el)
        );
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const currentIdx = focusables.indexOf(document.activeElement as HTMLButtonElement);
        e.preventDefault();
        if (e.shiftKey) {
          const prevIdx = currentIdx <= 0 ? focusables.length - 1 : currentIdx - 1;
          focusables[prevIdx].focus();
        } else {
          const nextIdx = currentIdx === -1 || currentIdx >= focusables.length - 1 ? 0 : currentIdx + 1;
          focusables[nextIdx].focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === 'function' &&
        document.body.contains(previousFocusRef.current)
      ) {
        previousFocusRef.current.focus({ preventScroll: true });
      }
    };
  }, [visible, dismiss]);

  const showBannerImg = Boolean(activeBannerUrl) && imgStatus !== 'error';

  return (
    <AnimatePresence>
      {visible && (
        <m.div
          key="welcome-banner"
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-banner-heading"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            pointerEvents: 'none',
            transition: { duration: 0.45, ease: MOTION_EASE },
          }}
          onClick={dismiss}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-6 overflow-hidden hero-gradient-bg text-white cursor-pointer select-none"
        >
          {/* Full-screen banner image with object-fit: cover + navy gradient scrim */}
          {showBannerImg && (
            <img
              src={activeBannerUrl}
              alt="Creative Computers Welcome Banner"
              onLoad={() => setImgStatus('loaded')}
              onError={() => setImgStatus('error')}
              decoding="async"
              {...({ fetchpriority: 'high' } as Record<string, string>)}
              className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
            />
          )}

          {/* Navy gradient overlay for text readability */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#061230]/85 via-[#061230]/75 to-[#061230]/92"
          />

          {/* Top-right Skip option */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-5 right-5 sm:top-7 sm:right-8 z-20"
          >
            <button
              ref={skipButtonRef}
              type="button"
              onClick={dismiss}
              className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-xs sm:text-sm font-semibold text-[#DCE6F7] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF] press-feedback"
            >
              Skip
            </button>
          </div>

          {/* Center Content */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 max-w-2xl w-full flex flex-col items-center text-center space-y-5 cursor-default"
          >
            {/* Fallback brand mark when no banner image exists, or gear mark if image takes >1s */}
            {(!showBannerImg || showGearFallback) && (
              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE }}
                className="p-4 sm:p-5 rounded-[20px] glass-card-dark"
              >
                <BrandLogo
                  spinGear={showGearFallback && imgStatus === 'loading'}
                  variant="dark-surface"
                />
              </m.div>
            )}

            <div className="space-y-3 flex flex-col items-center">
              <m.h1
                id="welcome-banner-heading"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
                className="font-heading font-extrabold text-3xl sm:text-5xl text-white tracking-tight leading-tight drop-shadow-[0_4px_20px_rgba(6,18,48,0.7)]"
              >
                Welcome to{' '}
                <span className="text-gradient">Creative Computers</span>
              </m.h1>

              <m.p
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: MOTION_DURATION.micro,
                  delay: reducedMotion ? 0 : 0.14,
                  ease: MOTION_EASE,
                }}
                className="text-sm sm:text-lg font-semibold uppercase tracking-[0.14em] text-[#7FD8FF]"
              >
                Master in Training &amp; Placement
              </m.p>

              {/* Animated underline drawing in after text */}
              <m.div
                aria-hidden="true"
                initial={reducedMotion ? { opacity: 0 } : { scaleX: 0, opacity: 0.9 }}
                animate={reducedMotion ? { opacity: 1 } : { scaleX: 1, opacity: 1 }}
                transition={{
                  duration: MOTION_DURATION.reveal,
                  delay: reducedMotion ? 0 : 0.28,
                  ease: MOTION_EASE,
                }}
                style={{ transformOrigin: '50% 50%' }}
                className="h-[3px] w-28 sm:w-36 rounded-full bg-gradient-to-r from-[#29B6FF] via-[#0B5FB5] to-[#D8403C]"
              />
            </div>

            <m.div
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: MOTION_DURATION.micro,
                delay: reducedMotion ? 0 : 0.36,
                ease: MOTION_EASE,
              }}
              className="pt-2"
            >
              <button
                ref={enterButtonRef}
                type="button"
                onClick={dismiss}
                className="inline-flex items-center gap-2 px-6 py-3 btn-primary-red text-sm sm:text-base font-semibold press-feedback focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#061230]"
              >
                <span>Enter Website</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </m.div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
};
