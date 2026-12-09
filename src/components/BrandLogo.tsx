import React from 'react';
import { FOUNDED_YEAR } from '@/config/siteConfig';

interface BrandLogoProps {
  className?: string;
  compact?: boolean;
  spinGear?: boolean;
  variant?: 'navbar' | 'adaptive' | 'dark-surface';
  showSinceBadge?: boolean;
}

/**
 * Crisp, uncropped Creative Computers / Creative Training vector emblem:
 * - In 'navbar' mode, colors bind strictly to --nav-text and --nav-subtext
 *   so section colors never leak into the navbar logo.
 * - Generous viewBox padding ensures swoosh and gear teeth never crop.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  compact = false,
  spinGear = false,
  variant = 'adaptive',
  showSinceBadge = true,
}) => {
  const titleStyle =
    variant === 'navbar'
      ? { color: 'var(--nav-text)' }
      : variant === 'dark-surface'
        ? { color: '#FFFFFF' }
        : undefined;

  const subStyle =
    variant === 'navbar'
      ? { color: 'var(--nav-subtext)' }
      : variant === 'dark-surface'
        ? { color: '#DCE6F7' }
        : undefined;

  const titleClass =
    variant === 'adaptive' ? 'text-white [.light_&]:text-[#0A1A3F]' : '';
  const subClass =
    variant === 'adaptive' ? 'text-[#DCE6F7] [.light_&]:text-[#334766]' : '';

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none shrink-0 ${className}`}>
      <svg
        viewBox="-6 -6 132 126"
        className="h-10 sm:h-11 w-auto shrink-0 overflow-visible"
        aria-hidden="true"
      >
        {/* Red Swoosh / Arc */}
        <path
          d="M52 10C28 32 20 66 32 90C20 96 10 101 8 103C24 114 72 114 102 88C76 98 50 90 42 66C36 48 44 26 58 14L52 10Z"
          fill="#D8403C"
        />
        {/* Blue Gear with Cyan Circuit Lines */}
        <g
          transform="translate(76, 48)"
          className={spinGear ? 'origin-[76px_48px] animate-[spin_10s_linear_infinite]' : ''}
        >
          <path
            d="M0 -34L6 -34L8 -26C11 -25 14 -24 17 -22L23 -27L28 -22L23 -16C25 -13 26 -10 27 -7L35 -5L35 2L27 4C26 7 25 10 23 13L28 19L23 24L17 19C14 21 11 22 8 23L6 31L-1 31L-3 23C-6 22 -9 21 -12 19L-18 24L-23 19L-18 13C-20 10 -21 7 -22 4L-30 2L-30 -5L-22 -7C-21 -10 -20 -13 -18 -16L-23 -22L-18 -27L-12 -22C-9 -24 -6 -25 -3 -26L-1 -34Z"
            fill="#0B5FB5"
            stroke="#29B6FF"
            strokeWidth="1.6"
          />
          <circle cx="2" cy="-1" r="14" fill="#061230" stroke="#29B6FF" strokeWidth="2" />
          <path
            d="M2 -15V-7M2 5V13M-12 -1H-4M8 -1H16M-7 -10L-3 -6M11 8L7 4M11 -10L7 -6M-7 8L-3 4"
            stroke="#29B6FF"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle cx="2" cy="-1" r="4.5" fill="#D8403C" stroke="#FFFFFF" strokeWidth="1" />
        </g>
      </svg>

      {!compact && (
        <div className="flex flex-col leading-tight min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              style={titleStyle}
              className={`font-heading text-sm sm:text-[17px] font-extrabold tracking-tight whitespace-nowrap ${titleClass}`}
            >
              CREATIVE Computers
            </span>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span
              style={subStyle}
              className={`text-[11px] font-medium whitespace-nowrap ${subClass}`}
            >
              Training &amp; Placement
            </span>
            {showSinceBadge && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#C6332F] text-white whitespace-nowrap shadow-sm">
                Since {FOUNDED_YEAR}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
