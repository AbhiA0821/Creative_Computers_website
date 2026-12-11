import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { m } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { MOTION_EASE } from '@/motion';

export interface LightboxPhoto {
  id: string;
  src: string;
  alt: string;
  title: string;
  caption: string;
  categoryLabel?: string;
  cropBottom?: number;
  maxZoom?: number;
}

interface PhotoLightboxProps {
  photos: LightboxPhoto[];
  activeIndex: number | null;
  onIndexChange: (nextIndex: number) => void;
  onClose: () => void;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function getTouchDistance(touches: React.TouchList): number {
  const dx = touches[0].clientX - touches[1].clientX;
  const dy = touches[0].clientY - touches[1].clientY;
  return Math.hypot(dx, dy);
}

/**
 * Shared portal photo viewer (renders directly in document.body above navbar z-40).
 * Supports Close button, Back button, browser Back (popstate), ESC key, backdrop click,
 * touch swipe, pinch/double-tap zoom (up to 4x for awards/certificates), pan when zoomed,
 * counter, and 2-line captions.
 */
export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  photos,
  activeIndex,
  onIndexChange,
  onClose,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const stageBoxRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const panStartRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null
  );
  const pinchRef = useRef<{ startDist: number; startZoom: number } | null>(null);
  const lastTapRef = useRef<{ time: number; x: number; y: number } | null>(null);
  const suppressClickRef = useRef(false);
  const pushedHistoryRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const isOpen = activeIndex !== null && photos.length > 0 && Boolean(photos[activeIndex]);
  const current = isOpen && activeIndex !== null ? photos[activeIndex] : null;
  const maxZoom = current?.maxZoom ?? 2.4;
  const zoomStep = maxZoom > 2.4 ? 0.5 : 0.3;
  const toggleZoomTarget = Math.min(maxZoom, maxZoom > 2.4 ? 2.5 : 2);

  const clampPan = useCallback(
    (nextX: number, nextY: number, forZoom: number): { x: number; y: number } => {
      if (forZoom <= 1) return { x: 0, y: 0 };
      const box = stageBoxRef.current?.getBoundingClientRect();
      const maxX = box ? Math.max(80, (box.width * (forZoom - 1)) / 2) : 260;
      const maxY = box ? Math.max(80, (box.height * (forZoom - 1)) / 2) : 260;
      return {
        x: clamp(nextX, -maxX, maxX),
        y: clamp(nextY, -maxY, maxY),
      };
    },
    []
  );

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setIsDragging(false);
  }, []);

  const applyZoom = useCallback(
    (nextZoomRaw: number) => {
      const nextZoom = clamp(Number(nextZoomRaw.toFixed(2)), 1, maxZoom);
      setZoom(nextZoom);
      setPan((prev) => clampPan(prev.x, prev.y, nextZoom));
    },
    [maxZoom, clampPan]
  );

  const handleClose = useCallback(() => {
    resetView();
    onCloseRef.current();
    if (pushedHistoryRef.current) {
      pushedHistoryRef.current = false;
      if (window.history.state?.__ccLightbox) {
        window.history.back();
      }
    }
  }, [resetView]);

  const handlePrev = useCallback(() => {
    if (activeIndex === null || photos.length === 0) return;
    resetView();
    onIndexChange((activeIndex - 1 + photos.length) % photos.length);
  }, [activeIndex, photos.length, onIndexChange, resetView]);

  const handleNext = useCallback(() => {
    if (activeIndex === null || photos.length === 0) return;
    resetView();
    onIndexChange((activeIndex + 1) % photos.length);
  }, [activeIndex, photos.length, onIndexChange, resetView]);

  // Reset zoom/pan if slide changes externally
  useEffect(() => {
    resetView();
  }, [activeIndex, resetView]);

  // Lock body scroll and integrate with browser Back button while open
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (!pushedHistoryRef.current && !window.history.state?.__ccLightbox) {
      pushedHistoryRef.current = true;
      window.history.pushState(
        { ...(window.history.state || {}), __ccLightbox: true },
        '',
        window.location.href
      );
    }

    const onPopState = () => {
      if (pushedHistoryRef.current) {
        pushedHistoryRef.current = false;
        resetView();
        onCloseRef.current();
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('popstate', onPopState);
    };
  }, [isOpen, resetView]);

  // If parent closes externally, clear pushed history flag cleanly
  useEffect(() => {
    if (!isOpen && pushedHistoryRef.current) {
      pushedHistoryRef.current = false;
    }
  }, [isOpen]);

  // Keyboard navigation & Escape close
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === '+' || e.key === '=') {
        applyZoom(zoom + zoomStep);
      } else if (e.key === '-') {
        applyZoom(zoom - zoomStep);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleClose, handlePrev, handleNext, applyZoom, zoom, zoomStep]);

  if (typeof document === 'undefined' || !isOpen || !current || activeIndex === null) {
    return null;
  }

  const cropPct = current.cropBottom ?? 0;
  const cropScale = cropPct > 0 ? 100 / (100 - cropPct) : 1;

  const handleStageTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      pinchRef.current = {
        startDist: getTouchDistance(e.touches),
        startZoom: zoom,
      };
      touchStartRef.current = null;
      panStartRef.current = null;
      return;
    }

    if (e.touches.length === 1) {
      const t = e.touches[0];
      touchStartRef.current = { x: t.clientX, y: t.clientY };
      if (zoom > 1) {
        panStartRef.current = {
          startX: t.clientX,
          startY: t.clientY,
          origX: pan.x,
          origY: pan.y,
        };
      }
    }
  };

  const handleStageTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dist = getTouchDistance(e.touches);
      if (pinchRef.current.startDist > 0) {
        const next = pinchRef.current.startZoom * (dist / pinchRef.current.startDist);
        applyZoom(next);
      }
      return;
    }

    if (e.touches.length === 1 && zoom > 1 && panStartRef.current) {
      const t = e.touches[0];
      const next = clampPan(
        panStartRef.current.origX + (t.clientX - panStartRef.current.startX),
        panStartRef.current.origY + (t.clientY - panStartRef.current.startY),
        zoom
      );
      setPan(next);
    }
  };

  const handleStageTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (pinchRef.current && e.touches.length < 2) {
      pinchRef.current = null;
      touchStartRef.current = null;
      panStartRef.current = null;
      return;
    }

    const start = touchStartRef.current;
    const end = e.changedTouches[0];
    touchStartRef.current = null;
    panStartRef.current = null;

    if (!start || !end) return;

    const diffX = end.clientX - start.x;
    const diffY = end.clientY - start.y;
    const moveDist = Math.hypot(diffX, diffY);

    // Double-tap toggle zoom when finger stays steady
    if (moveDist < 14) {
      const now = Date.now();
      const prevTap = lastTapRef.current;
      if (prevTap && now - prevTap.time < 300 && Math.hypot(end.clientX - prevTap.x, end.clientY - prevTap.y) < 32) {
        lastTapRef.current = null;
        if (zoom > 1) {
          resetView();
        } else {
          applyZoom(toggleZoomTarget);
        }
        return;
      }
      lastTapRef.current = { time: now, x: end.clientX, y: end.clientY };
      return;
    }

    // Swipe prev/next only at 1x zoom so zoomed panning never skips slides
    if (zoom <= 1) {
      if (diffX > 50) handlePrev();
      if (diffX < -50) handleNext();
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    e.preventDefault();
    setIsDragging(true);
    suppressClickRef.current = false;
    panStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !panStartRef.current) return;
    const dx = e.clientX - panStartRef.current.startX;
    const dy = e.clientY - panStartRef.current.startY;
    if (Math.hypot(dx, dy) > 4) {
      suppressClickRef.current = true;
    }
    setPan(clampPan(panStartRef.current.origX + dx, panStartRef.current.origY + dy, zoom));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    panStartRef.current = null;
  };

  return createPortal(
    <m.div
      key="photo-lightbox"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18, ease: MOTION_EASE }}
      onClick={handleClose}
      className="fixed inset-0 z-[80] bg-[#061230]/96 flex flex-col justify-between p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
    >
      {/* Top Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-wrap items-center justify-between gap-3 text-white"
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Back"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/20 hover:border-[#29B6FF] text-xs font-semibold text-white transition-colors shrink-0 press-feedback"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="min-w-0">
            <span className="text-xs font-semibold text-[#29B6FF] uppercase tracking-[0.1em]">
              {current.categoryLabel ? `${current.categoryLabel} • ` : ''}
              {activeIndex + 1} / {photos.length}
            </span>
            <h2 className="font-heading text-sm sm:text-lg font-bold truncate">
              {current.title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => applyZoom(zoom - zoomStep)}
            disabled={zoom <= 1}
            aria-label="Zoom out"
            className="p-2 rounded-xl border border-white/20 hover:border-[#29B6FF] disabled:opacity-45 text-white press-feedback"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold w-12 text-center" aria-live="polite">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => applyZoom(zoom + zoomStep)}
            disabled={zoom >= maxZoom}
            aria-label="Zoom in"
            className="p-2 rounded-xl border border-white/20 hover:border-[#29B6FF] disabled:opacity-45 text-white press-feedback"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close photo viewer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#C6332F] hover:bg-[#B42A26] text-white text-xs font-semibold ml-1 press-feedback"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>
      </div>

      {/* Center Image Stage (clicking dark backdrop around image closes viewer) */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden my-3">
        {photos.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            aria-label="Previous image"
            className="absolute left-2 sm:left-4 z-10 p-3 rounded-full bg-[#0A1A3F]/90 border border-[#29B6FF]/45 text-white hover:border-[#29B6FF] press-feedback"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div
          ref={stageBoxRef}
          onClick={(e) => {
            e.stopPropagation();
            if (suppressClickRef.current) {
              suppressClickRef.current = false;
            }
          }}
          onDoubleClick={(e) => {
            e.stopPropagation();
            if (zoom > 1) {
              resetView();
            } else {
              applyZoom(toggleZoomTarget);
            }
          }}
          onTouchStart={handleStageTouchStart}
          onTouchMove={handleStageTouchMove}
          onTouchEnd={handleStageTouchEnd}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          style={{ touchAction: 'none' }}
          className={`overflow-hidden rounded-[16px] border border-white/15 max-h-[68vh] max-w-full flex items-center justify-center select-none ${
            zoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
          }`}
        >
          <m.img
            key={current.id}
            src={current.src}
            alt={current.alt}
            draggable={false}
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom * cropScale})`,
              transformOrigin: cropPct > 0 ? '50% 0%' : '50% 50%',
            }}
            className={`max-h-[68vh] max-w-full object-contain ${
              isDragging ? '' : 'transition-transform duration-200'
            }`}
          />
        </div>

        {photos.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            aria-label="Next image"
            className="absolute right-2 sm:right-4 z-10 p-3 rounded-full bg-[#0A1A3F]/90 border border-[#29B6FF]/45 text-white hover:border-[#29B6FF] press-feedback"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Bottom 2-Line Caption */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="text-center max-w-3xl mx-auto space-y-1"
      >
        <p className="text-xs sm:text-sm text-[#DCE6F7] whitespace-pre-line leading-relaxed">
          {current.caption}
        </p>
        <p className="text-[11px] text-[#B8C4DB]">
          {maxZoom > 2.4
            ? 'Pinch, Double-tap or +/- to Zoom up to 400% • Drag to pan • Swipe or Arrows to browse'
            : 'Use Arrow Keys or Swipe to navigate • Double-tap or +/- to zoom • ESC or Click outside to close'}
        </p>
      </div>
    </m.div>,
    document.body
  );
};
