import React, { useRef, useState } from 'react';
import { m } from 'framer-motion';
import {
  Target,
  Award,
  Cpu,
  UserCheck,
  Cog,
  Compass,
  Layers,
  CheckCircle2,
  ArrowRight,
  Quote,
  ShieldCheck,
  MapPin,
  GraduationCap,
  Lightbulb,
  Briefcase,
  Factory,
  PenTool,
  Building2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AiChipBadge } from '@/components/AiChipBadge';
import { SectionHeading } from '@/components/SectionHeading';
import { TiltCard } from '@/components/TiltCard';
import {
  ABOUT_CORE_CARDS,
  ABOUT_LAB_FACILITIES,
  AREAS_OF_EXPERTISE,
  FACILITIES_UNDER_ONE_ROOF,
  SMART_MFG_NODES,
  getAboutStory,
  FacilityUnderOneRoofIcon,
} from '@/data/aboutContent';
import { FACULTY_PLACEHOLDERS, MILESTONES_PLACEHOLDERS } from '@/data/statsAndTestimonials';
import { QUOTES } from '@/data/quotes';
import { FOUNDED_YEAR } from '@/config/siteConfig';
import { useIsDesktop, useReducedMotion } from '@/hooks/useReducedMotion';
import {
  ClipImageReveal,
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  RevealBox,
  SplitTextReveal,
  useSmartInView,
} from '@/motion';

function getSmartNodeIcon(icon: (typeof SMART_MFG_NODES)[number]['icon']) {
  switch (icon) {
    case 'compass':
      return Compass;
    case 'cpu':
      return Cpu;
    case 'layers':
      return Layers;
    case 'cog':
      return Cog;
    default:
      return CheckCircle2;
  }
}

function getFacilityIcon(icon: FacilityUnderOneRoofIcon) {
  switch (icon) {
    case 'training':
      return GraduationCap;
    case 'consultancy':
      return Lightbulb;
    case 'placement':
      return Briefcase;
    case 'industrial-visit':
      return Factory;
    case 'design-drafting':
      return PenTool;
    case 'onsite-training':
      return Building2;
  }
}

