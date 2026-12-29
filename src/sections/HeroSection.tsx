import React, { Component, Suspense, useEffect, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AiChipBadge } from '@/components/AiChipBadge';
import {
  DesktopHeroAffiliationBadge,
  MobileHeroAffiliationBadge,
} from '@/components/AffiliationBadge';
import { MagneticButton } from '@/components/MagneticButton';
import { scrollToTargetId } from '@/components/ScrollManager';
import {
  useCanRender3D,
  useIsDesktop,
  useIsTouchDevice,
  useReducedMotion,
} from '@/hooks/useReducedMotion';
import { FOUNDED_YEAR, getYearsOfExperience, siteConfig } from '@/config/siteConfig';
import { MOTION_DURATION, MOTION_EASE, SplitTextReveal } from '@/motion';

const heroScenePromise = import('@/components/HeroScene3D');
const HeroScene3D = React.lazy(() => heroScenePromise);

const FLOATING_CHIPS = [
  { label: 'CAD', pos: 'top-2.5 left-2.5 sm:top-4 sm:left-4', delay: '0s' },
  { label: 'CAM', pos: 'top-2.5 right-2.5 sm:top-4 sm:right-4', delay: '1.3s' },
  { label: 'CNC', pos: 'bottom-2.5 left-2.5 sm:bottom-4 sm:left-4', delay: '2.6s' },
  { label: 'AI', pos: 'bottom-2.5 right-2.5 sm:bottom-4 sm:right-4', delay: '3.9s' },
];

class HeroSceneErrorBoundary extends Component<
  { children: React.ReactNode; onError: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

const COMPANY_WORDS = ['CREATIVE', 'COMPUTERS'] as const;

/**
 * Appearing letter-by-letter company name reveal (< 1.2s total) with a thin red underline
 * and instant display under prefers-reduced-motion. Collapses to plain crisp text once settled.
 */
const CompanyBrandHeading: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const [settled, setSettled] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion || settled) return;
    const t = window.setTimeout(() => setSettled(true), 1150);
    return () => window.clearTimeout(t);
  }, [reducedMotion, settled]);

  let charCounter = 0;

  return (
    <div className="space-y-1.5">
      <div className="inline-block max-w-full space-y-1.5">
        <h1
          aria-label="CREATIVE COMPUTERS"
          className="font-heading font-extrabold tracking-tight text-white text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[0.98]"
        >
          {reducedMotion || settled ? (
            <span>CREATIVE COMPUTERS</span>
          ) : (
            <span aria-hidden="true" className="inline-flex flex-wrap gap-x-[0.28em] gap-y-0.5">
              {COMPANY_WORDS.map((word) => (
                <span key={word} className="inline-block whitespace-nowrap">
                  {word.split('').map((ch) => {
                    const idx = charCounter++;
                    return (
                      <m.span
                        key={`${word}-${idx}`}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.45,
                          delay: idx * 0.036,
                          ease: MOTION_EASE,
                        }}
                        className="inline-block"
                      >
                        {ch}
                      </m.span>
                    );
                  })}
                </span>
              ))}
            </span>
          )}
        </h1>

        <m.div
          initial={reducedMotion ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0.9 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{
            duration: reducedMotion ? 0 : 0.42,
            delay: reducedMotion ? 0 : 0.56,
            ease: MOTION_EASE,
          }}
          style={{ transformOrigin: '0% 50%' }}
          className="h-[3px] w-full rounded-full bg-[#D8403C]"
          aria-hidden="true"
        />
      </div>

      <m.p
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reducedMotion ? 0 : 0.36,
          delay: reducedMotion ? 0 : 0.68,
          ease: MOTION_EASE,
        }}
        className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[#B8C4DB]"
      >
        Training &amp; Placement - Ichalkaranji
      </m.p>
    </div>
  );
};

