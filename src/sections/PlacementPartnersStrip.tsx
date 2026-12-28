import React, { useEffect, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { ArrowRight, Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionHeading } from '@/components/SectionHeading';
import { STUDENTS_PLACED, getYearsOfExperience } from '@/config/siteConfig';
import { COURSES } from '@/data/courses';
import { PAST_WORKSHOPS } from '@/data/pastWorkshops';
import {
  PARTNER_SECTION_META,
  PLACEMENT_PARTNERS_INTRO,
  getMajorPreviewPartners,
  getPartnerSectionCounts,
  getPartnerSummaryStats,
} from '@/data/placementPartners';
import { useIsDesktop, useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE, MOTION_STAGGER } from '@/motion';

function useRevealInViewport(ref: React.RefObject<Element | null>, reducedMotion: boolean): boolean {
  const [visible, setVisible] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const checkVisible = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 40 && rect.bottom > -40) {
        setVisible(true);
        return true;
      }
      return false;
    };

    if (checkVisible()) return;

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setVisible(true);
            io?.disconnect();
          }
        },
        { threshold: 0.01, rootMargin: '40px 0px' }
      );
      io.observe(el);
    }

    const onScroll = () => {
      if (checkVisible()) {
        window.removeEventListener('scroll', onScroll);
        io?.disconnect();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      io?.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [ref, reducedMotion]);

  return visible;
}

const StatCountUpValue: React.FC<{
  target: number;
  suffix?: string;
  active: boolean;
  delay: number;
  reducedMotion: boolean;
}> = ({ target, suffix = '+', active, delay, reducedMotion }) => {
  const [value, setValue] = useState(() => (reducedMotion ? target : 0));

  useEffect(() => {
    if (reducedMotion) {
      setValue(target);
      return;
    }
    if (!active) return;

    let rafId = 0;
    const durationMs = 600;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setValue(target);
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
    <span className="tabular-nums">
      {value}
      {suffix}
    </span>
  );
};

export const PlacementPartnersStrip: React.FC = () => {
  const counts = getPartnerSectionCounts();
  const partnerStats = getPartnerSummaryStats();
  const majorPreview = getMajorPreviewPartners(10);
  const yearsExperience = getYearsOfExperience();

  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const statsRef = useRef<HTMLDivElement | null>(null);
  const statsVisible = useRevealInViewport(statsRef, reducedMotion);
  const chipsRef = useRef<HTMLDivElement | null>(null);
  const chipsVisible = useRevealInViewport(chipsRef, reducedMotion);
  const stagger = isDesktop ? MOTION_STAGGER.chips : 0.025;

  const trimmedPlaced = STUDENTS_PLACED.trim();
  const numericPlaced = Number(trimmedPlaced);
  const hasPlacedMetric = trimmedPlaced.length > 0;

  const statItems: Array<{
    label: string;
    numericTarget?: number;
    suffix?: string;
    rawDisplay?: string;
  }> = [
    { label: 'Placement Partners', numericTarget: partnerStats.totalUnique },
    { label: 'Towns and Cities Covered', numericTarget: 25 },
    { label: 'Years of Experience', numericTarget: yearsExperience, suffix: '+' },
    { label: 'Workshops Conducted', numericTarget: PAST_WORKSHOPS.length },
    { label: 'Courses Offered', numericTarget: COURSES.length },
  ];

  if (hasPlacedMetric) {
    if (Number.isFinite(numericPlaced) && /^\d+$/.test(trimmedPlaced)) {
      statItems.push({ label: 'Students Placed', numericTarget: numericPlaced, suffix: '+' });
    } else {
      statItems.push({
        label: 'Students Placed',
        rawDisplay: trimmedPlaced.endsWith('+') ? trimmedPlaced : `${trimmedPlaced}+`,
      });
    }
  }

  const sectionSummaries = (['major', 'mechanical', 'civil'] as const).map((key) => ({
    key,
    label: PARTNER_SECTION_META[key].label,
    count: counts[key],
  }));

  return (
    <section
      id="placement-network"
      data-surface="dark"
      style={{
        background: 'linear-gradient(180deg, #092759 0%, #061230 100%)',
      }}
      className="relative z-10 py-10 md:py-14 border-t border-white/10 surface-dark text-white"
    >
      <div className="site-container space-y-7">
        {/* Heading + Primary CTA */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <SectionHeading
            eyebrow="Placement & Industry Network"
            title="Our Placement"
            highlight="Partners"
            subtitle={PLACEMENT_PARTNERS_INTRO}
            containerClassName="max-w-3xl"
            subtitleClassName="text-base sm:text-[18px] leading-relaxed max-w-[720px]"
            theme="dark"
          />

          <Link
            to="/placement-partners"
            className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 btn-primary-red text-sm font-semibold w-fit press-feedback"
          >
            <span>View All Placement Partners</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Computed Stat Cards Row */}
        <div
          ref={statsRef}
          className={`grid grid-cols-2 sm:grid-cols-3 ${
            statItems.length >= 6 ? 'lg:grid-cols-6' : 'lg:grid-cols-5'
          } gap-3.5`}
        >
          {statItems.map((item, idx) => (
            <m.div
              key={item.label}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
              animate={statsVisible ? { opacity: 1, y: 0 } : undefined}
              transition={{
                duration: MOTION_DURATION.micro,
                delay: reducedMotion ? 0 : idx * (isDesktop ? 0.05 : 0.03),
                ease: MOTION_EASE,
              }}
              className="rounded-2xl border border-white/14 bg-[#0C1F4A]/80 px-4 py-3.5"
            >
              <p className="font-heading text-2xl sm:text-3xl font-extrabold text-gradient">
                {typeof item.numericTarget === 'number' ? (
                  <StatCountUpValue
                    target={item.numericTarget}
                    suffix={item.suffix}
                    active={statsVisible}
                    delay={idx * 0.05}
                    reducedMotion={reducedMotion}
                  />
                ) : (
                  item.rawDisplay
                )}
              </p>
              <p className="mt-1 text-xs sm:text-sm text-[#DCE6F7] leading-snug">{item.label}</p>
            </m.div>
          ))}
        </div>

        {/* First 10 Major Clients Chips + 3 Section Chips */}
        <div ref={chipsRef} className="space-y-4">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#7FD8FF]">
              Featured Major Clients
            </p>
            <div className="flex flex-wrap gap-2">
              {majorPreview.map((partner, idx) => (
                <m.span
                  key={partner.id}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={chipsVisible ? { opacity: 1, y: 0 } : undefined}
                  transition={{
                    duration: MOTION_DURATION.micro,
                    delay: reducedMotion ? 0 : idx * stagger,
                    ease: MOTION_EASE,
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs sm:text-sm font-semibold text-white"
                >
                  <Building2 className="w-3.5 h-3.5 text-[#29B6FF] shrink-0" aria-hidden="true" />
                  <span>{partner.name}</span>
                </m.span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {sectionSummaries.map((sec) => (
              <Link
                key={sec.key}
                to={`/placement-partners?section=${sec.key}`}
                className="group rounded-2xl border border-white/15 bg-[#0C1F4A]/65 px-4 py-3 flex items-center justify-between hover:border-[#29B6FF] transition-colors"
              >
                <span className="font-heading text-sm font-bold text-white group-hover:text-[#7FD8FF] transition-colors">
                  {sec.label}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#29B6FF]/15 text-[#7FD8FF] border border-[#29B6FF]/35">
                  {sec.count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
