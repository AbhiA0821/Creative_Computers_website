import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { m, useInView, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Award, CheckCircle2, MapPin, Maximize2, ShieldCheck } from 'lucide-react';
import { getCeoProfile } from '@/data/ceoProfile';
import { LightboxPhoto, PhotoLightbox } from '@/components/PhotoLightbox';
import { useIsDesktop, useIsTouchDevice, useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE, MOTION_STAGGER, SplitTextReveal, useSmartInView } from '@/motion';

const StatCounterCard: React.FC<{
  target: number;
  prefix?: string;
  suffix?: string;
  label: string;
  active: boolean;
  delay: number;
  reducedMotion: boolean;
}> = ({ target, prefix = '', suffix = '', label, active, delay, reducedMotion }) => {
  const [displayValue, setDisplayValue] = useState(() => (reducedMotion ? target : 0));

  useEffect(() => {
    if (reducedMotion) {
      setDisplayValue(target);
      return;
    }
    if (!active) return;

    let rafId = 0;
    const startFrom = target >= 1900 ? target - 25 : 0;
    const durationMs = 650;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(startFrom + (target - startFrom) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplayValue(target);
      }
    };

    const timerId = window.setTimeout(() => {
      rafId = requestAnimationFrame(step);
    }, Math.round(delay * 1000));

    return () => {
      window.clearTimeout(timerId);
      cancelAnimationFrame(rafId);
    };
  }, [active, delay, reducedMotion, target]);

  return (
    <m.div
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
      animate={active ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: MOTION_DURATION.reveal, delay, ease: MOTION_EASE }}
      className="rounded-2xl border border-white/14 bg-[#0C1F4A]/85 p-4 sm:p-5"
    >
      <p className="font-heading text-2xl sm:text-3xl font-extrabold text-gradient tabular-nums">
        {prefix}
        {displayValue}
        {suffix}
      </p>
      <p className="mt-1 text-xs sm:text-sm text-[#DCE6F7] leading-snug">{label}</p>
    </m.div>
  );
};

export interface CeoSectionProps {
  /** Compact summary variant used on HomePage; full profile + timeline on AboutPage */
  compact?: boolean;
}

