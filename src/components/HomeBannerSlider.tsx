import React, { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  HOME_BANNERS,
  HomeBannerSlide,
  validateHomeBannerDimensions,
  validateHomeBannerFileSizes,
} from '@/data/homeBanners';
import { useBannerCarousel } from '@/hooks/useBannerCarousel';
import { useIsDesktop, useIsTouchDevice, useReducedMotion } from '@/hooks/useReducedMotion';

const AUTO_ADVANCE_MS = 3000;
const SLIDE_TRANSITION_MS = 700;

function isExternalUrl(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

const SlideContent: React.FC<{
  slide: HomeBannerSlide;
  isDesktop: boolean;
  isPrimaryFirstSlide: boolean;
  isInteractive: boolean;
  suppressClickRef: React.MutableRefObject<boolean>;
}> = ({ slide, isDesktop, isPrimaryFirstSlide, isInteractive, suppressClickRef }) => {
  const src = !isDesktop && slide.mobileImage ? slide.mobileImage : slide.image;

  const imgEl = (
    <img
      src={src}
      alt={slide.alt}
      width={2048}
      height={768}
      loading={isPrimaryFirstSlide ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      onLoad={(e) => {
        validateHomeBannerDimensions(
          slide,
          e.currentTarget.naturalWidth,
          e.currentTarget.naturalHeight,
          !isDesktop
        );
      }}
      {...(isPrimaryFirstSlide ? ({ fetchpriority: 'high' } as Record<string, string>) : {})}
      className="w-full h-full object-contain object-center select-none pointer-events-none"
    />
  );

  if (!slide.href) return imgEl;

  const onLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      suppressClickRef.current = false;
    }
  };

  if (isExternalUrl(slide.href)) {
    return (
      <a
        href={slide.href}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={isInteractive ? 0 : -1}
        onClick={onLinkClick}
        className="block w-full h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#29B6FF]"
      >
        {imgEl}
      </a>
    );
  }

  return (
    <Link
      to={slide.href}
      tabIndex={isInteractive ? 0 : -1}
      onClick={onLinkClick}
      className="block w-full h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#29B6FF]"
    >
      {imgEl}
    </Link>
  );
};

