"use client";

import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { fadeIn, motionSafeTransition, slideUp } from "@/lib/motion";

type HeroProps = {
  headline: string;
  subheadline: string;
  imageSrc?: string;
};

export function Hero({
  headline,
  subheadline,
  imageSrc = "/images/hero/hero-main.jpg",
}: HeroProps) {
  const t = useTranslations("home.hero");
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const parallaxY = useTransform(scrollY, [0, 900], [0, 160]);
  const parallaxScale = useTransform(scrollY, [0, 900], [1, 1.08]);
  const fadeOverlay = useTransform(scrollY, [0, 550], [1, 0.4]);
  const contentY = useTransform(scrollY, [0, 400], [0, 60]);
  const contentOpacity = useTransform(scrollY, [0, 350], [1, 0.35]);

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: motionSafeTransition({
        staggerChildren: reduceMotion ? 0 : 0.16,
        delayChildren: reduceMotion ? 0 : 0.25,
      }),
    },
  };

  return (
    <section className="relative min-h-[94vh] w-full overflow-hidden bg-charcoal-900">
      {/* Parallax photographic plane */}
      <motion.div
        className="absolute inset-0"
        style={
          reduceMotion
            ? undefined
            : { y: parallaxY, scale: parallaxScale, opacity: fadeOverlay }
        }
        // Scale-only entrance: the photo must be visible in the server-rendered
        // HTML (an opacity:0 start hides the LCP image until JS hydrates + fades in).
        initial={reduceMotion ? false : { scale: 1.12 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="absolute inset-0 ltr:-scale-x-100">
          <Image
            src={imageSrc}
            alt=""
            fill
            priority
            loading="eager"
            fetchPriority="high"
            className="object-cover object-left opacity-45 md:opacity-100"
            sizes="100vw"
            unoptimized={
              imageSrc.startsWith("/api/media/") ||
              imageSrc.startsWith("/uploads/")
            }
          />
        </div>
      </motion.div>

      {/* Animated gradient veil */}
      {!reduceMotion ? (
        <motion.div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-br from-brand/25 via-transparent to-brand/10"
          animate={{ opacity: [0.35, 0.55, 0.35] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
      ) : null}

      <div className="absolute inset-0 bg-gradient-to-r from-charcoal-900/95 via-charcoal-900/60 to-charcoal-900/20 ltr:bg-gradient-to-r rtl:bg-gradient-to-l" />
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900 via-transparent to-charcoal-900/50" />
      <div className="absolute inset-0 bg-noise opacity-50" />

      {/* Moving architectural grid */}
      {!reduceMotion ? (
        <motion.div
          aria-hidden
          className="absolute inset-0 bg-grid-arch opacity-[0.12]"
          animate={{ backgroundPosition: ["0px 0px", "64px 64px"] }}
          transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
        />
      ) : (
        <div aria-hidden className="absolute inset-0 bg-grid-arch opacity-[0.08]" />
      )}

      {/* Soft brand accent line */}
      {!reduceMotion ? (
        <motion.span
          aria-hidden
          className="absolute bottom-[28%] start-[8%] h-px w-32 bg-gradient-to-r from-brand to-transparent"
          animate={{ scaleX: [0.6, 1, 0.6], opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
      ) : null}

      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 start-0 w-1 bg-brand md:w-1.5"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 start-0 h-px w-full bg-gradient-to-r from-brand via-brand/40 to-transparent"
      />

      <motion.div
        className="container-site relative flex min-h-[94vh] flex-col justify-end pb-20 pt-32 md:pb-28 md:pt-36"
        style={reduceMotion ? undefined : { y: contentY, opacity: contentOpacity }}
      >
        <motion.div
          className="max-w-3xl"
          variants={container}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={slideUp} className="mb-6 flex items-center gap-3">
            <motion.span
              className="section-rule origin-left"
              initial={reduceMotion ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            />
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-300">
              {t("badge")}
            </p>
          </motion.div>

          <motion.h1
            variants={slideUp}
            className="font-display text-[2.75rem] font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl text-balance"
          >
            {headline}
          </motion.h1>

          <motion.p
            variants={slideUp}
            className="mt-7 max-w-xl text-base leading-relaxed text-white/75 md:text-lg"
          >
            {subheadline}
          </motion.p>

          <motion.div variants={fadeIn} className="mt-11 flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="btn-primary shadow-[0_12px_40px_-12px_rgba(1,166,176,0.65)]"
            >
              {t("ctaPrimary")}
            </Link>
            <Link href="/projects" className="btn-secondary">
              {t("ctaSecondary")}
            </Link>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}