export const CeoSection: React.FC<CeoSectionProps> = ({ compact = false }) => {
  const profile = getCeoProfile();
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const isTouch = useIsTouchDevice();

  const sectionRef = useRef<HTMLElement | null>(null);
  const portraitWrapRef = useRef<HTMLDivElement | null>(null);
  const statsRef = useRef<HTMLDivElement | null>(null);
  const highlightsRef = useRef<HTMLUListElement | null>(null);
  const domainsRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<HTMLDivElement | null>(null);

  const [sectionInView, setSectionInView] = useState(true);
  const [imgError, setImgError] = useState(false);
  const [frameDims, setFrameDims] = useState({
    width: profile.portraitWidth,
    height: profile.portraitHeight,
  });
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const rafRef = useRef<number | null>(null);
  const sectionVisible = useSmartInView(sectionRef);
  const portraitVisible = useSmartInView(portraitWrapRef);
  const statsVisible = useSmartInView(statsRef);
  const highlightsVisible = useSmartInView(highlightsRef);
  const domainsVisible = useSmartInView(domainsRef);
  const timelineInView = useInView(timelineRef, { once: true, amount: 0.15 });
  const [timelineFallbackVisible, setTimelineFallbackVisible] = useState(false);

  const { scrollYProgress: timelineScrollProgress } = useScroll({
    target: timelineRef,
    offset: ['start 85%', 'end 65%'],
  });
  const lineScaleY = useTransform(timelineScrollProgress, [0, 1], [0.1, 1]);

  // Pause CSS gradient ring when section scrolls off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setSectionInView(entry.isIntersecting);
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (compact) return;
    const el = timelineRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setTimelineFallbackVisible(true);
    }
  }, [compact]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const canTilt = isDesktop && !isTouch && !reducedMotion;

  const handlePortraitMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      setTilt({
        rotateX: Number((-ny * 6).toFixed(2)), // max ~3 deg
        rotateY: Number((nx * 6).toFixed(2)),
      });
    });
  };

  const handlePortraitMouseLeave = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const stagger = isDesktop ? MOTION_STAGGER.chips : 0.035;
  const timelineVisible = timelineInView || timelineFallbackVisible || reducedMotion;
  const showPortrait = profile.portraitAvailable && !imgError;

  const visibleHighlights = compact ? profile.highlights.slice(0, 3) : profile.highlights;

  const lightboxPhotos: LightboxPhoto[] = profile.photos.map((p) => ({
    id: p.id,
    src: p.src,
    alt: p.alt,
    title: p.title,
    caption: p.caption,
    categoryLabel: 'Leadership',
    cropBottom: p.cropBottom,
  }));

  return (
    <section
      ref={sectionRef}
      id={compact ? 'home-leadership' : 'leadership'}
      data-surface="dark"
      style={{ background: 'linear-gradient(180deg, #061230 0%, #0A1A3F 100%)' }}
      className={`relative overflow-hidden surface-dark text-white ${
        compact ? 'py-10 md:py-14' : 'py-16 sm:py-20 border-b border-white/10'
      }`}
    >
      {/* Soft radial spotlight behind portrait + subtle cyan circuit dots */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-8 w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(41,182,255,0.16)_0%,transparent_70%)]"
      />
      <div aria-hidden="true" className="pointer-events-none hidden sm:block">
        <span className="absolute top-12 left-[14%] w-1.5 h-1.5 rounded-full bg-[#29B6FF]/55" />
        <span className="absolute top-28 right-[18%] w-2 h-2 rounded-full bg-[#29B6FF]/35" />
        <span className="absolute bottom-24 left-[28%] w-1.5 h-1.5 rounded-full bg-[#D8403C]/45" />
        <span className="absolute bottom-14 right-[10%] w-1.5 h-1.5 rounded-full bg-[#29B6FF]/50" />
      </div>

      <div
        className={`site-container relative z-10 ${
          compact ? 'space-y-6' : 'space-y-10 sm:space-y-12'
        }`}
      >
        {/* Shared Header on Full Section; integrated or top header */}
        {!compact && (
          <div className="max-w-2xl">
            <m.p
              initial={{ opacity: 0 }}
              animate={sectionVisible ? { opacity: 1 } : undefined}
              transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE }}
              className="text-xs font-semibold uppercase tracking-[0.14em] text-[#29B6FF] mb-2"
            >
              OUR LEADERSHIP
            </m.p>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight text-white">
              <SplitTextReveal text="Meet Our" delay={0.04} className="inline" />{' '}
              <SplitTextReveal text="CEO" delay={0.12} className="inline text-gradient" />
            </h2>
            <m.span
              aria-hidden="true"
              initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
              animate={sectionVisible ? { scaleX: 1 } : undefined}
              transition={{ duration: MOTION_DURATION.micro, delay: 0.22, ease: MOTION_EASE }}
              style={{ transformOrigin: '0% 50%' }}
              className="mt-3 block h-1 w-14 rounded-full bg-[#D8403C]"
            />
          </div>
        )}

        {/* Main 5 / 7 Grid: Portrait Left, Profile Content Right */}
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 ${
            compact ? 'items-center' : 'items-start'
          }`}
        >
          {/* Left Column: Full-Aspect Portrait Frame + Caption Card Below */}
          <div className="lg:col-span-5" ref={portraitWrapRef}>
            <div className="w-full max-w-[420px] lg:max-w-[460px] mx-auto">
              <div
                onMouseMove={handlePortraitMouseMove}
                onMouseLeave={handlePortraitMouseLeave}
                style={{
                  transform: canTilt
                    ? `perspective(900px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`
                    : undefined,
                  transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="relative"
              >
                {/* Thin Rotating Cyan-to-Red Gradient Ring drawn cleanly around the full photo */}
                <div className="relative p-[3px] rounded-[24px] overflow-hidden shadow-[0_24px_56px_rgba(2,8,23,0.7)]">
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -inset-[45%] bg-[conic-gradient(from_0deg,#29B6FF_0deg,#0B5FB5_120deg,#D8403C_240deg,#29B6FF_360deg)] opacity-90 ${
                      reducedMotion
                        ? ''
                        : `ceo-ring-spin ${sectionInView ? '' : 'ceo-ring-paused'}`
                    }`}
                  />

                  <div
                    style={{ aspectRatio: `${frameDims.width} / ${frameDims.height}` }}
                    className="relative rounded-[21px] overflow-hidden bg-[#061230]"
                  >
                    {showPortrait ? (
                      <m.img
                        src={profile.portrait}
                        alt={`${profile.name} — ${profile.title}`}
                        width={frameDims.width}
                        height={frameDims.height}
                        loading="lazy"
                        decoding="async"
                        ref={(el) => {
                          if (
                            el?.complete &&
                            el.naturalWidth > 0 &&
                            el.naturalHeight > 0 &&
                            (el.naturalWidth !== frameDims.width ||
                              el.naturalHeight !== frameDims.height)
                          ) {
                            setFrameDims({ width: el.naturalWidth, height: el.naturalHeight });
                          }
                        }}
                        onLoad={(e) => {
                          const { naturalWidth, naturalHeight } = e.currentTarget;
                          if (
                            naturalWidth > 0 &&
                            naturalHeight > 0 &&
                            (naturalWidth !== frameDims.width ||
                              naturalHeight !== frameDims.height)
                          ) {
                            setFrameDims({ width: naturalWidth, height: naturalHeight });
                          }
                        }}
                        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
                        animate={portraitVisible ? { opacity: 1, scale: 1 } : undefined}
                        transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
                        onError={() => setImgError(true)}
                        className="w-full h-auto block object-contain object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0B2253] to-[#061230] p-6 text-center">
                        <span className="font-heading text-6xl font-extrabold text-gradient tracking-tight">
                          {profile.monogram}
                        </span>
                        <span className="mt-3 text-xs uppercase tracking-[0.16em] text-[#B8C4DB]">
                          {profile.name}
                        </span>
                      </div>
                    )}

                    {/* Top-right IEA Member chip (clear of face, nothing covers lower banner) */}
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#061230]/90 border border-[#29B6FF]/50 text-xs font-semibold text-[#7FD8FF] shadow-md">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#29B6FF]" aria-hidden="true" />
                      <span>{profile.shortMembershipBadge}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Full-width Navy Glass Caption Card cleanly below the portrait (12px gap) */}
              <div className="mt-3 w-full rounded-2xl bg-[#0C1F4A]/90 border border-white/14 px-5 py-3.5 shadow-[0_12px_32px_rgba(2,8,23,0.45)]">
                <p className="font-heading text-base sm:text-lg font-bold text-white leading-tight">
                  {profile.name}
                </p>
                <p className="text-xs sm:text-sm text-[#7FD8FF] font-medium mt-0.5">
                  {profile.title}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-7 space-y-6">
            {compact && (
              <div>
                <m.p
                  initial={{ opacity: 0 }}
                  animate={sectionVisible ? { opacity: 1 } : undefined}
                  transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE }}
                  className="text-xs font-semibold uppercase tracking-[0.14em] text-[#29B6FF] mb-1.5"
                >
                  OUR LEADERSHIP
                </m.p>
                <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  <SplitTextReveal text="Meet Our" delay={0.04} className="inline" />{' '}
                  <SplitTextReveal text="CEO" delay={0.12} className="inline text-gradient" />
                </h2>
                <m.span
                  aria-hidden="true"
                  initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                  animate={sectionVisible ? { scaleX: 1 } : undefined}
                  transition={{ duration: MOTION_DURATION.micro, delay: 0.22, ease: MOTION_EASE }}
                  style={{ transformOrigin: '0% 50%' }}
                  className="mt-2.5 block h-1 w-14 rounded-full bg-[#D8403C]"
                />
              </div>
            )}

            <div>
              <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#29B6FF] mb-1">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{profile.location}</span>
              </p>
              {compact ? (
                <h3 className="font-heading text-xl sm:text-2xl font-extrabold text-white leading-tight">
                  {profile.name}
                </h3>
              ) : (
                <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                  <SplitTextReveal text={profile.name} delay={0.08} className="inline-block" />
                </h3>
              )}
              <p className="mt-1 text-sm sm:text-base font-medium text-[#7FD8FF]">
                {profile.title}
              </p>
              <p className="mt-0.5 text-xs sm:text-sm text-[#B8C4DB]">{profile.membership}</p>
            </div>

            {/* 3 Animated Stat Cards */}
            <div ref={statsRef} className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {profile.stats.map((stat, idx) => (
                <StatCounterCard
                  key={stat.id}
                  target={stat.target}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                  label={stat.label}
                  active={statsVisible}
                  delay={reducedMotion ? 0 : idx * 0.06}
                  reducedMotion={reducedMotion}
                />
              ))}
            </div>

            {/* Two-sentence intro on full About page only */}
            {!compact && <p className="text-base text-[#DCE6F7] leading-relaxed">{profile.intro}</p>}

            {/* Highlights Checklist (3 key bullets on Home, all 5 on About) */}
            <ul
              ref={highlightsRef}
              className={compact ? 'space-y-2.5' : 'grid grid-cols-1 sm:grid-cols-2 gap-3'}
            >
              {visibleHighlights.map((item, idx) => (
                <m.li
                  key={item}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  animate={highlightsVisible ? { opacity: 1, y: 0 } : undefined}
                  transition={{
                    duration: MOTION_DURATION.micro,
                    delay: reducedMotion ? 0 : idx * stagger,
                    ease: MOTION_EASE,
                  }}
                  className="flex items-start gap-2.5 text-sm sm:text-[15px] text-[#DCE6F7]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#29B6FF] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </m.li>
              ))}
            </ul>

            {compact ? (
              <div className="pt-1">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-6 py-3 btn-primary-red text-sm font-semibold press-feedback"
                >
                  <span>Read Full Profile</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <>
                {/* Domains Chips */}
                <div ref={domainsRef} className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#B8C4DB]">
                    {profile.domainsLabel}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {profile.domains.map((domain, idx) => (
                      <m.span
                        key={domain}
                        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                        animate={domainsVisible ? { opacity: 1, y: 0 } : undefined}
                        transition={{
                          duration: MOTION_DURATION.micro,
                          delay: reducedMotion ? 0 : idx * stagger,
                          ease: MOTION_EASE,
                        }}
                        style={{
                          backgroundColor: 'var(--surface-chip-bg)',
                          borderColor: 'var(--surface-chip-border)',
                          color: 'var(--surface-chip-text)',
                        }}
                        className="px-3.5 py-1.5 rounded-full border text-xs sm:text-sm font-medium"
                      >
                        {domain}
                      </m.span>
                    ))}
                  </div>
                </div>

                {/* Career Timeline Vertical Stepper */}
                <div className="pt-2 space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#29B6FF]">
                    Career &amp; Academic Milestones
                  </p>

                  <div ref={timelineRef} className="relative pl-6 space-y-5">
                    <div
                      aria-hidden="true"
                      className="absolute left-[7px] top-1.5 bottom-1.5 w-[2px] bg-white/15 rounded-full"
                    />

                    {!reducedMotion ? (
                      <m.div
                        aria-hidden="true"
                        style={{ scaleY: lineScaleY, transformOrigin: '50% 0%' }}
                        className="absolute left-[7px] top-1.5 bottom-1.5 w-[2px] bg-gradient-to-b from-[#29B6FF] to-[#D8403C] rounded-full"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="absolute left-[7px] top-1.5 bottom-1.5 w-[2px] bg-gradient-to-b from-[#29B6FF] to-[#D8403C] rounded-full"
                      />
                    )}

                    {profile.timeline.map((step, idx) => (
                      <m.div
                        key={`${step.period}-${step.title}`}
                        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                        animate={timelineVisible ? { opacity: 1, y: 0 } : undefined}
                        transition={{
                          duration: MOTION_DURATION.micro,
                          delay: reducedMotion ? 0 : idx * 0.08,
                          ease: MOTION_EASE,
                        }}
                        className="relative"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute -left-6 top-1.5 w-4 h-4 rounded-full bg-[#061230] border-2 border-[#29B6FF] flex items-center justify-center"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#29B6FF]" />
                          {timelineVisible && !reducedMotion && (
                            <m.span
                              initial={{ scale: 0.8, opacity: 0.85 }}
                              animate={{ scale: 2.1, opacity: 0 }}
                              transition={{
                                duration: 0.8,
                                delay: idx * 0.14 + 0.15,
                                ease: MOTION_EASE,
                              }}
                              className="absolute inset-0 rounded-full border border-[#29B6FF]"
                            />
                          )}
                        </span>

                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                          <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#7FD8FF] bg-[#0B3A7A]/70 border border-[#29B6FF]/35 px-2 py-0.5 rounded-md">
                            {step.period}
                          </span>
                          <span className="font-heading text-sm sm:text-base font-bold text-white">
                            {step.title}
                          </span>
                        </div>
                        <p className="mt-1 text-xs sm:text-sm text-[#B8C4DB]">{step.detail}</p>
                      </m.div>
                    ))}
                  </div>
                </div>

                {/* Quick CTA to Awards & Certifications Gallery */}
                <div className="pt-1">
                  <Link
                    to="/gallery?section=awards"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/16 border border-[#29B6FF]/40 text-sm font-semibold text-white transition-colors"
                  >
                    <Award className="w-4 h-4 text-[#29B6FF]" aria-hidden="true" />
                    <span>View Awards &amp; Certifications</span>
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Moments & Recognition Strip (About page only, hidden if no extra CEO photos exist) */}
        {!compact && profile.photos.length > 0 && (
          <div className="pt-6 border-t border-white/10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#29B6FF]">
                  Highlights
                </p>
                <h3 className="font-heading text-xl sm:text-2xl font-bold text-white mt-0.5">
                  Moments &amp; Recognition
                </h3>
              </div>

              <Link
                to="/gallery?section=awards"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#C6332F] hover:bg-[#ad2b27] text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                <Award className="w-4 h-4" aria-hidden="true" />
                <span>View Awards &amp; Certifications</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {profile.photos.map((photo, idx) => (
                <figure
                  key={photo.id}
                  onClick={() => setLightboxIndex(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setLightboxIndex(idx);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`Open photo: ${photo.title}`}
                  className="group cursor-pointer rounded-2xl overflow-hidden border border-white/14 bg-[#0C1F4A] focus-visible:ring-2 focus-visible:ring-[#29B6FF]"
                >
                  <div className="relative aspect-[3/2] overflow-hidden bg-[#061230]">
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-[50%_20%] transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-[#061230]/85 border border-[#29B6FF]/40 text-[#29B6FF] opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <figcaption className="p-4 space-y-1">
                    <p className="font-heading text-sm font-bold text-white line-clamp-1">
                      {photo.title}
                    </p>
                    <p className="text-xs text-[#DCE6F7] whitespace-pre-line line-clamp-2 leading-relaxed">
                      {photo.caption}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}
      </div>

      {!compact && lightboxPhotos.length > 0 && (
        <PhotoLightbox
          photos={lightboxPhotos}
          activeIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onIndexChange={setLightboxIndex}
        />
      )}
    </section>
  );
};
