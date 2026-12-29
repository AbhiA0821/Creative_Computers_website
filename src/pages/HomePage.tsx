import React from 'react';
import { HeroSection } from '@/sections/HeroSection';
import { HomeBannerSlider } from '@/components/HomeBannerSlider';
import { PlacementPartnersStrip } from '@/sections/PlacementPartnersStrip';
import { CoursesSection } from '@/sections/CoursesSection';
import { CeoSection } from '@/components/CeoSection';
import { CtaBannerSection } from '@/sections/CtaBannerSection';

const HomePage: React.FC = () => {
  return (
    <>
      {/* 1. Compact Hero */}
      <HeroSection />

      {/* 2. Featured Home Banners Slider */}
      <HomeBannerSlider />

      {/* 3. Placement & Industry Network (continues navy surface directly from hero) */}
      <PlacementPartnersStrip />

      {/* 3. Featured Engineering Courses (3 cards) */}
      <div data-surface="light" className="light-section-bg">
        <CoursesSection />
      </div>

      {/* 4. Compact Meet Our CEO */}
      <CeoSection compact />

      {/* 5. Slim Closing CTA Banner */}
      <CtaBannerSection />
    </>
  );
};

export default HomePage;
