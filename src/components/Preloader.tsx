import React, { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { BrandLogo } from './BrandLogo';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_EASE } from '@/motion';

export const Preloader: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !sessionStorage.getItem('cc-preloaded');
  });

  useEffect(() => {
    if (!visible) return;
    const timeout = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem('cc-preloaded', '1');
    }, reducedMotion ? 60 : 120);
    return () => clearTimeout(timeout);
  }, [visible, reducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <m.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2, ease: MOTION_EASE } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center hero-gradient-bg"
          aria-label="Loading Creative Computers"
        >
          <m.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, ease: MOTION_EASE }}
            className="flex flex-col items-center gap-5"
          >
            <div className="p-6 rounded-[20px] glass-card-dark">
              <BrandLogo spinGear variant="dark-surface" />
            </div>
            <div className="flex flex-col items-center gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#29B6FF]">
                Master in Training &amp; Placement
              </p>
              <div className="w-48 h-1 rounded-full bg-[#061230] overflow-hidden border border-white/15">
                <m.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '0%' }}
                  transition={{ duration: reducedMotion ? 0.12 : 0.8, ease: MOTION_EASE }}
                  className="h-full w-full bg-gradient-to-r from-[#29B6FF] via-[#0B5FB5] to-[#D8403C]"
                />
              </div>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
};
