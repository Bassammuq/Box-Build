"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { isRuntimeMediaUrl } from "@/lib/media-url";
import { EASE_OUT, REVEAL_DURATION } from "@/lib/motion";

type PageHeroProps = {
  title: string;
  subtitle?: string;
  backgroundImage?: string;
};

export function PageHero({ title, subtitle, backgroundImage }: PageHeroProps) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative border-b border-border bg-charcoal text-white">
      {backgroundImage ? (
        <>
          <Image
            src={backgroundImage}
            alt=""
            fill
            priority
            className="object-cover opacity-35"
            sizes="100vw"
            unoptimized={isRuntimeMediaUrl(backgroundImage)}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-charcoal/80 via-charcoal/70 to-charcoal" />
        </>
      ) : (
        <div className="absolute inset-0 bg-charcoal bg-grid-soft opacity-40" />
      )}
      <div className="container-site relative section-padding pb-16 pt-28 md:pb-20 md:pt-32">
        <motion.h1
          className="max-w-3xl font-display text-4xl font-semibold tracking-tight text-white md:text-5xl lg:text-6xl"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : REVEAL_DURATION,
            ease: EASE_OUT,
          }}
        >
          {title}
        </motion.h1>
        {subtitle ? (
          <motion.p
            className="mt-5 max-w-2xl text-base leading-relaxed text-white/80 md:text-lg"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : REVEAL_DURATION,
              ease: EASE_OUT,
              delay: reduceMotion ? 0 : 0.12,
            }}
          >
            {subtitle}
          </motion.p>
        ) : null}
      </div>
    </section>
  );
}
