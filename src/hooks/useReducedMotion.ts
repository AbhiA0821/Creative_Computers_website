import { useEffect, useState } from 'react';

export function useReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return prefersReduced;
}

export function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(min-width: 768px)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

export function useIsTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(pointer: coarse)').matches ||
      navigator.maxTouchPoints > 0
    );
  });

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    const update = () => {
      setIsTouch(mq.matches || navigator.maxTouchPoints > 0);
    };
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isTouch;
}

/**
 * Capability-based 3D gating:
 * Enables the lazy-loaded 3D hero scene on all screen sizes (desktop & mobile)
 * after hero text/buttons have painted, falling back to the static hero image
 * only when WebGL is unavailable, deviceMemory <= 2 GB, or Data Saver is on.
 */
export function useCanRender3D(): boolean {
  const isDesktop = useIsDesktop();
  const [capable, setCapable] = useState<boolean>(false);

  useEffect(() => {
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2;
    const saveData = Boolean(nav.connection?.saveData);

    if (lowMemory || saveData) {
      setCapable(false);
      return;
    }

    let cancelled = false;
    let raf1 = 0;
    let raf2 = 0;
    let timerId = 0;
    let idleId = 0;

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const checkWebGLAndEnable = () => {
      if (cancelled) return;
      let hasWebGL = false;
      try {
        const canvas = document.createElement('canvas');
        hasWebGL = !!(
          window.WebGLRenderingContext &&
          (canvas.getContext('webgl2') || canvas.getContext('webgl'))
        );
      } catch {
        hasWebGL = false;
      }
      if (!cancelled) {
        setCapable(hasWebGL);
      }
    };

    const scheduleEnable = () => {
      if (cancelled) return;
      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(checkWebGLAndEnable, {
          timeout: isDesktop ? 500 : 1500,
        });
      } else {
        checkWebGLAndEnable();
      }
    };

    const startAfterPaint = () => {
      if (cancelled) return;
      // Wait for hero text & buttons to paint before probing WebGL / loading 3D chunk
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          timerId = window.setTimeout(scheduleEnable, isDesktop ? 450 : 1400);
        });
      });
    };

    if (document.readyState === 'complete') {
      startAfterPaint();
    } else {
      window.addEventListener('load', startAfterPaint, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('load', startAfterPaint);
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(timerId);
      if (idleId && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
    };
  }, [isDesktop]);

  return capable;
}
