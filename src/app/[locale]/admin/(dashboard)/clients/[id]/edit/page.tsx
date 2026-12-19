import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ClientForm } from "@/components/admin/ClientForm";
import { getClientById } from "@/lib/data/queries";

type Props = { params: Promise<{ locale: string; id: string }> };

export const dynamic = "force-dynamic";

export default async function EditClientPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin.clients");
  const client = await getClientById(id);
  if (!client) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold">{t("edit")}</h1>
      <ClientForm client={client} />
    </div>
  );
}