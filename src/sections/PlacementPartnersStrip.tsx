import React, { useRef } from 'react';
import { m } from 'framer-motion';
import { ArrowRight, Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionHeading } from '@/components/SectionHeading';
import {
  PARTNER_SECTION_META,
  getMajorPreviewPartners,
  getPartnerSectionCounts,
  getPartnerSummaryStats,
} from '@/data/placementPartners';
import { useIsDesktop, useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE, MOTION_STAGGER, useSmartInView } from '@/motion';

export const PlacementPartnersStrip: React.FC = () => {
  const counts = getPartnerSectionCounts();
  const stats = getPartnerSummaryStats();
  const majorPreview = getMajorPreviewPartners(8);

  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const chipsRef = useRef<HTMLDivElement | null>(null);
  const chipsVisible = useSmartInView(chipsRef);
  const stagger = isDesktop ? MOTION_STAGGER.chips : 0.025;

  const sectionSummaries = (['major', 'mechanical', 'civil'] as const).map((key) => ({
    key,
    label: PARTNER_SECTION_META[key].label,
    count: counts[key],
  }));

  return (
    <section className="relative z-10 py-10 sm:py-14 border-y border-[#0B5FB5]/12 bg-white/75">
      <div className="site-container space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <SectionHeading
            eyebrow={`${stats.totalUnique} Industry Partners • ${stats.totalPlaces} Locations`}
            title="Our Placement"
            highlight="Partners"
            subtitle="On-site training clients, mechanical consultancy partners, and civil & architectural firms Creative Computers works with."
            theme="light"
          />

          <Link
            to="/placement-partners"
            className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 btn-primary-red text-sm font-semibold w-fit press-feedback"
          >
            <span>View All Partners</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Section Counts Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {sectionSummaries.map((sec) => (
            <Link
              key={sec.key}
              to={`/placement-partners?section=${sec.key}`}
              className="group rounded-2xl border border-[#0B5FB5]/15 bg-white px-5 py-3.5 flex items-center justify-between shadow-[0_4px_14px_rgba(10,26,63,0.04)] hover:border-[#29B6FF] transition-colors"
            >
              <span className="font-heading text-sm sm:text-base font-bold text-[#0A1A3F] group-hover:text-[#0B5FB5] transition-colors">
                {sec.label}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0B5FB5]/10 text-[#0B5FB5]">
                {sec.count} Partners
              </span>
            </Link>
          ))}
        </div>

        {/* First 8 Major Clients Chips */}
        <div ref={chipsRef} className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#475569]">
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
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4F8FF] border border-[#0B5FB5]/18 text-xs sm:text-sm font-semibold text-[#0A1A3F]"
              >
                <Building2 className="w-3.5 h-3.5 text-[#0B5FB5] shrink-0" aria-hidden="true" />
                <span>{partner.name}</span>
              </m.span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
