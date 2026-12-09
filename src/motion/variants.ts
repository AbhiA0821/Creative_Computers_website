import type { Variants } from 'framer-motion';
import { MOTION_DURATION, MOTION_EASE, MOTION_STAGGER } from './tokens';

export function makeFadeUpVariant(
  reducedMotion: boolean,
  distance = 20,
  duration: number = MOTION_DURATION.reveal
): Variants {
  if (reducedMotion) {
    return {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { duration: MOTION_DURATION.micro, ease: MOTION_EASE },
      },
    };
  }

  return {
    hidden: { opacity: 0, y: distance },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration, ease: MOTION_EASE },
    },
  };
}

export function makeStaggerContainerVariant(
  reducedMotion: boolean,
  isMobile: boolean,
  staggerDesktop: number = MOTION_STAGGER.cards
): Variants {
  const staggerChildren = reducedMotion
    ? 0.02
    : isMobile
      ? Math.min(staggerDesktop, MOTION_STAGGER.cardsMobile)
      : staggerDesktop;

  return {
    hidden: {},
    visible: {
      transition: {
        staggerChildren,
      },
    },
  };
}

export function makePageTransitionVariant(reducedMotion: boolean): Variants {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: MOTION_DURATION.micro, ease: MOTION_EASE } },
      exit: { opacity: 0, transition: { duration: 0.2, ease: MOTION_EASE } },
    };
  }

  return {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0, transition: { duration: MOTION_DURATION.micro, ease: MOTION_EASE } },
    exit: { opacity: 0, y: -10, transition: { duration: 0.24, ease: MOTION_EASE } },
  };
}
