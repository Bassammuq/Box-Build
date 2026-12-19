import type { Transition, Variants } from "framer-motion";

export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Premium scroll-reveal timing used site-wide. */
export const REVEAL_DURATION = 0.7;
export const REVEAL_DISTANCE = 28;
export const STAGGER_DELAY = 0.12;
export const STAGGER_CHILD_DELAY = 0.08;

export const defaultTransition: Transition = {
  duration: REVEAL_DURATION,
  ease: [...EASE_OUT],
};

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function motionSafeTransition(
  transition: Transition = defaultTransition
): Transition {
  if (prefersReducedMotion()) {
    return { duration: 0 };
  }
  return transition;
}

export const viewportOnce = {
  once: true,
  amount: 0.15,
  margin: "0px 0px -40px 0px",
} as const;

/** More lenient root for tall staggered grids (cards/lists). */
export const viewportOnceStagger = {
  once: true,
  amount: 0.05,
  margin: "0px 0px -24px 0px",
} as const;

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: motionSafeTransition({
      duration: REVEAL_DURATION,
      ease: EASE_OUT,
    }),
  },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: REVEAL_DISTANCE, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: motionSafeTransition({
      duration: REVEAL_DURATION,
      ease: EASE_OUT,
    }),
  },
};

/** @deprecated Prefer fadeUp — kept for existing imports. */
export const slideUp = fadeUp;

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: motionSafeTransition({
      duration: REVEAL_DURATION,
      ease: EASE_OUT,
    }),
  },
};

export const imageReveal: Variants = {
  hidden: { opacity: 0, scale: 1.04, y: 16 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: motionSafeTransition({
      duration: 0.8,
      ease: EASE_OUT,
    }),
  },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: prefersReducedMotion() ? 0 : STAGGER_DELAY,
      delayChildren: prefersReducedMotion() ? 0 : STAGGER_CHILD_DELAY,
    },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: REVEAL_DISTANCE, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: motionSafeTransition({
      duration: REVEAL_DURATION,
      ease: EASE_OUT,
    }),
  },
};

/** Logical start → slide in from the start edge (flips in RTL). */
export function slideFromStart(isRtl = false): Variants {
  const x = isRtl ? REVEAL_DISTANCE : -REVEAL_DISTANCE;
  return {
    hidden: { opacity: 0, x, y: 12, scale: 0.985 },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: motionSafeTransition({
        duration: REVEAL_DURATION,
        ease: EASE_OUT,
      }),
    },
  };
}

/** Logical end → slide in from the end edge (flips in RTL). */
export function slideFromEnd(isRtl = false): Variants {
  const x = isRtl ? -REVEAL_DISTANCE : REVEAL_DISTANCE;
  return {
    hidden: { opacity: 0, x, y: 12, scale: 0.985 },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: motionSafeTransition({
        duration: REVEAL_DURATION,
        ease: EASE_OUT,
      }),
    },
  };
}

export const fadeStart = slideFromStart(false);
export const fadeEnd = slideFromEnd(false);
