/**
 * Shared Motion Tokens — Creative Computers
 * Easing: cubic-bezier(0.22, 1, 0.36, 1)
 * Durations: 0.4s (micro), 0.7s (reveal), 1.1s (hero)
 */

export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION_DURATION = {
  press: 0.15,
  micro: 0.4,
  reveal: 0.7,
  hero: 1.1,
} as const;

export const MOTION_STAGGER = {
  cards: 0.06,
  cardsMobile: 0.035,
  words: 0.055,
  chips: 0.045,
} as const;

export const VIEWPORT_CONFIG = {
  once: true,
  margin: '-80px',
} as const;
