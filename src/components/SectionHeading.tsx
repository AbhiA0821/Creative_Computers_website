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
  containerClassName?: string;
  subtitleClassName?: string;
}

/**
 * Unified Section Heading Pattern:
 * Surface-scoped eyebrow -> Heading words reveal -> Short subtext -> 48px Brand Red underline draws L->R.
 */
export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  highlight,
  subtitle,
  align = 'left',
  theme,
  containerClassName = 'max-w-2xl',
  subtitleClassName = 'text-base leading-relaxed max-w-[68ch]',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const active = useSmartInView(ref);
  const reducedMotion = useReducedMotion();
  const isCenter = align === 'center';

  return (
    <div
      ref={ref}
      data-surface={theme}
      className={isCenter ? `text-center mx-auto ${containerClassName}` : containerClassName}
    >
      <m.p
        initial={{ opacity: 0 }}
        animate={active ? { opacity: 1 } : undefined}
        transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE }}
        className="text-xs sm:text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--surface-eyebrow)]"
      >
        {eyebrow}
      </m.p>

      <h2 className="mt-2 font-heading font-bold text-[var(--surface-heading)]">
        <SplitTextReveal text={title} delay={0.05} immediate={active} />{' '}
        {highlight && (
          <SplitTextReveal
            text={highlight}
            delay={0.14}
            immediate={active}
            className="text-gradient"
          />
        )}
      </h2>

      {subtitle && (
        <m.p
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={active ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: MOTION_DURATION.micro, delay: 0.16, ease: MOTION_EASE }}
          className={`mt-3 ${subtitleClassName} text-[var(--surface-body)] ${
            isCenter ? 'mx-auto' : ''
          }`}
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
