import { getTranslations, setRequestLocale } from "next-intl/server";
import { MessagesInbox } from "@/components/admin/MessagesInbox";
import { getContactMessages } from "@/lib/data/queries";

type Props = { params: Promise<{ locale: string }> };

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin.messages");
  const messages = await getContactMessages();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-charcoal-400">{t("subtitle")}</p>
      </header>
      <MessagesInbox messages={messages} />
    </div>
  );
}