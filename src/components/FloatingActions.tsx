import React, { useEffect, useState } from 'react';
import { m } from 'framer-motion';
import { Phone } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { siteConfig } from '@/config/siteConfig';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE } from '@/motion';

export const FloatingActions: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [entered, setEntered] = useState(false);
  const [isIdle, setIsIdle] = useState(false);

  // Slide in only after the first paint
  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, []);

  // Gentle WhatsApp attention pulse every 10s only while the user is idle
  useEffect(() => {
    if (reducedMotion) return;
    let idleTimer = window.setTimeout(() => setIsIdle(true), 2500);

    const resetIdle = () => {
      setIsIdle(false);
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => setIsIdle(true), 3500);
    };

    const events: (keyof WindowEventMap)[] = ['scroll', 'mousemove', 'keydown', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetIdle, { passive: true }));

    return () => {
      window.clearTimeout(idleTimer);
      events.forEach((ev) => window.removeEventListener(ev, resetIdle));
    };
  }, [reducedMotion]);

  return (
    <m.div
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
      animate={entered ? { opacity: 1, y: 0 } : undefined}
      transition={
        reducedMotion
          ? { duration: MOTION_DURATION.micro, ease: MOTION_EASE }
          : { type: 'spring', stiffness: 260, damping: 22 }
      }
      className="floating-actions print:hidden fixed bottom-4 left-4 sm:bottom-5 sm:left-6 z-40 flex items-center gap-2.5"
    >
      <a
        href={siteConfig.contact.whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Creative Computers"
        className={`relative h-11 px-3.5 sm:px-4 rounded-full bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-xs inline-flex items-center gap-2 shadow-lg transition-transform hover:scale-105 press-feedback ${
          isIdle && !reducedMotion ? 'animate-whatsapp-pulse' : ''
        }`}
      >
        <FaWhatsapp className="w-5 h-5 shrink-0" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>

      <a
        href={siteConfig.contact.phoneHref}
        aria-label="Call Creative Computers"
        className="h-11 px-3.5 sm:px-4 rounded-full bg-[#C6332F] hover:bg-[#B42A26] text-white font-semibold text-xs inline-flex items-center gap-2 shadow-red-glow transition-transform hover:scale-105 press-feedback"
      >
        <Phone className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline">Call Us</span>
      </a>
    </m.div>
  );
};
