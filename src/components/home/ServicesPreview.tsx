"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight } from "lucide-react";
import { pickLocale } from "@/lib/locale";
import { REVEAL_DISTANCE, REVEAL_DURATION, EASE_OUT, viewportOnce } from "@/lib/motion";
import type { Service } from "@/types/database";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

type ServicesPreviewProps = {
  services: Service[];
  locale: AppLocale;
};

export function ServicesPreview({ services, locale }: ServicesPreviewProps) {
  const t = useTranslations("home.services");
  const activeLocale = useLocale();
  const isRtl = activeLocale === "ar";
  const reduceMotion = useReducedMotion();
  const preview = services.slice(0, 6);
  const [active, setActive] = useState(0);
  const activeService = preview[active] ?? preview[0];
  const fromStart = isRtl ? REVEAL_DISTANCE : -REVEAL_DISTANCE;
  const fromEnd = isRtl ? -REVEAL_DISTANCE : REVEAL_DISTANCE;

  if (!activeService) return null;

  const activeTitle = pickLocale(activeService, "title", locale);
  const activeDescription = pickLocale(
    activeService,
    "short_description",
    locale
  );

  return (
    <section className="relative overflow-hidden bg-white py-24 md:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent"
      />

      <div className="container-site relative">
        <motion.div
          className="mb-12 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between"
          initial={reduceMotion ? false : { opacity: 0, y: REVEAL_DISTANCE, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={viewportOnce}
          transition={{ duration: REVEAL_DURATION, ease: EASE_OUT }}
        >
          <div className="max-w-2xl">
            <p className="mb-3 text-[0.7rem] font-semibold uppercase tracking-[0.32em] text-brand">
              {t("title")}
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-charcoal md:text-4xl lg:text-5xl text-balance">
              {t("subtitle")}
            </h2>
          </div>
          <Link
            href="/services"
            className="group inline-flex items-center gap-2 self-start text-xs font-semibold uppercase tracking-[0.18em] text-charcoal transition hover:text-brand md:mb-1"
          >
            {t("viewAll")}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Service index */}
          <motion.div
            className="lg:col-span-4"
            initial={
              reduceMotion
                ? false
                : { opacity: 0, x: fromStart, y: 12, scale: 0.985 }
            }
            whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            viewport={viewportOnce}
            transition={{
              duration: REVEAL_DURATION,
              ease: EASE_OUT,
              delay: 0.1,
            }}
          >
            <ul className="border-y border-border">
              {preview.map((service, index) => {
                const title = pickLocale(service, "title", locale);
                const isActive = index === active;
                return (
                  <li key={service.id} className="border-b border-border last:border-b-0">
                    <button
                      type="button"
                      onMouseEnter={() => setActive(index)}
                      onFocus={() => setActive(index)}
                      onClick={() => setActive(index)}
                      className={cn(
                        "flex w-full items-center gap-4 py-5 text-start transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                        isActive ? "text-charcoal" : "text-charcoal-400 hover:text-charcoal"
                      )}
                    >
                      <span
                        className={cn(
                          "font-display text-sm font-semibold tracking-[0.16em]",
                          isActive ? "text-brand" : "text-charcoal/25"
                        )}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={cn(
                          "flex-1 font-display text-lg font-semibold tracking-tight md:text-xl",
                          isActive && "text-brand"
                        )}
                      >
                        {title}
                      </span>
                      {isActive ? (
                        <span className="hidden h-px w-8 bg-brand sm:block" />
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>

          {/* Large visual panel */}
          <motion.div
            className="relative min-h-[22rem] overflow-hidden lg:col-span-8 lg:min-h-[28rem]"
            initial={
              reduceMotion
                ? false
                : { opacity: 0, x: fromEnd, y: 12, scale: 0.985 }
            }
            whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            viewport={viewportOnce}
            transition={{
              duration: 0.8,
              ease: EASE_OUT,
              delay: 0.15,
            }}
          >
            <Link
              href={`/services/${activeService.slug}`}
              className="group relative block h-full min-h-[22rem] overflow-hidden bg-charcoal lg:min-h-[28rem]"
            >
              {preview.map((service, index) => (
                <div
                  key={service.id}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-700 ease-out",
                    index === active ? "opacity-100" : "opacity-0"
                  )}
                >
                  {service.image_url ? (
                    <Image
                      src={service.image_url}
                      alt={pickLocale(service, "title", locale)}
                      fill
                      className={cn(
                        "object-cover transition-transform duration-700 ease-out",
                        index === active && "group-hover:scale-[1.04]"
                      )}
                      sizes="(max-width: 1024px) 100vw, 66vw"
                      priority={index === 0}
                    />
                  ) : null}
                </div>
              ))}

              <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/35 to-transparent" />
              <div className="absolute inset-0 bg-brand/0 transition-colors duration-500 group-hover:bg-brand/10" />

              <div className="absolute inset-x-0 bottom-0 p-6 md:p-9">
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-brand-300">
                  {String(active + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-white md:text-3xl lg:text-4xl">
                  {activeTitle}
                </h3>
                {activeDescription ? (
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/75 md:text-base">
                    {activeDescription}
                  </p>
                ) : null}
                <span className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