export const HeroSection: React.FC = () => {
  const canRender3D = useCanRender3D();
  const isDesktop = useIsDesktop();
  const isTouch = useIsTouchDevice();
  const reducedMotion = useReducedMotion();
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [sceneReady, setSceneReady] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [sceneTimedOut, setSceneTimedOut] = useState(false);
  const [isHeroInView, setIsHeroInView] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );
  const sectionRef = useRef<HTMLElement | null>(null);
  const years = getYearsOfExperience();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          setIsHeroInView(entries[0].isIntersecting);
        }
      },
      { threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion || isTouch) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 16;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 16;
    setParallax({ x: nx, y: ny });
  };

  const scrollToCourses = () => {
    scrollToTargetId('courses', reducedMotion ? 'auto' : 'smooth', true);
  };

  const show3DScene = canRender3D && !sceneFailed && !sceneTimedOut;
  const is3DPaused = !isHeroInView || isTabHidden;

  useEffect(() => {
    if (!canRender3D || sceneReady || sceneFailed || sceneTimedOut) return;
    const timer = window.setTimeout(() => {
      setSceneTimedOut(true);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [canRender3D, sceneReady, sceneFailed, sceneTimedOut]);

  return (
    <section
      ref={sectionRef}
      data-surface="dark"
      onMouseMove={handleMouseMove}
      className="relative min-h-[80svh] lg:min-h-[min(80svh,640px)] pt-24 pb-8 lg:pt-24 lg:pb-10 flex items-center overflow-hidden hero-gradient-bg surface-dark text-white"
    >
      {/* Subtle 3.5% film-grain noise overlay (desktop only via CSS) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 film-grain" />

      {/* Reduced orbs on mobile; full 3-orb ambient glow on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -left-20 w-56 h-56 md:w-[440px] md:h-[440px] md:-top-28 md:-left-24 rounded-full bg-[#29B6FF]/20 md:bg-[#29B6FF]/25 blur-2xl md:blur-[130px] animate-orb-slow"
      />
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute top-1/3 right-1/4 w-[460px] h-[460px] rounded-full bg-[#0B5FB5]/35 blur-[150px] animate-orb-reverse"
      />
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute bottom-10 left-1/4 w-[280px] h-[280px] rounded-full bg-[#D8403C]/15 blur-[120px]"
      />

      <div className="site-container w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center lg:items-start relative z-10">
        {/* Left Column — Company H1 + < 1.2s reveal + H2 + CTAs sized cleanly above fold */}
        <div className="lg:col-span-7 lg:pt-3 space-y-2.5 sm:space-y-3">
          <m.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: MOTION_DURATION.micro, delay: 0.04, ease: MOTION_EASE }}
          >
            <AiChipBadge label={`Since ${FOUNDED_YEAR} • ${years}+ Years of Experience`} />
          </m.div>

          <CompanyBrandHeading reducedMotion={reducedMotion} />

          <div>
            <h2 className="font-heading font-extrabold text-white text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.06]">
              <SplitTextReveal
                text="Now Learn with"
                delay={0.22}
                wordStagger={0.045}
                duration={0.42}
                immediate
                className="block"
              />
              <SplitTextReveal
                text="Advanced AI Technology"
                delay={0.36}
                wordStagger={0.045}
                duration={0.45}
                immediate
                className="block text-gradient"
              />
            </h2>

            <m.p
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATION.micro, delay: 0.54, ease: MOTION_EASE }}
              className="mt-1.5 text-base sm:text-lg font-semibold text-[#29B6FF]"
            >
              {siteConfig.brand.primaryTagline}
            </m.p>
          </div>

          <m.p
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: MOTION_DURATION.micro, delay: 0.62, ease: MOTION_EASE }}
            className="text-sm sm:text-base text-[#DCE6F7] leading-snug sm:leading-relaxed max-w-[60ch]"
          >
            <strong className="text-white font-semibold">Global Technology for Innovative Engineers</strong>{' '}
            — hands-on training in CAD, CAM, CAE, CNC/VMC and AI-assisted smart manufacturing.
          </m.p>

          <m.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: MOTION_DURATION.micro, delay: 0.72, ease: MOTION_EASE }}
            className="flex flex-wrap items-center gap-3.5 pt-0.5"
          >
            <MagneticButton
              type="button"
              onClick={scrollToCourses}
              className="inline-flex items-center gap-2.5 px-6 py-3 btn-primary-red text-sm sm:text-base font-semibold"
            >
              <span>Explore Courses</span>
              <ChevronDown className="w-4 h-4" />
            </MagneticButton>

            <Link
              to="/enquiry"
              className="inline-flex items-center gap-2.5 px-6 py-3 btn-secondary-cyan text-sm sm:text-base font-semibold press-feedback"
            >
              <span>Enquire Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </m.div>

          {/* Below 1024px: compact one-row affiliation badge directly under hero buttons */}
          <MobileHeroAffiliationBadge reducedMotion={reducedMotion} />
        </div>

        {/* Right Column — Desktop corner affiliation badge + Live 3D Gear Showcase */}
        <div className="lg:col-span-5 flex flex-col items-end gap-3.5 relative">
          <DesktopHeroAffiliationBadge
            reducedMotion={reducedMotion}
            isPaused={is3DPaused}
          />

          <div className="w-full lg:max-w-[490px] xl:max-w-[500px] relative">
            {/* Radial spotlight behind 3D gear showcase (desktop only blur) */}
            <div
              aria-hidden="true"
              className="hidden md:block pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(41,182,255,0.28)_0%,rgba(11,95,181,0.12)_45%,transparent_72%)] blur-2xl"
            />

          <div
            style={{
              background: 'radial-gradient(circle at 50% 50%, #0B1220 0%, #02050C 100%)',
              transform:
                reducedMotion || isTouch
                  ? undefined
                  : `translate3d(${parallax.x * 0.45}px, ${parallax.y * 0.45}px, 0)`,
              transition: 'transform 0.25s ease-out',
            }}
            className="relative rounded-[20px] overflow-hidden aspect-[16/11] flex items-center justify-center border border-[rgba(255,255,255,0.12)] shadow-[0_24px_60px_rgba(2,5,12,0.82)]"
          >
            {/* Pre-rendered 3D Scene Poster: painted immediately, kept visible until first WebGL frame renders */}
            <img
              data-hero-poster="true"
              src="/assets/site/hero-scene-poster.webp"
              srcSet="/assets/site/hero-scene-poster-mobile.webp 600w, /assets/site/hero-scene-poster.webp 1200w"
              sizes="(max-width: 1023px) 100vw, 50vw"
              alt="Creative Computers 3D CAD/CAM & CNC gear showcase"
              width={1200}
              height={825}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className={`w-full h-full object-cover transition-opacity duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                show3DScene && sceneReady
                  ? 'opacity-0 pointer-events-none'
                  : `opacity-100 ${!show3DScene && !reducedMotion ? 'animate-poster-float' : ''}`
              }`}
            />

            {show3DScene && (
              <HeroSceneErrorBoundary onError={() => setSceneFailed(true)}>
                <Suspense fallback={null}>
                  <div
                    className={`absolute inset-0 w-full h-full transition-opacity duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      sceneReady ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    <HeroScene3D
                      isMobile={!isDesktop}
                      isTouch={isTouch}
                      reducedMotion={reducedMotion}
                      isPaused={is3DPaused}
                      onReady={() => setSceneReady(true)}
                      onError={() => setSceneFailed(true)}
                    />
                  </div>
                </Suspense>
              </HeroSceneErrorBoundary>
            )}

            {/* Floating glass chips with slow drift */}
            {FLOATING_CHIPS.map((chip) => (
              <div
                key={chip.label}
                style={{ animationDelay: chip.delay }}
                className={`pointer-events-none z-20 absolute ${chip.pos} animate-drift px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-[#050A14]/90 border border-[#29B6FF]/55 text-[11px] sm:text-xs font-semibold text-white shadow-lg`}
              >
                {chip.label}
              </div>
            ))}
          </div>
          </div>
        </div>
      </div>
    </section>
  );
};
