"use client";

import { useRef } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useTranslations } from "next-intl";
import {
  Clock3,
  HardHat,
  Landmark,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { EASE_OUT, REVEAL_DISTANCE, REVEAL_DURATION } from "@/lib/motion";
import { cn } from "@/lib/utils";

type StrengthKey =
  | "quality"
  | "safety"
  | "deadlines"
  | "vision2030"
  | "talent";

const STRENGTHS: { key: StrengthKey; icon: LucideIcon }[] = [
  { key: "quality", icon: Sparkles },
  { key: "safety", icon: ShieldCheck },
  { key: "deadlines", icon: Clock3 },
  { key: "vision2030", icon: Landmark },
  { key: "talent", icon: HardHat },
];

export function StrengthsCarousel() {
  const t = useTranslations("about");
  const reduceMotion = useReducedMotion();
  const timelineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 0.7", "end 0.45"],
  });

  const lineProgress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div
      ref={timelineRef}
      className="relative mx-auto max-w-3xl"
      role="list"
      aria-label={t("strengths.title")}
    >
      {/* Track + animated progress line */}
      <div
        aria-hidden
        className="absolute start-5 top-3 bottom-3 w-px bg-charcoal/10 md:start-7"
      />
      {!reduceMotion ? (
        <motion.div
          aria-hidden
          className="absolute start-5 top-3 bottom-3 w-px origin-top bg-brand md:start-7"
          style={{ scaleY: lineProgress }}
        />
      ) : (
        <div
          aria-hidden
          className="absolute start-5 top-3 bottom-3 w-px bg-brand/40 md:start-7"
        />
      )}

      <ol className="relative space-y-16 md:space-y-24">
        {STRENGTHS.map(({ key, icon }, index) => (
          <StrengthItem
            key={key}
            index={index}
            icon={icon}
            title={t(`values.items.${key}`)}
            description={t(`values.details.${key}`)}
            reduceMotion={!!reduceMotion}
          />
        ))}
      </ol>
    </div>
  );
}

function StrengthItem({
  index,
  icon: Icon,
  title,
  description,
  reduceMotion,
}: {
  index: number;
  icon: LucideIcon;
  title: string;
  description: string;
  reduceMotion: boolean;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const revealed = useInView(ref, {
    once: true,
    amount: 0.35,
    margin: "0px 0px -10% 0px",
  });
  const active = useInView(ref, {
    amount: 0.55,
    margin: "-15% 0px -25% 0px",
  });

  return (
    <motion.li
      ref={ref}
      role="listitem"
      className="relative ps-14 md:ps-20"
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: REVEAL_DISTANCE, scale: 0.985 }
      }
      animate={
        revealed || reduceMotion
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: REVEAL_DISTANCE, scale: 0.985 }
      }
      transition={{
        duration: reduceMotion ? 0 : REVEAL_DURATION,
        ease: EASE_OUT,
        delay: reduceMotion ? 0 : 0.04,
      }}
    >
      {/* Timeline node */}
      <span
        aria-hidden
        className={cn(
          "absolute start-2.5 top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 bg-[#f7f8f9] transition-colors duration-500 md:start-4 md:h-7 md:w-7",
          active
            ? "border-brand bg-brand text-white shadow-[0_0_0_6px_rgba(1,166,176,0.15)]"
            : "border-charcoal/20 text-transparent"
        )}
      >
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full bg-white transition-opacity duration-500",
            active ? "opacity-100" : "opacity-0"
          )}
        />
      </span>

      <article
        className={cn(
          "transition-colors duration-500",
          active ? "text-charcoal" : "text-charcoal/70"
        )}
      >
        <div className="mb-5 flex items-center gap-4">
          <div
            className={cn(
              "flex h-12 w-12 items-center justify-center transition-colors duration-500",
              active ? "bg-brand text-white" : "bg-brand/10 text-brand"
            )}
          >
            <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
          </div>
          <p
            className={cn(
              "font-display text-sm font-semibold tracking-[0.2em] transition-colors duration-500",
              active ? "text-brand" : "text-charcoal/30"
            )}
          >
            {String(index + 1).padStart(2, "0")}
          </p>
        </div>

        <h3
          className={cn(
            "font-display text-2xl font-semibold tracking-tight transition-colors duration-500 md:text-3xl lg:text-[2.1rem]",
            active ? "text-charcoal" : "text-charcoal/55"
          )}
        >
          {title}
        </h3>

        <p
          className={cn(
            "mt-4 max-w-xl text-base leading-relaxed transition-colors duration-500 md:text-lg",
            active ? "text-charcoal-400" : "text-charcoal/40"
          )}
        >
          {description}
        </p>

        {/* Subtle underline accent when active */}
        <span
          aria-hidden
          className={cn(
            "mt-6 block h-px w-16 origin-start bg-brand transition-all duration-500",
            active ? "scale-x-100 opacity-100" : "scale-x-50 opacity-0"
          )}
        />
      </article>
    </motion.li>
  );
}