export const HomeBannerSlider: React.FC = () => {
  const slides = HOME_BANNERS;
  const slideCount = slides.length;

  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const isTouch = useIsTouchDevice();
  const regionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => validateHomeBannerFileSizes(slides), [slides]);

  const slideImageUrls = useMemo(
    () =>
      slides.map((s) => (!isDesktop && s.mobileImage ? s.mobileImage : s.image)),
    [slides, isDesktop]
  );

  const {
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
    handleTransitionEnd,
    handleKeyDown,
    startDrag,
    moveDrag,
    endDrag,
  } = useBannerCarousel({
    slideCount,
    slideImageUrls,
    autoAdvanceMs: AUTO_ADVANCE_MS,
    transitionMs: SLIDE_TRANSITION_MS,
    reducedMotion,
    containerRef: regionRef,
  });

  if (slideCount === 0) return null;

  const hasMobileImages = slides.every((s) => Boolean(s.mobileImage));
  const aspectClasses = hasMobileImages
    ? 'aspect-square md:aspect-[5/2]'
    : 'aspect-[5/2]';

  const trackSlides: Array<{
    slide: HomeBannerSlide;
    key: string;
    isClone: boolean;
    realIdx: number;
  }> = hasLoop
    ? [
        {
          slide: slides[slideCount - 1],
          key: `clone-last-${slides[slideCount - 1].id}`,
          isClone: true,
          realIdx: slideCount - 1,
        },
        ...slides.map((s, idx) => ({
          slide: s,
          key: s.id,
          isClone: false,
          realIdx: idx,
        })),
        {
          slide: slides[0],
          key: `clone-first-${slides[0].id}`,
          isClone: true,
          realIdx: 0,
        },
      ]
    : [{ slide: slides[0], key: slides[0].id, isClone: false, realIdx: 0 }];

  const arrowVisibilityClass = isTouch
    ? 'opacity-100'
    : 'opacity-90 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 focus-visible:opacity-100';

  return (
    <section data-surface="dark" className="bg-[#061230] py-6">
      <div className="w-full max-w-[1440px] mx-auto px-0 md:px-8 xl:px-12">
        <div
          ref={regionRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Featured banners"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onMouseLeave={(e) => endDrag(e.clientX)}
          onMouseDown={(e) => {
            if (e.button === 0) startDrag(e.clientX, e.clientY);
          }}
          onMouseMove={(e) => moveDrag(e.clientX, e.clientY)}
          onMouseUp={(e) => endDrag(e.clientX)}
          onTouchStart={(e) => {
            if (e.touches[0]) startDrag(e.touches[0].clientX, e.touches[0].clientY);
          }}
          onTouchMove={(e) => {
            if (e.touches[0]) moveDrag(e.touches[0].clientX, e.touches[0].clientY);
          }}
          onTouchEnd={(e) => {
            if (e.changedTouches[0]) endDrag(e.changedTouches[0].clientX);
          }}
          style={{ touchAction: 'pan-y' }}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#061230] md:rounded-[16px]"
        >
          <div
            data-banner-frame="true"
            className={`group relative w-full ${aspectClasses} overflow-hidden border-y md:border border-[#29B6FF]/25 md:rounded-[16px] bg-[#061230] shadow-[0_14px_38px_rgba(2,8,23,0.45)]`}
          >
            {/* Slides Track: cross-fade under reduced-motion, CSS transform left slide otherwise */}
            {reducedMotion ? (
              <div className="relative w-full h-full">
                {slides.map((slide, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <div
                      key={slide.id}
                      role="group"
                      aria-roledescription="slide"
                      aria-label={`Slide ${idx + 1} of ${slideCount}`}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 w-full h-full transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                      }`}
                    >
                      <SlideContent
                        slide={slide}
                        isDesktop={isDesktop}
                        isPrimaryFirstSlide={idx === 0}
                        isInteractive={isActive}
                        suppressClickRef={suppressClickRef}
                      />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                onTransitionEnd={(e) => {
                  if (e.target === e.currentTarget && e.propertyName === 'transform') {
                    handleTransitionEnd();
                  }
                }}
                style={{
                  transform: `translate3d(calc(-${trackIndex * 100}% + ${dragOffsetPx}px), 0, 0)`,
                  transition: isTransitioning
                    ? `transform ${SLIDE_TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
                    : 'none',
                }}
                className="absolute inset-0 flex will-change-transform"
              >
                {trackSlides.map(({ slide, key, isClone, realIdx }, trackPos) => {
                  const isActiveReal = !isClone && realIdx === activeIndex;
                  return (
                    <div
                      key={key}
                      role={isClone ? undefined : 'group'}
                      aria-roledescription={isClone ? undefined : 'slide'}
                      aria-label={isClone ? undefined : `Slide ${realIdx + 1} of ${slideCount}`}
                      aria-hidden={!isActiveReal}
                      className="w-full h-full shrink-0 relative"
                    >
                      <SlideContent
                        slide={slide}
                        isDesktop={isDesktop}
                        isPrimaryFirstSlide={!isClone && trackPos === 1}
                        isInteractive={isActiveReal}
                        suppressClickRef={suppressClickRef}
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {hasLoop && (
              <>
                {/* Previous Arrow (48px hit area) */}
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous slide"
                  className={`absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-[#061230]/75 hover:bg-[#0B5FB5] border border-white/25 text-white flex items-center justify-center shadow-lg transition-[opacity,background-color,transform] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF] press-feedback ${arrowVisibilityClass}`}
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>

                {/* Next Arrow (48px hit area) */}
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next slide"
                  className={`absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-[#061230]/75 hover:bg-[#0B5FB5] border border-white/25 text-white flex items-center justify-center shadow-lg transition-[opacity,background-color,transform] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF] press-feedback ${arrowVisibilityClass}`}
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>

                {/* Thin 3-second progress line */}
                {!reducedMotion && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] z-20 bg-white/15"
                  >
                    <span
                      key={activeIndex}
                      style={{
                        animation: `bannerProgressFill ${AUTO_ADVANCE_MS}ms linear forwards`,
                        animationPlayState: isAutoPlaying ? 'running' : 'paused',
                        transformOrigin: '0% 50%',
                      }}
                      className="block h-full w-full bg-gradient-to-r from-[#29B6FF] via-[#0B5FB5] to-[#D8403C]"
                    />
                  </div>
                )}
              </>
            )}
          </div>

          {/* Pagination Dots cleanly below the image so banner artwork/phone numbers are never covered */}
          {hasLoop && (
            <div className="mt-3 flex items-center justify-center">
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0B1F4D]/90 border border-white/15 shadow-md"
                role="group"
                aria-label="Slide pagination"
              >
                {slides.map((slide, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => goTo(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={`h-2.5 rounded-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF] ${
                        isActive
                          ? 'w-7 bg-[#29B6FF]'
                          : 'w-2.5 bg-white/55 hover:bg-white/85'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
