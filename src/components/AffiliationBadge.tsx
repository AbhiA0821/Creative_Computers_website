import React from 'react';
import { m } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  AICPE_AFFILIATION,
  getAffiliationNonEmptyFields,
  useValidatedAffiliationLogo,
} from '@/data/affiliations';
import { MOTION_DURATION, MOTION_EASE } from '@/motion';

const LogoMark: React.FC<{
  compact?: boolean;
}> = ({ compact = false }) => {
  const { logoSrc, onLogoLoad, onLogoError } = useValidatedAffiliationLogo(AICPE_AFFILIATION);

  return (
    <div
      className={`rounded-xl bg-white border border-[#0B5FB5]/15 shadow-sm inline-flex items-center justify-center shrink-0 ${
        compact ? 'px-2.5 py-1 max-h-[32px] min-h-[28px]' : 'px-3 py-1.5 max-h-[44px] min-h-[36px]'
      }`}
    >
      {logoSrc ? (
        <img
          src={logoSrc}
          alt={`${AICPE_AFFILIATION.fullName} (${AICPE_AFFILIATION.shortName}) badge`}
          loading="eager"
          decoding="async"
          onLoad={onLogoLoad}
          onError={onLogoError}
          className={`w-auto object-contain ${compact ? 'max-h-[22px]' : 'max-h-[32px]'}`}
        />
      ) : (
        <span
          className={`font-heading font-extrabold tracking-[0.08em] text-[#0A1A3F] leading-none ${
            compact ? 'text-xs' : 'text-sm'
          }`}
        >
          {AICPE_AFFILIATION.shortName}
        </span>
      )}
    </div>
  );
};

export const DesktopHeroAffiliationBadge: React.FC<{
  reducedMotion: boolean;
  isPaused: boolean;
}> = ({ reducedMotion, isPaused }) => {
  const fields = getAffiliationNonEmptyFields(AICPE_AFFILIATION);
  if (!fields.url) return null;

  return (
    <m.div
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: MOTION_DURATION.micro,
        delay: reducedMotion ? 0 : 0.9,
        ease: MOTION_EASE,
      }}
      className="hidden lg:flex flex-col items-end w-full max-w-[300px] self-end relative z-20"
    >
      <div
        className={`w-full ${
          reducedMotion
            ? ''
            : `affiliation-float ${isPaused ? 'affiliation-float-paused' : ''}`
        }`}
      >
        <a
          href={fields.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View AICPE certificate (opens in a new tab)"
          className={`group block w-full p-[1px] rounded-[16px] bg-gradient-to-r from-[#29B6FF]/80 via-[#0B5FB5]/65 to-[#D8403C]/80 shadow-[0_10px_28px_rgba(41,182,255,0.18),0_4px_14px_rgba(6,18,48,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#061230] ${
            reducedMotion
              ? ''
              : 'lg:[@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-[2px] lg:[@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[0_14px_34px_rgba(41,182,255,0.3),0_6px_18px_rgba(216,64,60,0.22)] transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
          }`}
        >
          <div className="relative overflow-hidden rounded-[15px] bg-[#08173A]/95 px-3.5 py-3">
            {!reducedMotion && (
              <span
                aria-hidden="true"
                className="affiliation-shine-once pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg]"
              />
            )}

            <div className="flex items-start justify-between gap-2.5">
              <LogoMark />
              <div className="flex items-center gap-1.5 pt-0.5">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7FD8FF]">
                  AFFILIATION
                </span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 text-[#29B6FF] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </div>
            </div>

            <p className="mt-2.5 text-[13px] font-semibold text-white leading-snug">
              Authorised Training Center of {AICPE_AFFILIATION.shortName}
            </p>

            {fields.atcCode && (
              <span className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#29B6FF]/15 border border-[#29B6FF]/40 text-[#7FD8FF]">
                ATC Code {fields.atcCode}
              </span>
            )}
          </div>
        </a>
      </div>

      <div className="mt-1.5 flex justify-end w-full">
        <Link
          to="/about#affiliation"
          className="inline-flex items-center gap-1 px-1 py-0.5 rounded text-[11.5px] font-medium text-[#B8C4DB] hover:text-[#29B6FF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF]"
        >
          <span>About our affiliation</span>
          <ArrowRight className="w-3 h-3" aria-hidden="true" />
        </Link>
      </div>
    </m.div>
  );
};

export const MobileHeroAffiliationBadge: React.FC<{
  reducedMotion: boolean;
}> = ({ reducedMotion }) => {
  const fields = getAffiliationNonEmptyFields(AICPE_AFFILIATION);
  if (!fields.url) return null;

  return (
    <m.div
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: MOTION_DURATION.micro,
        delay: reducedMotion ? 0 : 0.78,
        ease: MOTION_EASE,
      }}
      className="lg:hidden w-full pt-1"
    >
      <a
        href={fields.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="View AICPE certificate (opens in a new tab)"
        className="block w-full p-[1px] rounded-[14px] bg-gradient-to-r from-[#29B6FF]/75 via-[#0B5FB5]/60 to-[#D8403C]/75 shadow-[0_8px_22px_rgba(6,18,48,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#061230] press-feedback"
      >
        <div className="rounded-[13px] bg-[#08173A]/95 px-3 py-2 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <LogoMark compact />
            <span className="text-xs sm:text-[13px] font-semibold text-white truncate">
              Authorised Training Center of {AICPE_AFFILIATION.shortName}
            </span>
          </div>
          <ArrowUpRight className="w-4 h-4 text-[#29B6FF] shrink-0" aria-hidden="true" />
        </div>
      </a>
    </m.div>
  );
};
