import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { pickLocale } from "@/lib/locale";
import type { Service } from "@/types/database";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

type ServiceCardProps = {
  service: Service;
  locale: AppLocale;
  compact?: boolean;
};

export function ServiceCard({ service, locale, compact }: ServiceCardProps) {
  const title = pickLocale(service, "title", locale);
  const description = pickLocale(
    service,
    compact ? "short_description" : "description",
    locale
  );

  return (
    <Link
      href={`/services/${service.slug}`}
      className={cn(
        "group flex h-full flex-col border border-border bg-white transition-colors hover:border-brand/40",
        compact ? "overflow-hidden" : ""
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-charcoal/5",
          compact ? "aspect-[16/10]" : "aspect-[16/9]"
        )}
      >
        {service.image_url ? (
          <Image
            src={service.image_url}
            alt={title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-xl font-semibold text-charcoal group-hover:text-brand">
          {title}
        </h3>
        {description ? (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-charcoal-400">
            {description}
          </p>
        ) : null}
        <span className="mt-5 text-xs font-semibold uppercase tracking-wider text-brand">
          →
        </span>
      </div>
    </Link>
  );
}