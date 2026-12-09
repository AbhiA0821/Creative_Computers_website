import React, { useRef, useState } from 'react';
import { m } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  Clock,
  Cog,
  Cpu,
  DraftingCompass,
  Layers,
  Package,
  Palette,
  Scissors,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { COURSES, CourseCategory, CourseItem } from '@/data/courses';
import { TiltCard } from '@/components/TiltCard';
import { CourseDetailModal } from '@/components/CourseDetailModal';
import { SectionHeading } from '@/components/SectionHeading';
import { useIsDesktop, useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE, MOTION_STAGGER, useSmartInView } from '@/motion';

const CATEGORIES: ('All' | CourseCategory)[] = [
  'All',
  'CAD',
  'CAM & CNC',
  'CAE & Visualization',
  'AI & Smart Tech',
];

function getCourseIcon(id: string) {
  switch (id) {
    case 'cad-mechanical-design':
      return Cog;
    case 'cad-sheet-metal':
      return Layers;
    case 'cad-civil-architecture':
      return Building2;
    case 'cad-interior-design':
      return Palette;
    case 'cad-electrical-design':
      return Zap;
    case 'cad-textile-design':
      return Scissors;
    case 'cad-packaging-design':
      return Package;
    case 'sketchup-vray':
      return DraftingCompass;
    case 'cam-programming':
      return Wrench;
    case 'cnc-vmc-hmc-programming':
      return Cog;
    case 'cae-analysis':
      return Cpu;
    default:
      return Sparkles;
  }
}

export const CoursesSection: React.FC = () => {
  const [activeCat, setActiveCat] = useState<'All' | CourseCategory>('All');
  const [selectedCourse, setSelectedCourse] = useState<CourseItem | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const gridVisible = useSmartInView(gridRef);
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const stagger = isDesktop ? MOTION_STAGGER.cards : MOTION_STAGGER.cardsMobile;

  const filtered =
    activeCat === 'All' ? COURSES : COURSES.filter((course) => course.category === activeCat);

  return (
    <section id="courses" className="relative z-10 py-16 sm:py-24">
      <div className="max-w-container mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <SectionHeading
            eyebrow={`${COURSES.length} Specialized Programs`}
            title="Career-Focused Engineering"
            highlight="Courses"
            subtitle="Select any program to inspect curriculum modules, AI workflow integration, software platforms, and career outcomes."
            theme="light"
          />

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Course categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCat === cat}
                onClick={() => setActiveCat(cat)}
                className={`px-4 py-2 rounded-[12px] text-xs sm:text-sm font-semibold transition-all press-feedback ${
                  activeCat === cat
                    ? 'bg-[#0B5FB5] text-white shadow-royal-glow'
                    : 'bg-white text-[#334766] border border-[#0B5FB5]/15 hover:border-[#29B6FF]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Equal-height Course Cards Grid */}
        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course, idx) => {
            const Icon = getCourseIcon(course.id);
            return (
              <m.div
                key={course.id}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
                animate={gridVisible ? { opacity: 1, y: 0 } : undefined}
                transition={{
                  duration: isDesktop ? MOTION_DURATION.reveal : MOTION_DURATION.micro,
                  delay: reducedMotion ? 0 : Math.min(idx * stagger, isDesktop ? 0.36 : 0.18),
                  ease: MOTION_EASE,
                }}
                className="h-full"
              >
                <TiltCard
                  onClick={() => setSelectedCourse(course)}
                  className="group h-full cursor-pointer light-card overflow-hidden p-6 flex flex-col justify-between"
                >
                  {/* Blue-to-Cyan Top Accent Line */}
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#0B5FB5] to-[#29B6FF]" />

                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0B5FB5] to-[#29B6FF] text-white flex items-center justify-center shadow-md shrink-0 transition-transform duration-300 group-hover:-translate-y-1">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#334766] bg-[#F4F8FF] px-2.5 py-1 rounded-full border border-[#0B5FB5]/15">
                        <Clock className="w-3.5 h-3.5 text-[#0B5FB5]" />
                        {course.duration}
                      </span>
                    </div>

                    <h3 className="font-heading text-lg font-bold text-[#0A1A3F] leading-snug">
                      {course.name}
                    </h3>

                    <p className="mt-2.5 text-sm text-[#334766] leading-relaxed">
                      {course.shortDesc}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#0B5FB5]/10 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B5FB5]">
                      <span>Learn more</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1.5" />
                    </span>

                    <Link
                      to={`/enquiry?course=${encodeURIComponent(course.name)}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-[12px] bg-[#D8403C] hover:bg-[#c2332f] text-white text-xs font-semibold transition-colors press-feedback"
                    >
                      <span>Enquire</span>
                    </Link>
                  </div>
                </TiltCard>
              </m.div>
            );
          })}
        </div>
      </div>

      <CourseDetailModal course={selectedCourse} onClose={() => setSelectedCourse(null)} />
    </section>
  );
};