const AboutPage: React.FC = () => {
  const [activeNode, setActiveNode] = useState(0);
  const current = SMART_MFG_NODES[activeNode];
  const story = getAboutStory();
  const aboutQuote = QUOTES[2];

  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const cardStagger = isDesktop ? MOTION_STAGGER.cards : MOTION_STAGGER.cardsMobile;
  const chipStagger = isDesktop ? MOTION_STAGGER.chips : 0.025;

  const chipsRef = useRef<HTMLDivElement | null>(null);
  const chipsVisible = useSmartInView(chipsRef);

  const coreCardsRef = useRef<HTMLElement | null>(null);
  const coreCardsVisible = useSmartInView(coreCardsRef);

  const facilitiesRef = useRef<HTMLDivElement | null>(null);
  const facilitiesVisible = useSmartInView(facilitiesRef);

  const expertiseRef = useRef<HTMLDivElement | null>(null);
  const expertiseVisible = useSmartInView(expertiseRef);

  const timelineRef = useRef<HTMLDivElement | null>(null);
  const timelineVisible = useSmartInView(timelineRef);

  const facultyRef = useRef<HTMLDivElement | null>(null);
  const facultyVisible = useSmartInView(facultyRef);

  return (
    <div className="pt-28 pb-20">
      <div className="max-w-container mx-auto px-4 sm:px-6 space-y-20">
        {/* Hero Header + Story + Service Area Chips + IEA Trust Badge */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <AiChipBadge label={story.badgeLabel} />
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#D8403C]/15 border border-[#D8403C]/35 text-xs font-semibold text-[#F69895] [.light_&]:text-[#B42A26]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#D8403C] shrink-0" />
                <span>{story.trustBadge}</span>
              </span>
            </div>

            <h1 className="font-heading font-extrabold text-white [.light_&]:text-[#0A1A3F]">
              <SplitTextReveal text={story.headingStart} delay={0.05} immediate />{' '}
              <SplitTextReveal
                text={story.headingHighlight}
                delay={0.18}
                immediate
                className="gradient-text-cyan"
              />
            </h1>

            <p className="text-lg sm:text-xl font-semibold text-[#29B6FF] [.light_&]:text-[#0B5FB5]">
              {story.tagline}
            </p>

            <RevealBox delay={0.15}>
              <p className="text-base text-[#DCE6F7] [.light_&]:text-[#334766] leading-relaxed max-w-[65ch]">
                {story.storyText}
              </p>
            </RevealBox>

            {/* Service Areas Animated Chip List */}
            <div ref={chipsRef} className="space-y-2.5 pt-1">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#29B6FF] [.light_&]:text-[#0B5FB5] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#D8403C]" />
                <span>{story.serviceAreasHeading}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {story.serviceAreas.map((area, idx) => (
                  <m.span
                    key={area}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                    animate={chipsVisible ? { opacity: 1, y: 0 } : undefined}
                    transition={{
                      duration: MOTION_DURATION.micro,
                      delay: reducedMotion ? 0 : idx * chipStagger,
                      ease: MOTION_EASE,
                    }}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 [.light_&]:bg-white border border-white/15 [.light_&]:border-[#0B5FB5]/20 text-[#DCE6F7] [.light_&]:text-[#0A1A3F]"
                  >
                    {area}
                  </m.span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/enquiry"
                className="inline-flex items-center gap-2 px-6 py-3 btn-primary-red text-sm font-semibold"
              >
                <span>Visit Our Lab</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/workshops"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[12px] border border-[#29B6FF]/50 text-sm font-semibold text-white [.light_&]:text-[#0A1A3F] hover:bg-[#29B6FF] hover:text-[#061230] transition-colors press-feedback"
              >
                <span>Explore Workshops</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[20px] overflow-hidden border border-white/15 [.light_&]:border-[#0B5FB5]/20 shadow-2xl group">
              <ClipImageReveal
                src="/assets/site/banner-smart-manufacturing.webp"
                alt="Creative Computers Ichalkaranji Smart Manufacturing & CAD CAM CAE Banner"
                width={896}
                height={1200}
                parallax
                loading="eager"
                imgClassName="w-full h-[380px] object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </div>
        </section>

        {/* Static Quote Banner */}
        <RevealBox>
          <section className="glass-card p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-l-4 border-l-[#29B6FF]">
            <div className="flex items-start gap-4">
              <Quote className="w-8 h-8 text-[#29B6FF] shrink-0 mt-1" aria-hidden="true" />
              <div>
                <p className="font-heading text-lg sm:text-xl font-bold text-white [.light_&]:text-[#0A1A3F]">
                  &ldquo;{aboutQuote.text}&rdquo;
                </p>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#29B6FF] [.light_&]:text-[#0B5FB5] mt-1">
                  — {aboutQuote.author}
                </p>
              </div>
            </div>
            <span className="shrink-0 px-3 py-1 rounded-full text-xs font-semibold bg-[#D8403C]/15 text-[#D8403C] border border-[#D8403C]/30">
              Serving Engineers Since {FOUNDED_YEAR}
            </span>
          </section>
        </RevealBox>

        {/* Mission, Goal: Total Solutions, Philosophy (3 Equal-Height Cards) */}
        <section ref={coreCardsRef} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {ABOUT_CORE_CARDS.map((card, idx) => {
            const isPhilosophy = card.id === 'philosophy';
            const Icon = card.id === 'mission' ? Target : card.id === 'goal' ? Compass : Award;
            return (
              <m.div
                key={card.id}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
                animate={coreCardsVisible ? { opacity: 1, y: 0 } : undefined}
                transition={{
                  duration: isDesktop ? MOTION_DURATION.reveal : MOTION_DURATION.micro,
                  delay: reducedMotion ? 0 : idx * cardStagger,
                  ease: MOTION_EASE,
                }}
                className="h-full"
              >
                <TiltCard className="group glass-card p-6 space-y-3 h-full flex flex-col">
                  <div
                    className={`w-12 h-12 rounded-xl text-white flex items-center justify-center transition-transform duration-300 group-hover:-translate-y-1 ${
                      isPhilosophy
                        ? 'bg-[#D8403C]'
                        : 'bg-gradient-to-br from-[#0B5FB5] to-[#29B6FF]'
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h2 className="font-heading text-lg font-bold text-white [.light_&]:text-[#0A1A3F]">
                    {card.title}
                  </h2>
                  <p className="text-sm text-[#DCE6F7] [.light_&]:text-[#334766] leading-relaxed">
                    {card.text}
                  </p>
                </TiltCard>
              </m.div>
            );
          })}
        </section>

        {/* All Facilities Under One Roof */}
        <section>
          <div className="mb-8">
            <SectionHeading
              eyebrow="Complete Engineering Ecosystem"
              title="All Facilities"
              highlight="Under One Roof"
              theme="dark"
            />
          </div>

          <div
            ref={facilitiesRef}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
          >
            {FACILITIES_UNDER_ONE_ROOF.map((item, idx) => {
              const Icon = getFacilityIcon(item.icon);
              return (
                <m.div
                  key={item.id}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                  animate={facilitiesVisible ? { opacity: 1, y: 0 } : undefined}
                  transition={{
                    duration: MOTION_DURATION.micro,
                    delay: reducedMotion ? 0 : idx * cardStagger,
                    ease: MOTION_EASE,
                  }}
                >
                  <TiltCard className="group glass-card p-5 h-full flex flex-col items-center text-center justify-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0B5FB5] to-[#29B6FF] text-white flex items-center justify-center shadow-md transition-transform duration-300 group-hover:-translate-y-1">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-heading text-sm font-bold text-white [.light_&]:text-[#0A1A3F]">
                      {item.title}
                    </h3>
                  </TiltCard>
                </m.div>
              );
            })}
          </div>
        </section>

        {/* Areas of Expertise (Text Badges Only) */}
        <section>
          <div className="mb-8">
            <SectionHeading
              eyebrow="Core Domain Coverage"
              title="Areas of"
              highlight="Expertise"
              theme="dark"
            />
          </div>

          <div
            ref={expertiseRef}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4"
          >
            {AREAS_OF_EXPERTISE.map((area, idx) => (
              <m.div
                key={area}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                animate={expertiseVisible ? { opacity: 1, y: 0 } : undefined}
                transition={{
                  duration: MOTION_DURATION.micro,
                  delay: reducedMotion ? 0 : idx * cardStagger,
                  ease: MOTION_EASE,
                }}
                className="glass-card card-gradient-orbit px-5 py-4 flex items-center gap-3"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#29B6FF] shrink-0" aria-hidden="true" />
                <span className="font-heading text-sm sm:text-base font-bold text-white [.light_&]:text-[#0A1A3F]">
                  {area}
                </span>
              </m.div>
            ))}
          </div>
        </section>

        {/* Interactive AI-Enabled Smart Manufacturing Diagram */}
        <section className="glass-card p-6 sm:p-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <SectionHeading
              eyebrow="Interactive Architecture"
              title="AI-Enabled Smart"
              highlight="Manufacturing Pipeline"
              theme="dark"
            />
            <span className="text-xs text-[#B8C4DB] [.light_&]:text-[#334766]">
              Click any stage node to inspect the workflow
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
            {SMART_MFG_NODES.map((node, idx) => {
              const Icon = getSmartNodeIcon(node.icon);
              const isSelected = idx === activeNode;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveNode(idx)}
                  className={`p-4 rounded-2xl border text-left transition-all press-feedback ${
                    isSelected
                      ? 'bg-[#0B5FB5]/30 [.light_&]:bg-[#0B5FB5] text-white border-[#29B6FF] shadow-cyan-glow'
                      : 'bg-white/5 [.light_&]:bg-[#F4F8FF] border-white/10 [.light_&]:border-[#0B5FB5]/15 hover:border-[#29B6FF]/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <Icon
                      className={`w-5 h-5 ${
                        isSelected
                          ? 'text-[#29B6FF] [.light_&]:text-white'
                          : 'text-[#DCE6F7] [.light_&]:text-[#0B5FB5]'
                      }`}
                    />
                    <span
                      className={`font-heading text-xs font-bold ${
                        isSelected
                          ? 'text-[#29B6FF] [.light_&]:text-white'
                          : 'text-[#29B6FF] [.light_&]:text-[#0B5FB5]'
                      }`}
                    >
                      {node.step}
                    </span>
                  </div>
                  <p className="font-heading text-xs sm:text-sm font-bold leading-snug">
                    {node.title}
                  </p>
                </button>
              );
            })}
          </div>

          <m.div
            key={current.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center p-5 sm:p-6 rounded-2xl bg-[#061230]/75 [.light_&]:bg-[#F4F8FF] border border-white/15 [.light_&]:border-[#0B5FB5]/20"
          >
            <div className="lg:col-span-7 space-y-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#29B6FF]/15 text-xs font-semibold uppercase tracking-[0.1em] text-[#29B6FF] [.light_&]:text-[#0B5FB5]">
                Stage {current.step} • Active Workflow
              </span>
              <h3 className="font-heading text-xl font-bold text-white [.light_&]:text-[#0A1A3F]">
                {current.title}
              </h3>
              <p className="text-sm sm:text-base text-[#DCE6F7] [.light_&]:text-[#334766] leading-relaxed">
                {current.detail}
              </p>
              <p className="text-xs font-semibold text-[#29B6FF] [.light_&]:text-[#0B5FB5]">
                {current.telemetry}
              </p>
            </div>
            <div className="lg:col-span-5">
              <img
                src="/assets/site/ai-robotic-manufacturing-cell.webp"
                alt="AI-Enabled Smart Manufacturing Diagram"
                width={789}
                height={504}
                loading="lazy"
                className="w-full h-44 object-cover rounded-xl border border-white/15"
              />
            </div>
          </m.div>
        </section>

        {/* Our Journey: Since 1999 (Node-by-node animated timeline) */}
        <section>
          <div className="mb-10">
            <SectionHeading
              eyebrow={`Our Journey: Since ${FOUNDED_YEAR}`}
              title={`${story.years}+ years of`}
              highlight="Engineering Training"
              subtitle={`Tracing our foundation in ${FOUNDED_YEAR} to modern AI-enabled CAD, CAM, and CNC instruction today.`}
              theme="dark"
            />
          </div>

          <div ref={timelineRef} className="relative">
            {/* Desktop connecting timeline track */}
            <m.div
              aria-hidden="true"
              initial={reducedMotion ? { opacity: 1 } : { scaleX: 0 }}
              animate={timelineVisible ? (reducedMotion ? { opacity: 1 } : { scaleX: 1 }) : undefined}
              transition={{ duration: MOTION_DURATION.hero, ease: MOTION_EASE }}
              style={{ transformOrigin: '0% 50%' }}
              className="hidden lg:block absolute top-3.5 left-[6%] right-[6%] h-[2px] bg-gradient-to-r from-[#29B6FF] via-[#0B5FB5] to-[#D8403C]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {MILESTONES_PLACEHOLDERS.map((item, i) => (
                <m.div
                  key={`${item.year}-${i}`}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
                  animate={timelineVisible ? { opacity: 1, y: 0 } : undefined}
                  transition={{
                    duration: MOTION_DURATION.reveal,
                    delay: reducedMotion ? 0 : i * 0.14,
                    ease: MOTION_EASE,
                  }}
                  className="relative pt-0 lg:pt-8"
                >
                  {/* Timeline Node Marker */}
                  <m.span
                    aria-hidden="true"
                    initial={reducedMotion ? { opacity: 1 } : { scale: 0, opacity: 0 }}
                    animate={timelineVisible ? { scale: 1, opacity: 1 } : undefined}
                    transition={{
                      duration: MOTION_DURATION.micro,
                      delay: reducedMotion ? 0 : i * 0.14,
                      ease: MOTION_EASE,
                    }}
                    className="hidden lg:flex absolute top-1.5 left-6 w-4 h-4 rounded-full bg-[#29B6FF] ring-4 ring-[#0A1A3F] [.light_&]:ring-[#F4F8FF] z-10"
                  />

                  <div className="glass-card card-gradient-orbit p-6 border-t-2 border-t-[#29B6FF] h-full">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        item.isPlaceholder
                          ? 'bg-white/10 [.light_&]:bg-[#E8EDF5] text-[#B8C4DB] [.light_&]:text-[#334766]'
                          : 'bg-[#D8403C]/15 text-[#D8403C]'
                      }`}
                    >
                      {item.year}
                    </span>
                    <h3 className="mt-3 font-heading text-base font-bold text-white [.light_&]:text-[#0A1A3F]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#DCE6F7] [.light_&]:text-[#334766] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </m.div>
              ))}
            </div>
          </div>
        </section>

        {/* Faculty / Trainers (Editable Placeholders) */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <SectionHeading
              eyebrow="Mentorship Team"
              title="Trainers &amp;"
              highlight="Domain Specialists"
              theme="dark"
            />
            <span className="text-xs text-[#B8C4DB] [.light_&]:text-[#334766]">
              Editable placeholder profiles
            </span>
          </div>

          <div ref={facultyRef} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FACULTY_PLACEHOLDERS.map((f, idx) => (
              <m.div
                key={f.id}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
                animate={facultyVisible ? { opacity: 1, y: 0 } : undefined}
                transition={{
                  duration: isDesktop ? MOTION_DURATION.reveal : MOTION_DURATION.micro,
                  delay: reducedMotion ? 0 : idx * cardStagger,
                  ease: MOTION_EASE,
                }}
              >
                <TiltCard className="group glass-card p-6 space-y-3 h-full">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0B5FB5] to-[#29B6FF] text-white flex items-center justify-center transition-transform duration-300 group-hover:-translate-y-1">
                    <UserCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-heading text-base font-bold text-white [.light_&]:text-[#0A1A3F]">
                      {f.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#29B6FF] [.light_&]:text-[#0B5FB5]">
                      {f.designation}
                    </p>
                  </div>
                  <p className="text-xs font-semibold text-[#D8403C]">{f.experience}</p>
                  <p className="text-xs text-[#B8C4DB] [.light_&]:text-[#334766]">
                    <strong>Focus:</strong> {f.expertise}
                  </p>
                  <p className="text-sm text-[#DCE6F7] [.light_&]:text-[#334766] leading-relaxed">
                    {f.bio}
                  </p>
                </TiltCard>
              </m.div>
            ))}
          </div>
        </section>

        {/* Facilities Showcase */}
        <section>
          <div className="mb-10">
            <SectionHeading
              eyebrow="Infrastructure"
              title="Labs &amp;"
              highlight="Training Facilities"
              theme="dark"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ABOUT_LAB_FACILITIES.map((fac) => (
              <div key={fac.title} className="glass-card card-gradient-orbit overflow-hidden flex flex-col group">
                <div className="relative overflow-hidden">
                  <ClipImageReveal
                    src={fac.src}
                    alt={fac.title}
                    width={fac.w}
                    height={fac.h}
                    imgClassName="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061230]/75 via-transparent to-transparent" />
                </div>
                <div className="p-5 space-y-2">
                  <h3 className="font-heading text-base font-bold text-white [.light_&]:text-[#0A1A3F]">
                    {fac.title}
                  </h3>
                  <p className="text-sm text-[#DCE6F7] [.light_&]:text-[#334766]">{fac.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AboutPage;
