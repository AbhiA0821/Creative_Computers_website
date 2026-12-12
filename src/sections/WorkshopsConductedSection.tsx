import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionHeading } from '@/components/SectionHeading';
import { CompactWorkshopCard } from '@/components/CompactWorkshopCard';
import { PAST_WORKSHOPS, getWorkshopsSummaryCounts } from '@/data/pastWorkshops';
import { useIsDesktop, useReducedMotion } from '@/hooks/useReducedMotion';

export const WorkshopsConductedSection: React.FC = () => {
  const latestWorkshops = PAST_WORKSHOPS.slice(0, 4);
  if (latestWorkshops.length === 0) return null;

  const { workshopCount, collegeCount } = getWorkshopsSummaryCounts();
  const isDesktop = useIsDesktop();
  const reducedMotion = useReducedMotion();

  return (
    <section className="relative z-10 py-14 sm:py-20">
      <div className="site-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <SectionHeading
            eyebrow={`${workshopCount} Workshops • ${collegeCount} Institutions`}
            title="Workshops"
            highlight="Conducted"
            subtitle="Hands-on workshops conducted by Creative Computers at colleges and institutions."
            theme="light"
          />

          <Link
            to="/workshops"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[12px] bg-[#0B5FB5] hover:bg-[#094d94] text-white text-sm font-semibold transition-colors w-fit press-feedback"
          >
            <span>Explore All Workshops</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5 xl:gap-6 items-stretch">
          {latestWorkshops.map((workshop, idx) => (
            <CompactWorkshopCard
              key={workshop.id}
              workshop={workshop}
              index={idx}
              isDesktop={isDesktop}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
