"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight } from "lucide-react";
import { isRuntimeMediaUrl } from "@/lib/media-url";
import { EASE_OUT, REVEAL_DISTANCE, REVEAL_DURATION, viewportOnce } from "@/lib/motion";

type CTASectionProps = {
  imageSrc?: string;
};

export function CTASection({
  imageSrc = "/images/cta/cta-bg.jpg",
}: CTASectionProps) {
  const t = useTranslations("home.cta");
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-charcoal-900">
      <Image
        src={imageSrc}
        alt=""
        fill
        className="object-cover opacity-25"
        sizes="100vw"
        unoptimized={isRuntimeMediaUrl(imageSrc)}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-charcoal-900 via-charcoal-900/90 to-brand-800/60" />
      <div className="absolute inset-0 bg-noise opacity-40" />

      {/* Brand geometry */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 start-0 w-1 bg-brand md:w-1.5"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -end-16 -top-16 h-64 w-64 rounded-full border border-brand/20"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -end-8 top-8 h-40 w-40 rounded-full bg-brand/15 blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 start-0 h-px w-full bg-gradient-to-r from-brand via-brand/30 to-transparent"
      />

      <div className="container-site relative py-24 md:py-32">
        <motion.div
          className="mx-auto max-w-3xl text-center"
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: REVEAL_DISTANCE, scale: 0.985 }
          }
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={viewportOnce}
          transition={{ duration: REVEAL_DURATION, ease: EASE_OUT }}
        >
          <div className="mb-6 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-brand" />
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            <span className="h-px w-10 bg-brand/40" />
          </div>

          <h2 className="font-display text-3xl font-semibold tracking-tight text-white md:text-4xl lg:text-5xl text-balance">
            {t("title")}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/70 md:text-lg">
            {t("subtitle")}
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/contact"
              className="group relative inline-flex items-center justify-center gap-2 overflow-hidden bg-brand px-8 py-3.5 text-sm font-semibold uppercase tracking-wider text-white transition-all duration-300 hover:bg-brand-400 hover:shadow-[0_18px_40px_-14px_rgba(1,166,176,0.85)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal"
            >
              <span className="relative z-10">{t("button")}</span>
              <ArrowUpRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              <span
                aria-hidden
                className="absolute inset-0 translate-y-full bg-white/15 transition-transform duration-300 group-hover:translate-y-0"
              />
            </Link>

            <Link
              href="/projects"
              className="group inline-flex items-center justify-center gap-2 border border-white/35 bg-transparent px-8 py-3.5 text-sm font-semibold uppercase tracking-wider text-white transition-all duration-300 hover:border-brand hover:bg-brand/10 hover:text-brand-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              {t("secondary")}
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
