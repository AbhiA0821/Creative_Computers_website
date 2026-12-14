import React from 'react';
import { Quote } from 'lucide-react';
import { HeroSection } from '@/sections/HeroSection';
import { StatsSection } from '@/sections/StatsSection';
import { AboutTeaserSection } from '@/sections/AboutTeaserSection';
import { CoursesSection } from '@/sections/CoursesSection';
import { PlacementPartnersStrip } from '@/sections/PlacementPartnersStrip';
import { CeoSection } from '@/components/CeoSection';
import { SectionDivider } from '@/components/SectionDivider';
import { LazySection } from '@/components/LazySection';
import { QUOTES } from '@/data/quotes';

const WhyChooseUsSection = React.lazy(() =>
  import('@/sections/WhyChooseUsSection').then((m) => ({ default: m.WhyChooseUsSection }))
);
const WorkshopsConductedSection = React.lazy(() =>
  import('@/sections/WorkshopsConductedSection').then((m) => ({
    default: m.WorkshopsConductedSection,
  }))
);
const LearningPathSection = React.lazy(() =>
  import('@/sections/LearningPathSection').then((m) => ({ default: m.LearningPathSection }))
);
const SoftwareMarqueeSection = React.lazy(() =>
  import('@/sections/SoftwareMarqueeSection').then((m) => ({ default: m.SoftwareMarqueeSection }))
);
const QuotesCarouselSection = React.lazy(() =>
  import('@/sections/QuotesCarouselSection').then((m) => ({ default: m.QuotesCarouselSection }))
);
const CtaBannerSection = React.lazy(() =>
  import('@/sections/CtaBannerSection').then((m) => ({ default: m.CtaBannerSection }))
);

const HomePage: React.FC = () => {
  const preFooterQuote = QUOTES[5];

  return (
    <>
      {/* 1. Dark Gradient Hero */}
      <HeroSection />

      {/* Smooth wave divider from Hero into Light Section */}
      <SectionDivider fromColor="#0B3A7A" toColor="#F4F8FF" variant="wave" />

      {/* 2. Company Intro Strip: Stats & About Teaser */}
      <div data-surface="light" className="light-section-bg">
        <StatsSection />
        <AboutTeaserSection />
      </div>

      <SectionDivider fromColor="#FFFFFF" toColor="#061230" variant="diagonal" />

      {/* 3. Compact Meet Our CEO Section */}
      <CeoSection compact />

      <SectionDivider fromColor="#0A1A3F" toColor="#F4F8FF" variant="wave" flip />

      {/* 4. Courses, Placement Partners Strip, Why Choose Us & Workshops */}
      <div data-surface="light" className="light-section-bg">
        <CoursesSection />
        <PlacementPartnersStrip />
        <LazySection minHeightClass="min-h-[380px]">
          <WhyChooseUsSection />
        </LazySection>
        <LazySection minHeightClass="min-h-[380px]">
          <WorkshopsConductedSection />
        </LazySection>
      </div>

      {/* Smooth diagonal divider from Light Section into Dark Section */}
      <SectionDivider fromColor="#FFFFFF" toColor="#061230" variant="diagonal" />

      {/* 3. Dark Navy Band: Below-the-fold sections mounted on scroll proximity */}
      <LazySection minHeightClass="min-h-[360px]">
        <LearningPathSection />
      </LazySection>
      <LazySection minHeightClass="min-h-[140px]">
        <SoftwareMarqueeSection />
      </LazySection>
      <LazySection minHeightClass="min-h-[320px]">
        <QuotesCarouselSection />
      </LazySection>
      <LazySection minHeightClass="min-h-[260px]">
        <CtaBannerSection />
      </LazySection>

      {/* Static Pre-Footer Quote Strip */}
      <section
        data-surface="dark"
        className="bg-[#061230] surface-dark py-10 border-t border-white/10 text-center px-4"
      >
        <div className="max-w-3xl mx-auto flex flex-col items-center gap-2">
          <Quote className="w-6 h-6 text-[#29B6FF]" aria-hidden="true" />
          <p className="font-heading text-lg sm:text-xl font-bold text-white">
            &ldquo;{preFooterQuote.text}&rdquo;
          </p>
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#29B6FF]">
            — {preFooterQuote.author}
          </span>
        </div>
      </section>
    </>
  );
};

export default HomePage;
