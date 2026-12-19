import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { getServiceById } from "@/lib/data/queries";

type Props = { params: Promise<{ locale: string; id: string }> };

export const dynamic = "force-dynamic";

export default async function EditServicePage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin.services");
  const service = await getServiceById(id);
  if (!service) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold">{t("edit")}</h1>
      <ServiceForm service={service} />
    </div>
  );
}