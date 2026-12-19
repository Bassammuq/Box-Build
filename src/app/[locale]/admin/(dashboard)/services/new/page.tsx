import { getTranslations, setRequestLocale } from "next-intl/server";
import { ServiceForm } from "@/components/admin/ServiceForm";

type Props = { params: Promise<{ locale: string }> };

export const dynamic = "force-dynamic";

export default async function NewServicePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin.services");

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold">{t("add")}</h1>
      <ServiceForm />
    </div>
  );
}