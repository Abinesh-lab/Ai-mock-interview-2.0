/**
 * Motion animation variants & utilities
 * Designed for hardware-accelerated transform & opacity performance
 */

export const easeSmooth = [0.25, 0.1, 0.25, 1.0];

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: (custom = {}) => ({
    opacity: 1,
    transition: { duration: custom.duration || 0.4, ease: easeSmooth, delay: custom.delay || 0 },
  }),
};

export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (custom = {}) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: custom.duration || 0.5,
      ease: easeSmooth,
      delay: custom.delay || 0,
    },
  }),
};

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: (custom = {}) => ({
    opacity: 1,
    scale: 1,
    transition: {
      duration: custom.duration || 0.45,
      ease: easeSmooth,
      delay: custom.delay || 0,
    },
  }),
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: { duration: 0.25, ease: easeSmooth },
  },
};

export const slideFromLeft = {
  hidden: { opacity: 0, x: -36 },
  visible: (custom = {}) => ({
    opacity: 1,
    x: 0,
    transition: { duration: custom.duration || 0.55, ease: easeSmooth, delay: custom.delay || 0 },
  }),
};

export const slideFromRight = {
  hidden: { opacity: 0, x: 36 },
  visible: (custom = {}) => ({
    opacity: 1,
    x: 0,
    transition: { duration: custom.duration || 0.55, ease: easeSmooth, delay: custom.delay || 0 },
  }),
};

export const staggerContainer = (staggerChildren = 0.08, delayChildren = 0) => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});

export const wordStagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
    },
  },
};

export const wordVariant = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: easeSmooth,
    },
  },
};

export const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: easeSmooth },
  },
  exit: {
    opacity: 0,
    y: -12,
    transition: { duration: 0.2, ease: easeSmooth },
  },
};

