"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { ClientsMarquee } from "@/components/home/ClientsMarquee";
import { EASE_OUT, REVEAL_DISTANCE, REVEAL_DURATION, viewportOnce } from "@/lib/motion";
import type { Client } from "@/types/database";
import type { AppLocale } from "@/i18n/routing";

type ClientsStripProps = {
  clients: Client[];
  locale: AppLocale;
};

export function ClientsStrip({ clients, locale }: ClientsStripProps) {
  const t = useTranslations("home.clients");
  const reduceMotion = useReducedMotion();

  if (clients.length === 0) {
    return null;
  }

  return (
    <section className="relative overflow-hidden border-y border-border bg-surface-grid py-20 md:py-24">
      <div className="container-site relative">
        <motion.div
          className="mb-10 text-center md:mb-12"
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
              {t("title")}
            </p>
            <span className="h-px w-8 bg-brand" />
          </div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-charcoal md:text-3xl">
            {t("subtitle")}
          </h2>
        </motion.div>
      </div>

      <div className="relative" dir="ltr">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#f7f8f9] to-transparent sm:w-20"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#f7f8f9] to-transparent sm:w-20"
        />
        <ClientsMarquee clients={clients} locale={locale} />
      </div>
    </section>
  );
}
