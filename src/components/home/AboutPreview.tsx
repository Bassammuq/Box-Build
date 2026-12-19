"use client";

import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight } from "lucide-react";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { EASE_OUT, REVEAL_DISTANCE, REVEAL_DURATION, viewportOnce } from "@/lib/motion";

export type HomeStats = {
  years: number;
  projects: number;
  clients: number;
  expertise: number;
};

type AboutPreviewProps = {
  body: string;
  stats: HomeStats;
  imageSrc?: string;
};

const springConfig = { stiffness: 160, damping: 22, mass: 0.6 };

function AboutPreviewImage({
  title,
  imageSrc = "/images/hero/about-preview.jpg",
}: {
  title: string;
  imageSrc?: string;
}) {
  const reduceMotion = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const [canHoverTilt, setCanHoverTilt] = useState(false);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const scale = useMotionValue(1);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const glareOpacity = useMotionValue(0);

  const springRotateX = useSpring(rotateX, springConfig);
  const springRotateY = useSpring(rotateY, springConfig);
  const springScale = useSpring(scale, springConfig);
  const springGlareX = useSpring(glareX, springConfig);
  const springGlareY = useSpring(glareY, springConfig);
  const springGlareOpacity = useSpring(glareOpacity, {
    stiffness: 120,
    damping: 24,
  });

  const glareBackground = useMotionTemplate`radial-gradient(420px circle at ${springGlareX}% ${springGlareY}%, rgba(255,255,255,0.28), transparent 55%)`;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHoverTilt(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const resetTilt = useCallback(() => {
    rotateX.set(0);
    rotateY.set(0);
    scale.set(1);
    glareX.set(50);
    glareY.set(50);
    glareOpacity.set(0);
  }, [glareOpacity, glareX, glareY, rotateX, rotateY, scale]);

  const handleMouseMove = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (!canHoverTilt || reduceMotion || !frameRef.current) return;

      const rect = frameRef.current.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;

      rotateX.set((0.5 - y) * 8);
      rotateY.set((x - 0.5) * 10);
      scale.set(1.035);
      glareX.set(x * 100);
      glareY.set(y * 100);
      glareOpacity.set(1);
    },
    [
      canHoverTilt,
      glareOpacity,
      glareX,
      glareY,
      reduceMotion,
      rotateX,
      rotateY,
      scale,
    ]
  );

  const tiltEnabled = canHoverTilt && !reduceMotion;

  return (
    <div
      ref={frameRef}
      className="relative h-full min-h-[22rem] overflow-hidden [perspective:1100px] lg:min-h-full"
      onMouseMove={tiltEnabled ? handleMouseMove : undefined}
      onMouseLeave={tiltEnabled ? resetTilt : undefined}
    >
      <motion.div
        className="relative h-full min-h-[22rem] overflow-hidden bg-charcoal [transform-style:preserve-3d] will-change-transform lg:min-h-full"
        style={
          tiltEnabled
            ? {
                rotateX: springRotateX,
                rotateY: springRotateY,
                scale: springScale,
              }
            : undefined
        }
      >
        <Image
          src={imageSrc}
          alt=""
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 42vw"
          unoptimized={
            imageSrc.startsWith("/api/media/") ||
            imageSrc.startsWith("/uploads/")
          }
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/15 to-transparent" />

        {tiltEnabled ? (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 mix-blend-soft-light"
            style={{
              background: glareBackground,
              opacity: springGlareOpacity,
            }}
          />
        ) : null}

        <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-brand-300">
            Vision 2030
          </p>
          <p className="mt-2 font-display text-xl font-semibold text-white md:text-2xl">
            {title}
          </p>
        </div>
        <span
          aria-hidden
          className="absolute start-0 top-0 h-full w-1 bg-brand"
        />
      </motion.div>
    </div>
  );
}

export function AboutPreview({
  body,
  stats,
  imageSrc = "/images/hero/about-preview.jpg",
}: AboutPreviewProps) {
  const t = useTranslations("home.aboutPreview");
  const tStats = useTranslations("home.stats");
  const tCommon = useTranslations("common");
  const reduceMotion = useReducedMotion();

  const statItems = [
    { value: stats.years, label: tStats("years"), suffix: "+" },
    { value: stats.projects, label: tStats("projects"), suffix: "+" },
    { value: stats.clients, label: tStats("clients"), suffix: "+" },
    { value: stats.expertise, label: tStats("expertise"), suffix: "" },
  ];

  return (
    <section className="relative overflow-hidden bg-white py-24 md:py-32">
      <div className="container-site relative">
        <div className="grid items-stretch gap-12 lg:grid-cols-12 lg:gap-10 xl:gap-14">
          <motion.div
            className="relative overflow-hidden lg:col-span-5"
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: REVEAL_DISTANCE, scale: 1.03 }
            }
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={viewportOnce}
            transition={{ duration: 0.8, ease: EASE_OUT }}
          >
            <AboutPreviewImage title={t("title")} imageSrc={imageSrc} />
          </motion.div>

          <div className="flex flex-col justify-center lg:col-span-7">
            <motion.div
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: REVEAL_DISTANCE, scale: 0.985 }
              }
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={viewportOnce}
              transition={{
                duration: REVEAL_DURATION,
                delay: 0.12,
                ease: EASE_OUT,
              }}
            >
              <p className="mb-4 text-[0.7rem] font-semibold uppercase tracking-[0.32em] text-brand">
                {t("title")}
              </p>
              <h2 className="max-w-xl font-display text-3xl font-semibold leading-[1.12] tracking-tight text-charcoal md:text-4xl lg:text-[2.75rem] text-balance">
                {t("subtitle")}
              </h2>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-charcoal-400 md:text-lg">
                {body}
              </p>
              <Link
                href="/about"
                className="group mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand transition hover:text-brand-600"
              >
                {tCommon("learnMore")}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </motion.div>

            <motion.div
              className="mt-12 border-t border-charcoal/10 pt-8 md:mt-14"
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: REVEAL_DISTANCE, scale: 0.985 }
              }
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={viewportOnce}
              transition={{
                duration: REVEAL_DURATION,
                delay: 0.2,
                ease: EASE_OUT,
              }}
            >
              <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4 sm:gap-4">
                {statItems.map((item) => (
                  <div key={item.label} className="relative ps-4">
                    <span
                      aria-hidden
                      className="absolute start-0 top-1 bottom-1 w-px bg-brand/50"
                    />
                    <p className="font-display text-3xl font-semibold tracking-tight text-charcoal md:text-4xl">
                      <AnimatedCounter
                        value={item.value}
                        suffix={item.suffix}
                      />
                    </p>
                    <p className="mt-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-charcoal-400">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
