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
}

interface PhotoLightboxProps {
  photos: LightboxPhoto[];
  activeIndex: number | null;
  onIndexChange: (nextIndex: number) => void;
  onClose: () => void;
}

/**
 * Shared portal photo viewer (renders directly in document.body above navbar z-40).
 * Supports Close button, Back button, browser Back (popstate), ESC key, backdrop click,
 * touch swipe, zoom, counter, and 2-line captions.
 */
export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  photos,
  activeIndex,
  onIndexChange,
  onClose,
}) => {
  const [zoom, setZoom] = useState(1);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const pushedHistoryRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const isOpen = activeIndex !== null && photos.length > 0 && Boolean(photos[activeIndex]);
  const current = isOpen && activeIndex !== null ? photos[activeIndex] : null;

  const handleClose = useCallback(() => {
    setZoom(1);
    onCloseRef.current();
    if (pushedHistoryRef.current) {
      pushedHistoryRef.current = false;
      if (window.history.state?.__ccLightbox) {
        window.history.back();
      }
    }
  }, []);

  const handlePrev = useCallback(() => {
    if (activeIndex === null || photos.length === 0) return;
    setZoom(1);
    onIndexChange((activeIndex - 1 + photos.length) % photos.length);
  }, [activeIndex, photos.length, onIndexChange]);

  const handleNext = useCallback(() => {
    if (activeIndex === null || photos.length === 0) return;
    setZoom(1);
    onIndexChange((activeIndex + 1) % photos.length);
  }, [activeIndex, photos.length, onIndexChange]);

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
        setZoom(1);
        onCloseRef.current();
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('popstate', onPopState);
    };
  }, [isOpen]);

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
        setZoom((z) => Math.min(2.4, Number((z + 0.3).toFixed(2))));
      } else if (e.key === '-') {
        setZoom((z) => Math.max(1, Number((z - 0.3).toFixed(2))));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleClose, handlePrev, handleNext]);

  if (typeof document === 'undefined' || !isOpen || !current || activeIndex === null) {
    return null;
  }

  const cropPct = current.cropBottom ?? 0;
  const cropScale = cropPct > 0 ? 100 / (100 - cropPct) : 1;

  return createPortal(
    <m.div
      key="photo-lightbox"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18, ease: MOTION_EASE }}
      onClick={handleClose}
      onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX === null) return;
        const diff = e.changedTouches[0].clientX - touchStartX;
        if (diff > 50) handlePrev();
        if (diff < -50) handleNext();
        setTouchStartX(null);
      }}
      className="fixed inset-0 z-[80] bg-[#061230]/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6"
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
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.3).toFixed(2))))}
            aria-label="Zoom out"
            className="p-2 rounded-xl border border-white/20 hover:border-[#29B6FF] text-white press-feedback"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold w-11 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.3).toFixed(2))))}
            aria-label="Zoom in"
            className="p-2 rounded-xl border border-white/20 hover:border-[#29B6FF] text-white press-feedback"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close photo viewer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#D8403C] hover:bg-[#c2332f] text-white text-xs font-semibold ml-1 press-feedback"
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
          onClick={(e) => e.stopPropagation()}
          className="overflow-hidden rounded-[16px] border border-white/15 max-h-[68vh] max-w-full flex items-center justify-center"
        >
          <m.img
            key={current.id}
            src={current.src}
            alt={current.alt}
            style={{
              transform: `scale(${zoom * cropScale})`,
              transformOrigin: cropPct > 0 ? '50% 0%' : '50% 50%',
            }}
            className="max-h-[68vh] max-w-full object-contain transition-transform duration-200"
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
          Use Arrow Keys or Swipe to navigate • ESC or Click outside to close
        </p>
      </div>
    </m.div>,
    document.body
  );
};
