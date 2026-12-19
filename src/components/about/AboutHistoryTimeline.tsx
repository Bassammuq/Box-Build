"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  Building2,
  Flag,
  Landmark,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import {
  EASE_OUT,
  REVEAL_DISTANCE,
  REVEAL_DURATION,
  STAGGER_DELAY,
  viewportOnce,
} from "@/lib/motion";

export type HistoryMilestone = {
  id: string;
  year: string;
  title: string;
  description: string;
};

type AboutHistoryTimelineProps = {
  title: string;
  lead: string;
  milestones: HistoryMilestone[];
};

const ICONS: LucideIcon[] = [Flag, Building2, Landmark, Sparkles];

export function AboutHistoryTimeline({
  title,
  lead,
  milestones,
}: AboutHistoryTimelineProps) {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, {
    once: true,
    amount: 0.25,
    margin: "0px 0px -8% 0px",
  });

  const show = inView || !!reduceMotion;

  return (
    <section className="section-padding">
      <div className="container-site">
        <motion.div
          className="mx-auto mb-12 max-w-2xl text-center md:mb-16"
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: REVEAL_DISTANCE, scale: 0.985 }
          }
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={viewportOnce}
          transition={{ duration: REVEAL_DURATION, ease: EASE_OUT }}
        >
          <div className="mb-4 flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-brand" />
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            <span className="h-px w-8 bg-brand" />
          </div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-charcoal md:text-4xl text-balance">
            {title}
          </h2>
          {lead ? (
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-charcoal-400 md:text-lg">
              {lead}
            </p>
          ) : null}
        </motion.div>

        <div ref={sectionRef} role="list" aria-label={title}>
          {/* Desktop / tablet: horizontal timeline */}
          <div className="relative hidden md:block">
            {/* Base line */}
            <div
              aria-hidden
              className="absolute start-0 end-0 top-7 h-px bg-charcoal/10"
            />
            {/* Animated brand line */}
            <motion.div
              aria-hidden
              className="absolute start-0 top-7 h-px origin-start bg-brand"
              initial={{ scaleX: 0 }}
              animate={show ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.9,
                ease: EASE_OUT,
                delay: reduceMotion ? 0 : 0.05,
              }}
              style={{ width: "100%" }}
            />

            <ol className="relative grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-5">
              {milestones.map((item, index) => (
                <HorizontalMilestone
                  key={item.id}
                  index={index}
                  year={item.year}
                  title={item.title}
                  description={item.description}
                  icon={ICONS[index % ICONS.length]}
                  show={show}
                  reduceMotion={!!reduceMotion}
                />
              ))}
            </ol>
          </div>

          {/* Mobile: stacked cards with progressive reveal */}
          <ol className="relative space-y-5 md:hidden">
            <div
              aria-hidden
              className="absolute start-5 top-2 bottom-2 w-px bg-charcoal/10"
            />
            <motion.div
              aria-hidden
              className="absolute start-5 top-2 w-px origin-top bg-brand"
              initial={{ scaleY: 0 }}
              animate={show ? { scaleY: 1 } : { scaleY: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.85,
                ease: EASE_OUT,
              }}
              style={{ bottom: 8 }}
            />
            {milestones.map((item, index) => (
              <MobileMilestone
                key={item.id}
                index={index}
                year={item.year}
                title={item.title}
                description={item.description}
                icon={ICONS[index % ICONS.length]}
                show={show}
                reduceMotion={!!reduceMotion}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function HorizontalMilestone({
  index,
  year,
  title,
  description,
  icon: Icon,
  show,
  reduceMotion,
}: {
  index: number;
  year: string;
  title: string;
  description: string;
  icon: LucideIcon;
  show: boolean;
  reduceMotion: boolean;
}) {
  return (
    <motion.li
      role="listitem"
      className="group relative flex flex-col pt-14"
      initial={
        reduceMotion ? false : { opacity: 0, y: REVEAL_DISTANCE, scale: 0.985 }
      }
      animate={
        show
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: REVEAL_DISTANCE, scale: 0.985 }
      }
      transition={{
        duration: reduceMotion ? 0 : REVEAL_DURATION,
        ease: EASE_OUT,
        delay: reduceMotion ? 0 : 0.15 + index * STAGGER_DELAY,
      }}
    >
      {/* Node on the horizontal line */}
      <span
        aria-hidden
        className="absolute start-1/2 top-7 z-10 flex h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
      >
        <span className="absolute h-3.5 w-3.5 rounded-full border-2 border-brand bg-white transition-shadow duration-500 group-hover:shadow-[0_0_0_6px_rgba(1,166,176,0.15)]" />
        <span className="relative h-1.5 w-1.5 rounded-full bg-brand" />
      </span>

      <article className="flex h-full flex-col border border-border bg-white p-5 transition-all duration-500 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_18px_40px_-28px_rgba(45,47,51,0.35)] lg:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex h-11 w-11 items-center justify-center bg-brand/10 text-brand transition-colors duration-500 group-hover:bg-brand group-hover:text-white">
            <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
          </div>
          <p className="font-display text-xs font-semibold tracking-[0.2em] text-brand">
            {String(index + 1).padStart(2, "0")}
          </p>
        </div>

        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-charcoal/40">
          {year}
        </p>
        <h3 className="mt-2 font-display text-lg font-semibold tracking-tight text-charcoal md:text-xl">
          {title}
        </h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-charcoal-400">
          {description}
        </p>
        <span
          aria-hidden
          className="mt-5 block h-px w-10 origin-start bg-brand transition-all duration-500 group-hover:w-16"
        />
      </article>
    </motion.li>
  );
}

function MobileMilestone({
  index,
  year,
  title,
  description,
  icon: Icon,
  show,
  reduceMotion,
}: {
  index: number;
  year: string;
  title: string;
  description: string;
  icon: LucideIcon;
  show: boolean;
  reduceMotion: boolean;
}) {
  return (
    <motion.li
      role="listitem"
      className="relative ps-12"
      initial={
        reduceMotion ? false : { opacity: 0, y: REVEAL_DISTANCE, scale: 0.985 }
      }
      animate={
        show
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: REVEAL_DISTANCE, scale: 0.985 }
      }
      transition={{
        duration: reduceMotion ? 0 : REVEAL_DURATION,
        ease: EASE_OUT,
        delay: reduceMotion ? 0 : 0.12 + index * STAGGER_DELAY,
      }}
    >
      <span
        aria-hidden
        className="absolute start-[1.05rem] top-6 z-10 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-brand bg-white"
      />

      <article className="border border-border bg-white p-5 transition-colors duration-300 active:border-brand/40">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center bg-brand/10 text-brand">
            <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          </div>
          <div>
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-brand">
              {year}
            </p>
            <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-charcoal/30">
              {String(index + 1).padStart(2, "0")}
            </p>
          </div>
        </div>
        <h3 className="font-display text-lg font-semibold tracking-tight text-charcoal">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-charcoal-400">
          {description}
        </p>
      </article>
    </motion.li>
  );
}
