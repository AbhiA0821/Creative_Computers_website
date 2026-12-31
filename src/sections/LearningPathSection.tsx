import React, { useRef } from 'react';
import { m, useScroll, useTransform } from 'framer-motion';
import { BookOpen, Cpu, Compass, Award } from 'lucide-react';
import { useIsDesktop, useReducedMotion } from '@/hooks/useReducedMotion';
import { SectionHeading } from '@/components/SectionHeading';
import { MOTION_DURATION, MOTION_EASE, MOTION_STAGGER, useSmartInView } from '@/motion';

const STAGES = [
  {
    step: '01',
    title: 'Learn',
    subtitle: 'Foundations & AI Workflows',
    desc: 'Build crystal-clear engineering drawing standards, CAD commands, and AI co-pilot techniques from experienced trainers.',
    icon: BookOpen,
  },
  {
    step: '02',
    title: 'Practice',
    subtitle: 'Daily Guided Lab Hours',
    desc: 'Solve real industrial components, sheet metal bends, CAD assemblies, and CNC/VMC G-code exercises on dedicated systems.',
    icon: Cpu,
  },
  {
    step: '03',
    title: 'Project',
    subtitle: 'Industry Capstone Portfolio',
    desc: 'Complete end-to-end assemblies, FEA validations, or machined part simulations verified against OEM checklists.',
    icon: Compass,
  },
  {
    step: '04',
    title: 'Placement',
    subtitle: 'Career Launch & Interviews',
    desc: 'Receive resume structuring, technical interview preparation, and direct referrals to design & CNC manufacturing companies.',
    icon: Award,
  },
];

export const LearningPathSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const visible = useSmartInView(gridRef);
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const stagger = isDesktop ? MOTION_STAGGER.cards : MOTION_STAGGER.cardsMobile;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 82%', 'center 45%'],
  });
  const lineScaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      ref={sectionRef}
      data-surface="dark"
      className="relative z-10 py-16 sm:py-24 dark-section-bg surface-dark text-white"
    >
      <div className="site-container">
        <div className="mb-12">
          <SectionHeading
            eyebrow="Structured Career Roadmap"
            title="Your 4-Stage"
            highlight="Learning Path"
            subtitle="From day-one fundamentals to confident placement on the design desk or CNC shop floor."
            align="center"
            theme="dark"
          />
        </div>

        <div ref={gridRef} className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Scroll-linked Gradient Connecting Line on Desktop */}
          <m.div
            aria-hidden="true"
            style={{
              scaleX: reducedMotion ? 1 : lineScaleX,
              transformOrigin: '0% 50%',
            }}
            className="hidden lg:block absolute top-12 left-[12%] right-[12%] h-[2px] bg-gradient-to-r from-[#29B6FF] via-[#0B5FB5] to-[#D8403C] will-change-transform"
          />

          {STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            return (
              <m.div
                key={stage.step}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 22 }}
                animate={visible ? { opacity: 1, y: 0 } : undefined}
                transition={{
                  duration: isDesktop ? MOTION_DURATION.reveal : MOTION_DURATION.micro,
                  delay: reducedMotion ? 0 : idx * stagger,
                  ease: MOTION_EASE,
                }}
                className="group relative glass-card-dark card-gradient-orbit p-6 flex flex-col"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-[#0B5FB5] to-[#29B6FF] text-white flex items-center justify-center shadow-cyan-glow z-10 transition-transform duration-300 group-hover:-translate-y-1">
                    {/* Single pulse when node is reached */}
                    {!reducedMotion && visible && (
                      <m.span
                        aria-hidden="true"
                        initial={{ scale: 0.9, opacity: 0.65 }}
                        animate={{ scale: 1.5, opacity: 0 }}
                        transition={{
                          duration: 0.9,
                          delay: 0.25 + idx * 0.14,
                          ease: MOTION_EASE,
                        }}
                        className="absolute inset-0 rounded-xl border-2 border-[#29B6FF] pointer-events-none"
                      />
                    )}
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="font-heading text-2xl font-extrabold text-[#29B6FF]/45">
                    {stage.step}
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold text-white">{stage.title}</h3>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#29B6FF] mt-1">
                  {stage.subtitle}
                </p>
                <p className="mt-3 text-sm text-[#DCE6F7] leading-relaxed">{stage.desc}</p>
              </m.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
