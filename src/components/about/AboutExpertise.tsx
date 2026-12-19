"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useLocale } from "next-intl";
import {
  Building2,
  Clapperboard,
  GraduationCap,
  Hospital,
  Landmark,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import {
  EASE_OUT,
  REVEAL_DISTANCE,
  REVEAL_DURATION,
} from "@/lib/motion";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

export type ExpertiseItem = {
  id: string;
  title: string;
  description: string;
};

type AboutExpertiseProps = {
  title: string;
  subtitle?: string;
  items: ExpertiseItem[];
};

const ICONS: Record<string, LucideIcon> = {
  hospitals: Hospital,
  universities: GraduationCap,
  educational: Building2,
  entertainment: Clapperboard,
  sports: Trophy,
  financial: Landmark,
};

export function AboutExpertise({
  title,
  subtitle,
  items,
}: AboutExpertiseProps) {
  const reduceMotion = useReducedMotion();
  const locale = useLocale();
  const isRtl = locale === "ar";

  return (
    <section className="border-t border-border bg-surface-grid section-padding">
      <div className="container-site">
        <Reveal variant="fadeUp" className="mx-auto mb-14 max-w-2xl text-center md:mb-16">
          <div className="mb-4 flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-brand" />
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            <span className="h-px w-8 bg-brand" />
          </div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-charcoal md:text-4xl text-balance">
            {title}
          </h2>
          {subtitle ? (
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-charcoal-400 md:text-lg">
              {subtitle}
            </p>
          ) : null}
        </Reveal>

        <div className="relative mx-auto max-w-5xl">
          <div
            aria-hidden
            className="pointer-events-none absolute start-1/2 top-0 hidden h-full w-px -translate-x-1/2 bg-charcoal/10 lg:block"
          />

          <ul className="relative space-y-5 lg:space-y-2">
            {items.map((item, index) => {
              const Icon = ICONS[item.id] ?? Building2;
              const alignEnd = index % 2 === 0;
              // Slide from the side the card sits on (logical, RTL-aware).
              const slideX = alignEnd
                ? isRtl
                  ? REVEAL_DISTANCE
                  : -REVEAL_DISTANCE
                : isRtl
                  ? -REVEAL_DISTANCE
                  : REVEAL_DISTANCE;

              return (
                <motion.li
                  key={item.id}
                  className="relative lg:grid lg:grid-cols-2 lg:items-center lg:py-5"
                  initial={
                    reduceMotion
                      ? false
                      : { opacity: 0, y: REVEAL_DISTANCE, scale: 0.97, x: slideX }
                  }
                  whileInView={{ opacity: 1, y: 0, scale: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25, margin: "0px 0px -48px 0px" }}
                  transition={{
                    duration: reduceMotion ? 0 : REVEAL_DURATION,
                    ease: EASE_OUT,
                    delay: reduceMotion ? 0 : 0.05,
                  }}
                >
                  <span
                    aria-hidden
                    className="absolute start-1/2 top-1/2 z-10 hidden h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 lg:block"
                  >
                    <span className="absolute inset-0 rounded-full border-2 border-brand bg-white" />
                    <span className="absolute inset-[4px] rounded-full bg-brand" />
                  </span>

                  <div
                    className={cn(
                      "group",
                      alignEnd
                        ? "lg:col-start-1 lg:pe-12 xl:pe-16"
                        : "lg:col-start-2 lg:ps-12 xl:ps-16"
                    )}
                  >
                    <article
                      className={cn(
                        "relative overflow-hidden border border-border bg-white p-6 transition-all duration-500 hover:-translate-y-1 hover:border-brand/45 hover:shadow-[0_22px_48px_-28px_rgba(45,47,51,0.38)] md:p-8",
                        alignEnd && "lg:text-end"
                      )}
                    >
                      <span
                        aria-hidden
                        className="pointer-events-none absolute -end-10 -top-10 h-32 w-32 rounded-full bg-brand/[0.07] transition-transform duration-500 group-hover:scale-125"
                      />
                      <span
                        aria-hidden
                        className={cn(
                          "absolute top-0 h-full w-1 bg-brand/0 transition-colors duration-500 group-hover:bg-brand",
                          alignEnd ? "end-0" : "start-0"
                        )}
                      />

                      <div
                        className={cn(
                          "relative flex items-start gap-5",
                          alignEnd && "lg:flex-row-reverse"
                        )}
                      >
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-brand text-white transition-transform duration-500 group-hover:scale-105">
                          <Icon
                            className="h-6 w-6"
                            strokeWidth={1.6}
                            aria-hidden
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="font-display text-xs font-semibold tracking-[0.24em] text-brand">
                            {String(index + 1).padStart(2, "0")}
                          </p>
                          <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-charcoal md:text-2xl">
                            {item.title}
                          </h3>
                          <p className="mt-3 text-sm leading-relaxed text-charcoal-400 md:text-base">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <span
                        aria-hidden
                        className={cn(
                          "pointer-events-none absolute bottom-1 font-display text-6xl font-semibold leading-none text-charcoal/[0.04] transition-colors duration-500 group-hover:text-brand/[0.08] md:text-7xl",
                          alignEnd ? "start-2 lg:end-2 lg:start-auto" : "end-2"
                        )}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </article>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
