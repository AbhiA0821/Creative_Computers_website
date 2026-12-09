import React from 'react';

interface SectionDividerProps {
  fromColor: string;
  toColor: string;
  variant?: 'wave' | 'diagonal';
  flip?: boolean;
}

/**
 * Smooth SVG wave or diagonal transition between alternating dark & light bands.
 */
export const SectionDivider: React.FC<SectionDividerProps> = ({
  fromColor,
  toColor,
  variant = 'wave',
  flip = false,
}) => {
  return (
    <div
      className="relative w-full overflow-hidden leading-none select-none pointer-events-none -my-px"
      style={{ backgroundColor: fromColor }}
      aria-hidden="true"
    >
      {variant === 'wave' ? (
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className={`w-full h-10 sm:h-16 block ${flip ? 'scale-x-[-1]' : ''}`}
        >
          <path
            d="M0,28 C320,76 720,-8 1440,42 L1440,72 L0,72 Z"
            fill={toColor}
          />
        </svg>
      ) : (
        <svg
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          className={`w-full h-8 sm:h-14 block ${flip ? 'scale-x-[-1]' : ''}`}
        >
          <polygon points="0,56 1440,0 1440,56" fill={toColor} />
        </svg>
      )}
    </div>
  );
};
