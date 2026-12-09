import React, { useRef } from 'react';
import { m } from 'framer-motion';
import { ArrowRight, MapPin, ShieldCheck, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionHeading } from '@/components/SectionHeading';
import { TRUST_BADGE_TEXT, getHomeAboutTeaser } from '@/data/aboutContent';
import { useIsDesktop, useReducedMotion } from '@/hooks/useReducedMotion';
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  RevealBox,
  useSmartInView,
} from '@/motion';

export const AboutTeaserSection: React.FC = () => {
  const teaser = getHomeAboutTeaser();
  const chipsRef = useRef<HTMLDivElement | null>(null);
  const chipsVisible = useSmartInView(chipsRef);
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const chipStagger = isDesktop ? MOTION_STAGGER.chips : 0.025;

  return (
    <section className="relative z-10 py-14 sm:py-20">
      <div className="max-w-container mx-auto px-4 sm:px-6">
        <div className="light-card card-gradient-orbit p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <SectionHeading
              eyebrow={teaser.eyebrow}
              title={teaser.title}
              highlight={teaser.highlight}
              theme="light"
            />

            <RevealBox delay={0.1}>
              <p className="text-sm sm:text-base text-[#334766] leading-relaxed">
                {teaser.story}
              </p>
            </RevealBox>

            <div ref={chipsRef} className="pt-1">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0B5FB5] mb-2.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#D8403C]" />
                <span>Service Areas &amp; Institutions</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {teaser.serviceAreas.map((area, idx) => (
                  <m.span
                    key={area}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={chipsVisible ? { opacity: 1, y: 0 } : undefined}
                    transition={{
                      duration: MOTION_DURATION.micro,
                      delay: reducedMotion ? 0 : idx * chipStagger,
                      ease: MOTION_EASE,
                    }}
                    className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F4F8FF] text-[#0A1A3F] border border-[#0B5FB5]/15"
                  >
                    {area}
                  </m.span>
                ))}
              </div>
            </div>
          </div>

          <RevealBox delay={0.16} className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl p-6 bg-[#F4F8FF] border border-[#0B5FB5]/15 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B5FB5] to-[#29B6FF] text-white flex items-center justify-center shrink-0">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-lg font-bold text-[#0A1A3F]">
                  {teaser.goalTitle}
                </h3>
              </div>
              <p className="text-sm text-[#334766] leading-relaxed">{teaser.goalText}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B5FB5]">
                <ShieldCheck className="w-4 h-4 text-[#D8403C]" />
                <span>{TRUST_BADGE_TEXT}</span>
              </span>

              <Link
                to={teaser.ctaTo}
                className="inline-flex items-center gap-2 px-5 py-2.5 btn-primary-red text-sm font-semibold press-feedback"
              >
                <span>{teaser.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </RevealBox>
        </div>
      </div>
    </section>
  );
};
