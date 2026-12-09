import React, { useRef } from 'react';
import { m } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE, SplitTextReveal, useSmartInView } from '@/motion';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  highlight?: string;
  subtitle?: string;
  align?: 'left' | 'center';
  theme?: 'dark' | 'light';
}

/**
 * Unified Section Heading Pattern:
 * Cyan eyebrow fades in -> Heading words reveal -> Short subtext -> 48px Brand Red underline draws L->R.
 */
export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  highlight,
  subtitle,
  align = 'left',
  theme = 'dark',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const active = useSmartInView(ref);
  const reducedMotion = useReducedMotion();
  const isCenter = align === 'center';
  const headingColor =
    theme === 'light'
      ? 'text-[#0A1A3F]'
      : 'text-white [.light_&]:text-[#0A1A3F]';
  const subtextColor =
    theme === 'light'
      ? 'text-[#334766]'
      : 'text-[#DCE6F7] [.light_&]:text-[#334766]';

  return (
    <div ref={ref} className={isCenter ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl'}>
      <m.p
        initial={{ opacity: 0 }}
        animate={active ? { opacity: 1 } : undefined}
        transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE }}
        className="text-xs sm:text-[13px] font-semibold uppercase tracking-[0.12em] text-[#29B6FF] [.light_&]:text-[#0B5FB5]"
      >
        {eyebrow}
      </m.p>

      <h2 className={`mt-2 font-heading font-bold ${headingColor}`}>
        <SplitTextReveal text={title} delay={0.05} immediate={active} />{' '}
        {highlight && (
          <SplitTextReveal
            text={highlight}
            delay={0.14}
            immediate={active}
            className="gradient-text-cyan"
          />
        )}
      </h2>

      {subtitle && (
        <m.p
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={active ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: MOTION_DURATION.micro, delay: 0.16, ease: MOTION_EASE }}
          className={`mt-3 text-base leading-relaxed max-w-[68ch] ${isCenter ? 'mx-auto' : ''} ${subtextColor}`}
        >
          {subtitle}
        </m.p>
      )}

      <m.div
        initial={reducedMotion ? { opacity: 0 } : { scaleX: 0, opacity: 0.9 }}
        animate={active ? (reducedMotion ? { opacity: 1 } : { scaleX: 1, opacity: 1 }) : undefined}
        transition={{ duration: MOTION_DURATION.reveal, delay: 0.22, ease: MOTION_EASE }}
        style={{ transformOrigin: isCenter ? '50% 50%' : '0% 50%' }}
        className={`mt-4 h-1 w-12 rounded-full bg-[#D8403C] ${isCenter ? 'mx-auto' : ''}`}
        aria-hidden="true"
      />
    </div>
  );
};
