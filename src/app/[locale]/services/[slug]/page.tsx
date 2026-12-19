import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { getServiceBySlug, pickLocale } from "@/lib/data/queries";
import { seedServices } from "@/lib/data/seed";
import { routing, type AppLocale } from "@/i18n/routing";
import { ArrowLeft } from "lucide-react";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    seedServices
      .filter((s) => s.is_published)
      .map((service) => ({ locale, slug: service.slug }))
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return {};

  const title = pickLocale(service, "title", locale as AppLocale);
  const description = pickLocale(service, "short_description", locale as AppLocale);

  return { title, description: description ?? undefined };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const appLocale = locale as AppLocale;

  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  const t = await getTranslations("services");
  const title = pickLocale(service, "title", appLocale);
  const description = pickLocale(service, "description", appLocale);
  const scope = pickLocale(service, "scope", appLocale);

  return (
    <>
      <PageHero
        title={title}
        subtitle={pickLocale(service, "short_description", appLocale)}
        backgroundImage={service.image_url ?? undefined}
      />

      <section className="section-padding">
        <div className="container-site">
          <Link
            href="/services"
            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-brand hover:text-brand-600"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            {t("detailBack")}
          </Link>

          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal variant="image">
              {service.image_url ? (
                <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                  <Image
                    src={service.image_url}
                    alt={title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    priority
                  />
                </div>
              ) : null}
            </Reveal>
            <Reveal variant="fadeEnd" delay={0.12}>
              <div className="prose prose-neutral max-w-none">
                <p className="text-base leading-relaxed text-charcoal-400">
                  {description}
                </p>
                {scope ? (
                  <div className="mt-10 border-t border-border pt-8">
                    <h2 className="font-display text-xl font-semibold text-charcoal">
                      {t("scopeLabel")}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-charcoal-400">
                      {scope}
                    </p>
                  </div>
                ) : null}
                <Link
                  href={`/contact?service=${encodeURIComponent(service.slug)}`}
                  className="btn-primary mt-10 inline-flex"
                >
                  {t("requestService")}
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}