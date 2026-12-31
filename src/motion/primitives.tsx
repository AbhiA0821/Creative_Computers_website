import React, { useEffect, useRef, useState } from 'react';
import { m, useInView, useScroll, useSpring, useTransform } from 'framer-motion';
import { useIsDesktop, useIsTouchDevice, useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE, MOTION_STAGGER, VIEWPORT_CONFIG } from './tokens';

/**
 * Ensures elements that mount already inside the viewport reveal immediately
 * and never remain hidden because of a negative viewport margin.
 */
export function useSmartInView(ref: React.RefObject<Element | null>) {
  const inView = useInView(ref, VIEWPORT_CONFIG);
  const [alreadyVisible, setAlreadyVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setAlreadyVisible(true);
    }
  }, [ref]);

  return inView || alreadyVisible;
}

interface RevealBoxProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
}

export const RevealBox: React.FC<RevealBoxProps> = ({
  children,
  className = '',
  delay = 0,
  distance = 20,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const active = useSmartInView(ref);

  return (
    <m.div
      ref={ref}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: isDesktop ? distance : Math.min(distance, 14) }}
      animate={active ? { opacity: 1, y: 0 } : undefined}
      transition={{
        duration: isDesktop ? MOTION_DURATION.reveal : MOTION_DURATION.micro,
        delay: isDesktop ? delay : Math.min(delay, 0.12),
        ease: MOTION_EASE,
      }}
      className={className}
    >
      {children}
    </m.div>
  );
};

interface SplitTextRevealProps {
  text: string;
  className?: string;
  delay?: number;
  wordStagger?: number;
  duration?: number;
  immediate?: boolean;
}

/**
 * Splits text into words and reveals them with a staggered mask-up animation.
 * Under prefers-reduced-motion, fades cleanly without vertical movement.
 */
export const SplitTextReveal: React.FC<SplitTextRevealProps> = ({
  text,
  className = '',
  delay = 0,
  wordStagger = MOTION_STAGGER.words,
  duration = MOTION_DURATION.reveal,
  immediate = false,
}) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const inView = useSmartInView(ref);
  const active = immediate || inView;
  const words = text.trim().split(/\s+/);

  const effectiveStagger = isDesktop ? wordStagger : Math.min(wordStagger, 0.03);
  const effectiveDuration = isDesktop ? duration : Math.min(duration, 0.52);
  const totalAnimMs = Math.round((delay + effectiveDuration + words.length * effectiveStagger) * 1000) + 180;
  const [settled, setSettled] = useState(false);

  // Guarantee text always settles to static opacity 1, transform none, zero will-change
  useEffect(() => {
    if (!active || settled) return;
    const t = window.setTimeout(() => setSettled(true), reducedMotion ? 120 : totalAnimMs);
    return () => window.clearTimeout(t);
  }, [active, settled, reducedMotion, totalAnimMs]);

  if (reducedMotion || settled) {
    return (
      <span ref={ref} className={`inline-block ${className}`}>
        {text}
      </span>
    );
  }

  const hasGradientClass =
    className.includes('text-gradient') ||
    className.includes('gradient-text-cyan') ||
    className.includes('gradient-text-hero');
  const outerClass = hasGradientClass
    ? className.replace(/\b(text-gradient|gradient-text-(cyan|hero))\b/g, '').trim()
    : className;
  const wordGradientClass = hasGradientClass ? 'text-gradient' : '';

  return (
    <span ref={ref} className={`${outerClass ? `${outerClass} ` : 'inline '}`}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em]"
        >
          <m.span
            initial={{ opacity: 0, y: '105%' }}
            animate={active ? { opacity: 1, y: '0%' } : undefined}
            onAnimationComplete={() => {
              if (idx === words.length - 1) setSettled(true);
            }}
            transition={{
              duration: effectiveDuration,
              delay: delay + idx * effectiveStagger,
              ease: MOTION_EASE,
            }}
            className={`inline-block ${wordGradientClass}`}
          >
            {word}
          </m.span>
          {idx < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </span>
  );
};

interface ClipImageRevealProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  imgClassName?: string;
  parallax?: boolean;
  loading?: 'eager' | 'lazy';
}

/**
 * Clip-path reveal + slow scale-down (1.08 -> 1) with optional mild desktop-only parallax.
 */
export const ClipImageReveal: React.FC<ClipImageRevealProps> = ({
  src,
  alt,
  width,
  height,
  className = '',
  imgClassName = '',
  parallax = false,
  loading = 'lazy',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const isTouch = useIsTouchDevice();
  const active = useSmartInView(containerRef);
  const enableParallax = parallax && isDesktop && !isTouch && !reducedMotion;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], enableParallax ? [-14, 14] : [0, 0]);

  return (
    <m.div
      ref={containerRef}
      initial={
        reducedMotion
          ? { opacity: 0 }
          : { opacity: 0, clipPath: 'inset(8% 0% 8% 0% round 16px)' }
      }
      animate={
        active
          ? reducedMotion
            ? { opacity: 1 }
            : { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 16px)' }
          : undefined
      }
      transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
      className={`overflow-hidden ${className}`}
    >
      <m.div
        style={enableParallax ? { y: parallaxY } : undefined}
        initial={reducedMotion ? undefined : { scale: 1.08 }}
        animate={active && !reducedMotion ? { scale: 1 } : undefined}
        transition={{ duration: MOTION_DURATION.hero, ease: MOTION_EASE }}
        className="w-full h-full"
      >
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={loading}
          decoding="async"
          className={imgClassName}
        />
      </m.div>
    </m.div>
  );
};

/**
 * Scroll progress bar tied to scroll position via useScroll + useSpring (GPU scaleX).
 */
export const ScrollProgressBar: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <m.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className={`h-[2.5px] w-full bg-gradient-to-r from-[#29B6FF] via-[#0B5FB5] to-[#D8403C] will-change-transform ${className}`}
    />
  );
};

/**
 * Subtle cursor glow that follows the mouse on desktop fine-pointer devices only.
 * Uses rAF + direct transform updates to avoid React re-renders.
 */
export const CursorGlow: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const isTouch = useIsTouchDevice();
  const glowRef = useRef<HTMLDivElement | null>(null);
  const [finePointer, setFinePointer] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reducedMotion || !isDesktop || isTouch || !finePointer) return;
    const el = glowRef.current;
    if (!el) return;

    let rafId = 0;
    let targetX = -999;
    let targetY = -999;
    let currentX = -999;
    let currentY = -999;
    let active = false;

    const tick = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      el.style.transform = `translate3d(${currentX - 180}px, ${currentY - 180}px, 0)`;
      if (active && (Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5)) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!active) {
        active = true;
        currentX = targetX;
        currentY = targetY;
        el.style.opacity = '1';
      }
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onLeave = () => {
      active = false;
      el.style.opacity = '0';
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [reducedMotion, isDesktop, isTouch, finePointer]);

  if (reducedMotion || !isDesktop || isTouch || !finePointer) return null;

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      style={{
        opacity: 0,
        background:
          'radial-gradient(circle, rgba(41,182,255,0.11) 0%, rgba(11,95,181,0.05) 42%, transparent 72%)',
      }}
      className="pointer-events-none fixed top-0 left-0 w-[360px] h-[360px] rounded-full z-[5] transition-opacity duration-300"
    />
  );
};
