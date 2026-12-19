"use client";

import { useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { ClientLogo } from "@/components/ui/ClientMonogram";
import { pickLocale } from "@/lib/locale";
import type { Client } from "@/types/database";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

type ClientsMarqueeProps = {
  clients: Client[];
  locale: AppLocale;
};

/** Identical frame size for every logo — object-contain keeps aspect ratio inside. */
const LOGO_SHELL =
  "relative flex h-24 w-44 shrink-0 items-center justify-center overflow-hidden border border-border bg-white sm:h-28 sm:w-52 md:h-32 md:w-56";

export function ClientsMarquee({ clients, locale }: ClientsMarqueeProps) {
  const t = useTranslations("home.clients");
  const reduceMotion = useReducedMotion();

  if (clients.length === 0) {
    return null;
  }

  if (reduceMotion) {
    return (
      <div className="container-site grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {clients.map((client) => (
          <LogoCard
            key={client.id}
            client={client}
            locale={locale}
            className="h-24 w-full sm:h-28 md:h-32"
          />
        ))}
      </div>
    );
  }

  // Two identical sequences — animation moves -50% → 0 for seamless LTR loop
  const sequences = [clients, clients] as const;

  return (
    <div
      // Keep marquee geometry LTR in both locales — RTL flips flex origin and
      // pushes the animated track off-screen (empty Trusted Partners strip).
      dir="ltr"
      className="clients-marquee relative overflow-hidden"
      role="region"
      aria-label={t("title")}
    >
      <div className="clients-marquee-track flex w-max gap-4 pr-4 sm:gap-5">
        {sequences.map((group, groupIndex) => (
          <div
            key={groupIndex}
            className="flex shrink-0 gap-4 sm:gap-5"
            aria-hidden={groupIndex === 1 || undefined}
          >
            {group.map((client) => (
              <LogoCard
                key={`${groupIndex}-${client.id}`}
                client={client}
                locale={locale}
                className={LOGO_SHELL}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function LogoCard({
  client,
  locale,
  className,
}: {
  client: Client;
  locale: AppLocale;
  className?: string;
}) {
  const name = pickLocale(client, "name", locale);

  return (
    <div className={cn(className)} title={name}>
      <ClientLogo name={name} logoUrl={client.logo_url} />
    </div>
  );
}
