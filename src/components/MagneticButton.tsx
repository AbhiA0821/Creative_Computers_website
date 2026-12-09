import React, { useRef, useState } from 'react';
import { useIsDesktop, useIsTouchDevice, useReducedMotion } from '@/hooks/useReducedMotion';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  strength?: number;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  strength = 0.22,
  ...props
}) => {
  const ref = useRef<HTMLButtonElement | null>(null);
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const isTouch = useIsTouchDevice();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const enableMagnetic = isDesktop && !isTouch && !reducedMotion;

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!enableMagnetic || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const y = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({ x, y });
  };

  const handleLeave = () => {
    if (!enableMagnetic) return;
    setOffset({ x: 0, y: 0 });
  };

  return (
    <button
      ref={ref}
      onMouseMove={enableMagnetic ? handleMove : undefined}
      onMouseLeave={enableMagnetic ? handleLeave : undefined}
      style={
        enableMagnetic
          ? {
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
              transition:
                offset.x === 0 && offset.y === 0
                  ? 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)'
                  : 'none',
            }
          : undefined
      }
      className={`press-feedback ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
