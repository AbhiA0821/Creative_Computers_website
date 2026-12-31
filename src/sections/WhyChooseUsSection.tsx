import React, { useRef } from 'react';
import { m } from 'framer-motion';
import { Cpu, MonitorCog, Wrench, Briefcase } from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';
import { TiltCard } from '@/components/TiltCard';
import { useIsDesktop, useReducedMotion } from '@/hooks/useReducedMotion';
import {
  ClipImageReveal,
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  useSmartInView,
} from '@/motion';

const PILLARS = [
  {
    icon: Cpu,
    title: 'AI-Enabled Learning',
    desc: 'Learn generative CAD workflows, AI-assisted drafting checks, and smart CAM toolpath optimization built for Industry 4.0.',
  },
  {
    icon: MonitorCog,
    title: 'Industry Software Suites',
    desc: 'Hands-on mastery across AutoCAD, parametric 3D CAD, SketchUp + V-Ray, CAM, CAE/FEA, and domain-specific Textile & Packaging tools.',
  },
  {
    icon: Wrench,
    title: 'Hands-On CNC / VMC / HMC Practice',
    desc: 'Move beyond theory with G-code/M-code simulation, work offset setup, tooling selection, and live machining exposure.',
  },
  {
    icon: Briefcase,
    title: 'Placement Support',
    desc: 'True to "Master in Training & Placement" — portfolio building, technical CAD/CNC tests, and interview guidance with OEMs.',
  },
];

export const WhyChooseUsSection: React.FC = () => {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const gridVisible = useSmartInView(gridRef);
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const stagger = isDesktop ? MOTION_STAGGER.cards : MOTION_STAGGER.cardsMobile;

  return (
    <section className="relative z-10 py-16 sm:py-24">
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <SectionHeading
              eyebrow="Why Creative Computers"
              title="Engineered for Real Design &"
              highlight="Shop-Floor Careers"
              subtitle="Serving Ichalkaranji and surrounding engineering hubs, our training blends engineering fundamentals with AI workflows."
              theme="light"
            />

            <div className="relative rounded-[18px] overflow-hidden border border-[#0B5FB5]/15 shadow-light-card group">
              <ClipImageReveal
                src="/assets/site/ai-robotic-manufacturing-cell.webp"
                alt="AI-Enabled Smart Manufacturing robotic cell and CNC workstation"
                width={789}
                height={504}
                loading="lazy"
                parallax
                imgClassName="w-full h-60 object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {/* Navy gradient overlay for readable caption */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061230]/90 via-[#061230]/20 to-transparent flex items-end p-5">
                <p className="text-sm font-semibold text-white">
                  AI-Optimized Toolpaths &amp; Smart Manufacturing Lab
                </p>
              </div>
            </div>
          </div>

          <div ref={gridRef} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {PILLARS.map((pillar, i) => {
              const Icon = pillar.icon;
              return (
                <m.div
                  key={pillar.title}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
                  animate={gridVisible ? { opacity: 1, y: 0 } : undefined}
                  transition={{
                    duration: isDesktop ? MOTION_DURATION.reveal : MOTION_DURATION.micro,
                    delay: reducedMotion ? 0 : i * stagger,
                    ease: MOTION_EASE,
                  }}
                >
                  <TiltCard className="group light-card overflow-hidden p-6 flex flex-col h-full">
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#0B5FB5] to-[#29B6FF]" />
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0B5FB5] to-[#29B6FF] text-white flex items-center justify-center mb-5 shadow-md transition-transform duration-300 group-hover:-translate-y-1">
                      <Icon className="w-7 h-7" />
                    </div>
                    <h3 className="font-heading text-lg font-bold text-[#0A1A3F]">{pillar.title}</h3>
                    <p className="mt-2 text-sm text-[#334766] leading-relaxed">{pillar.desc}</p>
                  </TiltCard>
                </m.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
