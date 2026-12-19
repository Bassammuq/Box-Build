import { getTranslations, setRequestLocale } from "next-intl/server";
import { MediaLibrary } from "@/components/admin/MediaLibrary";
import { SiteImagesBoard } from "@/components/admin/SiteImagesBoard";
import { getMediaItems, getSiteImages } from "@/lib/data/queries";

type Props = { params: Promise<{ locale: string }> };

export const dynamic = "force-dynamic";

export default async function AdminMediaPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin.media");
  const [items, siteImages] = await Promise.all([
    getMediaItems(),
    getSiteImages(),
  ]);

  return (
    <div className="space-y-10">
      <header>
        <h1 className="font-display text-2xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-charcoal-400">{t("subtitle")}</p>
      </header>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-charcoal">
          {t("siteImagesTitle")}
        </h2>
        <SiteImagesBoard images={siteImages} />
      </section>

      <section className="space-y-4 border-t border-border pt-8">
        <h2 className="font-display text-xl font-semibold text-charcoal">
          {t("libraryTitle")}
        </h2>
        <MediaLibrary items={items} />
      </section>
    </div>
  );
}
