import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionHeading } from '@/components/SectionHeading';
import { PastWorkshopsShowcase } from '@/components/PastWorkshopsShowcase';
import { PAST_WORKSHOPS, getWorkshopsSummaryCounts } from '@/data/pastWorkshops';

export const WorkshopsConductedSection: React.FC = () => {
  const featuredWorkshops = PAST_WORKSHOPS.filter((w) => w.featured);
  if (featuredWorkshops.length === 0) return null;

  const { workshopCount, collegeCount } = getWorkshopsSummaryCounts();

  return (
    <section className="relative z-10 py-14 sm:py-20">
      <div className="max-w-container mx-auto px-4 sm:px-6">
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

        <PastWorkshopsShowcase entries={featuredWorkshops} theme="light" />
      </div>
    </section>
  );
};
