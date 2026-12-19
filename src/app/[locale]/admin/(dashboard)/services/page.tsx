import { getTranslations, setRequestLocale } from "next-intl/server";
import { ServicesTable } from "@/components/admin/ServicesTable";
import { getServices } from "@/lib/data/queries";

type Props = { params: Promise<{ locale: string }> };

export const dynamic = "force-dynamic";

export default async function AdminServicesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin.services");
  const services = await getServices({ includeUnpublished: true });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-charcoal-400">{t("subtitle")}</p>
      </header>
      <ServicesTable services={services} />
    </div>
  );
}