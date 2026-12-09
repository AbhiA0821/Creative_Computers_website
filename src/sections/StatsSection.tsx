import React, { useEffect, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { getStatsItems } from '@/data/statsAndTestimonials';
import { useIsDesktop, useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE, MOTION_STAGGER, useSmartInView } from '@/motion';

const CounterValue: React.FC<{ target: number; suffix: string; active: boolean }> = ({
  target,
  suffix,
  active,
}) => {
  const reducedMotion = useReducedMotion();
  const [val, setVal] = useState<number>(reducedMotion ? target : 0);

  useEffect(() => {
    if (!active) return;
    if (reducedMotion) {
      setVal(target);
      return;
    }
    const duration = 1100;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      // Cubic ease-out slowdown at the end
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(target * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, target, reducedMotion]);

  return (
    <span className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0A1A3F]">
      {target >= 1900 && target <= 2100 ? val : val.toLocaleString()}
      <span className="gradient-text-cyan">{suffix}</span>
    </span>
  );
};

export const StatsSection: React.FC = () => {
  const ref = useRef<HTMLElement | null>(null);
  const visible = useSmartInView(ref);
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const stats = getStatsItems();

  const gridCols =
    stats.length <= 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : stats.length === 4
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5';

  const stagger = isDesktop ? MOTION_STAGGER.cards : MOTION_STAGGER.cardsMobile;

  return (
    <section ref={ref} className="relative z-10 py-10 sm:py-12">
      <div className="max-w-container mx-auto px-4 sm:px-6">
        <div className={`grid ${gridCols} gap-6`}>
          {stats.map((stat, idx) => (
            <m.div
              key={stat.id}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
              animate={visible ? { opacity: 1, y: 0 } : undefined}
              transition={{
                duration: isDesktop ? MOTION_DURATION.reveal : MOTION_DURATION.micro,
                delay: reducedMotion ? 0 : idx * stagger,
                ease: MOTION_EASE,
              }}
              className="light-card card-gradient-orbit overflow-hidden p-6"
            >
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#0B5FB5] to-[#29B6FF]" />
              <CounterValue target={stat.value} suffix={stat.suffix} active={visible} />
              <p className="mt-2 font-heading text-base font-bold text-[#0A1A3F]">{stat.label}</p>
              <p className="mt-1 text-sm text-[#334766]">{stat.sublabel}</p>
            </m.div>
          ))}
        </div>
      </div>
    </section>
  );
};
