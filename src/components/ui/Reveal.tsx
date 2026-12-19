"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useLocale } from "next-intl";
import {
  EASE_OUT,
  REVEAL_DURATION,
  fadeIn,
  fadeUp,
  imageReveal,
  scaleIn,
  slideFromEnd,
  slideFromStart,
  staggerContainer,
  staggerItem,
  viewportOnce,
  viewportOnceStagger,
} from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { Variants } from "framer-motion";

export type RevealVariant =
  | "fade"
  | "fadeUp"
  | "slide"
  | "fadeStart"
  | "fadeEnd"
  | "scale"
  | "image"
  | "stagger";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  variant?: RevealVariant;
  as?: "div" | "section" | "article" | "ul" | "li";
  delay?: number;
};

function resolveVariants(
  variant: RevealVariant,
  isRtl: boolean,
  reduceMotion: boolean | null,
  delay: number
): Variants {
  const base =
    variant === "fade"
      ? fadeIn
      : variant === "scale"
        ? scaleIn
        : variant === "image"
          ? imageReveal
          : variant === "stagger"
            ? staggerContainer
            : variant === "fadeStart"
              ? slideFromStart(isRtl)
              : variant === "fadeEnd"
                ? slideFromEnd(isRtl)
                : fadeUp; // slide / fadeUp

  if (variant === "stagger" || delay === 0) return base;

  const visible = base.visible;
  if (!visible || typeof visible !== "object") return base;

  return {
    ...base,
    visible: {
      ...visible,
      transition: reduceMotion
        ? { duration: 0 }
        : {
            duration: REVEAL_DURATION,
            ease: EASE_OUT,
            delay,
            ...((visible as { transition?: object }).transition ?? {}),
          },
    },
  };
}

export function Reveal({
  children,
  className,
  variant = "fadeUp",
  as = "div",
  delay = 0,
}: RevealProps) {
  const reduceMotion = useReducedMotion();
  const locale = useLocale();
  const isRtl = locale === "ar";
  const Component = motion[as];
  const variants = resolveVariants(variant, isRtl, reduceMotion, delay);

  return (
    <Component
      className={cn(className)}
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={variant === "stagger" ? viewportOnceStagger : viewportOnce}
      variants={variants}
    >
      {children}
    </Component>
  );
}

export function RevealItem({
  children,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "li" | "article";
}) {
  const Component = motion[as];
  return (
    <Component className={cn(className)} variants={staggerItem}>
      {children}
    </Component>
  );
}
