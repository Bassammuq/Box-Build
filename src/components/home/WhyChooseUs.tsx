"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { StrengthsCarousel } from "@/components/home/StrengthsCarousel";
import { EASE_OUT, REVEAL_DISTANCE, REVEAL_DURATION, viewportOnce } from "@/lib/motion";

type WhyChooseUsProps = {
  strengthsBody: string;
};

export function WhyChooseUs({ strengthsBody }: WhyChooseUsProps) {
  const t = useTranslations("about");
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-surface-grid py-24 md:py-32">
      <div className="container-site relative">
        <motion.div
          className="mx-auto mb-16 max-w-2xl text-center md:mb-20"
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
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.32em] text-brand">
              {t("values.title")}
            </p>
            <span className="h-px w-8 bg-brand" />
          </div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-charcoal md:text-4xl lg:text-5xl text-balance">
            {t("strengths.title")}
          </h2>
          {strengthsBody ? (
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-charcoal-400 md:text-lg">
              {strengthsBody}
            </p>
          ) : null}
        </motion.div>

        <StrengthsCarousel />
      </div>
    </section>
  );
}
