import React, { useMemo, useRef } from 'react';
import { m } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { HOME_FEATURED_COURSE_IDS } from '@/config/siteConfig';
import { COURSES, CourseItem } from '@/data/courses';
import { getCourseIcon } from '@/data/courseIcons';
import { TiltCard } from '@/components/TiltCard';
import { SectionHeading } from '@/components/SectionHeading';
import { useIsDesktop, useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE, MOTION_STAGGER, useSmartInView } from '@/motion';

export const CoursesSection: React.FC = () => {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const gridVisible = useSmartInView(gridRef);
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const stagger = isDesktop ? MOTION_STAGGER.cards : MOTION_STAGGER.cardsMobile;

  const featuredCourses = useMemo(() => {
    const byId = new Map(COURSES.map((c) => [c.id, c]));
    return HOME_FEATURED_COURSE_IDS.map((id) => byId.get(id)).filter((c): c is CourseItem =>
      Boolean(c)
    );
  }, []);

  return (
    <section id="courses" className="relative z-10 py-10 md:py-14">
      <div className="site-container">
        <div className="mb-7">
          <SectionHeading
            eyebrow={`${COURSES.length} Specialized Programs`}
            title="Featured Engineering"
            highlight="Courses"
            subtitle="Explore practical design, CAM programming, and CNC/VMC training tracks. Open any card for syllabus modules and career outcomes."
            theme="light"
          />
        </div>

        {/* Equal-height 3-Card Row on Desktop, Stacked on Mobile */}
        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {featuredCourses.map((course, idx) => {
            const Icon = getCourseIcon(course.id);
            return (
              <m.div
                key={course.id}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                animate={gridVisible ? { opacity: 1, y: 0 } : undefined}
                transition={{
                  duration: isDesktop ? MOTION_DURATION.reveal : MOTION_DURATION.micro,
                  delay: reducedMotion ? 0 : idx * stagger,
                  ease: MOTION_EASE,
                }}
                className="h-full"
              >
                <TiltCard className="group h-full light-card overflow-hidden">
                  <Link
                    to={`/courses#${course.id}`}
                    className="h-full p-5 sm:p-6 flex flex-col justify-between focus-visible:outline-none"
                  >
                    {/* Blue-to-Cyan Top Accent Line */}
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#0B5FB5] to-[#29B6FF]" />

                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3.5">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0B5FB5] to-[#29B6FF] text-white flex items-center justify-center shadow-md shrink-0 transition-transform duration-300 group-hover:-translate-y-1">
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <span className="inline-flex items-center text-xs font-semibold text-[#0B5FB5] bg-[#F4F8FF] px-2.5 py-1 rounded-full border border-[#0B5FB5]/15 whitespace-nowrap shrink-0">
                          {course.category}
                        </span>
                      </div>

                      <h3 className="font-heading text-lg font-bold text-[#0A1A3F] leading-snug">
                        {course.name}
                      </h3>

                      <p className="mt-1.5 text-sm text-[#334766] line-clamp-1">
                        {course.shortDesc}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#0B5FB5]/10 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B5FB5]">
                        <span>View details</span>
                        <ArrowRight
                          className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </Link>
                </TiltCard>
              </m.div>
            );
          })}
        </div>

        {/* Bottom CTA to Full Courses Page + Count */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 text-center">
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-[12px] bg-[#0B5FB5] hover:bg-[#094d94] text-white text-sm font-semibold shadow-royal-glow transition-transform duration-200 hover:-translate-y-0.5 press-feedback"
          >
            <span>View More Courses</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <span className="text-sm font-medium text-[#475569]">
            {COURSES.length} courses available
          </span>
        </div>
      </div>
    </section>
  );
};
