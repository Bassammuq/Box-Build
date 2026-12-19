import { getTranslations, setRequestLocale } from "next-intl/server";
import { ClientsTable } from "@/components/admin/ClientsTable";
import { getClients } from "@/lib/data/queries";

type Props = { params: Promise<{ locale: string }> };

export const dynamic = "force-dynamic";

export default async function AdminClientsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin.clients");
  const clients = await getClients({ includeUnpublished: true });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-charcoal-400">{t("subtitle")}</p>
      </header>
      <ClientsTable clients={clients} />
    </div>
  );
}