import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PAST_WORKSHOPS, getWorkshopsSummaryCounts } from '@/data/pastWorkshops';
import { AiChipBadge } from '@/components/AiChipBadge';
import { PastWorkshopsShowcase } from '@/components/PastWorkshopsShowcase';
import { SplitTextReveal } from '@/motion';

const WorkshopsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { workshopCount, collegeCount } = getWorkshopsSummaryCounts();

  useEffect(() => {
    if (searchParams.get('tab') === 'past') {
      navigate('/workshops', { replace: true });
    }
  }, [searchParams, navigate]);

  return (
    <div className="pt-28 pb-20">
      <div className="max-w-container mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-3">
            <AiChipBadge label={`${workshopCount} Workshops • ${collegeCount} Colleges`} />
            <h1 className="font-heading font-extrabold text-white [.light_&]:text-[#0A1A3F]">
              <SplitTextReveal text="Workshops" delay={0.04} immediate />{' '}
              <SplitTextReveal
                text="Conducted"
                delay={0.14}
                immediate
                className="gradient-text-cyan"
              />
            </h1>
            <p className="text-base text-[#DCE6F7] [.light_&]:text-[#334766] max-w-[65ch]">
              Hands-on workshops conducted by Creative Computers at colleges and institutions.
            </p>
          </div>
        </div>

        <PastWorkshopsShowcase entries={PAST_WORKSHOPS} theme="dark" />
      </div>
    </div>
  );
};

export default WorkshopsPage;
