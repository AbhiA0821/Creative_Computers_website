import { useCallback, useEffect, useRef, useState } from 'react';

interface UseBannerCarouselOptions {
  slideCount: number;
  slideImageUrls: string[];
  autoAdvanceMs?: number;
  transitionMs?: number;
  reducedMotion: boolean;
  containerRef: React.RefObject<HTMLElement | null>;
}

export function useBannerCarousel({
  slideCount,
  slideImageUrls,
  autoAdvanceMs = 3000,
  transitionMs = 700,
  reducedMotion,
  containerRef,
}: UseBannerCarouselOptions) {
  const hasLoop = slideCount > 1;
  // Track holds [cloneLast, ...realSlides, cloneFirst] when hasLoop is true
  const [trackIndex, setTrackIndex] = useState<number>(hasLoop ? 1 : 0);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [isInView, setIsInView] = useState<boolean>(true);
  const [dragOffsetPx, setDragOffsetPx] = useState<number>(0);

  const dragStartXRef = useRef<number | null>(null);
  const dragStartYRef = useRef<number | null>(null);
  const suppressClickRef = useRef<boolean>(false);

  const activeIndex = hasLoop
    ? (trackIndex - 1 + slideCount) % slideCount
    : 0;

  const isAutoPlaying =
    hasLoop &&
    !reducedMotion &&
    !isTabHidden &&
    isInView &&
    dragStartXRef.current === null;

  // Pause while tab is hidden
  useEffect(() => {
    const onVis = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Pause while off-screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setIsInView(entries[0].isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [containerRef]);

  // Preload next slide image when active slide shows
  useEffect(() => {
    if (!hasLoop || typeof Image === 'undefined') return;
    const nextUrl = slideImageUrls[(activeIndex + 1) % slideCount];
    if (!nextUrl) return;
    const img = new Image();
    img.decoding = 'async';
    img.src = nextUrl;
  }, [activeIndex, hasLoop, slideCount, slideImageUrls]);

  const goNext = useCallback(() => {
    if (!hasLoop) return;
    if (reducedMotion) {
      setIsTransitioning(false);
      setTrackIndex((prev) => {
        const curr = (prev - 1 + slideCount) % slideCount;
        return ((curr + 1) % slideCount) + 1;
      });
      return;
    }
    setIsTransitioning(true);
    setTrackIndex((prev) => (prev >= slideCount + 1 ? slideCount + 1 : prev + 1));
  }, [hasLoop, reducedMotion, slideCount]);

  const goPrev = useCallback(() => {
    if (!hasLoop) return;
    if (reducedMotion) {
      setIsTransitioning(false);
      setTrackIndex((prev) => {
        const curr = (prev - 1 + slideCount) % slideCount;
        return ((curr - 1 + slideCount) % slideCount) + 1;
      });
      return;
    }
    setIsTransitioning(true);
    setTrackIndex((prev) => (prev <= 0 ? 0 : prev - 1));
  }, [hasLoop, reducedMotion, slideCount]);

  const goTo = useCallback(
    (index: number) => {
      if (!hasLoop) return;
      const clamped = ((index % slideCount) + slideCount) % slideCount;
      setIsTransitioning(!reducedMotion);
      setTrackIndex(clamped + 1);
    },
    [hasLoop, reducedMotion, slideCount]
  );

  const snapIfCloned = useCallback(() => {
    if (!hasLoop) return;
    setTrackIndex((curr) => {
      if (curr >= slideCount + 1) {
        setIsTransitioning(false);
        return 1;
      }
      if (curr <= 0) {
        setIsTransitioning(false);
        return slideCount;
      }
      return curr;
    });
  }, [hasLoop, slideCount]);

  // Safety snap timer in case transitionend is skipped
  useEffect(() => {
    if (!hasLoop || reducedMotion) return;
    if (trackIndex === 0 || trackIndex === slideCount + 1) {
      const t = window.setTimeout(snapIfCloned, transitionMs + 80);
      return () => window.clearTimeout(t);
    }
  }, [hasLoop, reducedMotion, trackIndex, slideCount, transitionMs, snapIfCloned]);

  // Auto-advance every 4 seconds
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setTimeout(goNext, autoAdvanceMs);
    return () => window.clearTimeout(timer);
  }, [isAutoPlaying, activeIndex, trackIndex, autoAdvanceMs, goNext]);

  const startDrag = (clientX: number, clientY: number) => {
    if (!hasLoop) return;
    dragStartXRef.current = clientX;
    dragStartYRef.current = clientY;
    suppressClickRef.current = false;
    setIsTransitioning(false);
  };

  const moveDrag = (clientX: number, clientY: number) => {
    if (dragStartXRef.current === null || dragStartYRef.current === null) return;
    const dx = clientX - dragStartXRef.current;
    const dy = clientY - dragStartYRef.current;
    if (Math.abs(dx) > 8 && Math.abs(dx) >= Math.abs(dy)) {
      suppressClickRef.current = true;
      if (!reducedMotion) {
        setDragOffsetPx(dx);
      }
    }
  };

  const endDrag = (clientX: number) => {
    if (dragStartXRef.current === null) return;
    const dx = clientX - dragStartXRef.current;
    dragStartXRef.current = null;
    dragStartYRef.current = null;
    setDragOffsetPx(0);

    if (dx <= -45) {
      goNext();
    } else if (dx >= 45) {
      goPrev();
    } else if (!reducedMotion) {
      setIsTransitioning(true);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (!hasLoop) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  return {
    hasLoop,
    trackIndex,
    activeIndex,
    isTransitioning,
    isAutoPlaying,
    dragOffsetPx,
    suppressClickRef,
    goNext,
    goPrev,
    goTo,
    handleTransitionEnd: snapIfCloned,
    handleKeyDown,
    startDrag,
    moveDrag,
    endDrag,
  };
}
