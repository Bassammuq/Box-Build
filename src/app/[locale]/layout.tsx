import { IBM_Plex_Sans_Arabic, Manrope, Outfit } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { routing, type AppLocale } from "@/i18n/routing";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LocalePreferenceSync } from "@/components/layout/LocalePreferenceSync";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { getServices, getSiteImage } from "@/lib/data/queries";
import "../globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-arabic",
  display: "swap",
});

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

// Dashboard edits revalidate instantly via revalidatePath; this is a fallback
// for changes made directly in the Supabase dashboard.
export const revalidate = 300;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const { getTranslations } = await import("next-intl/server");
  const t = await getTranslations({ locale, namespace: "metadata" });
  return {
    title: {
      default: t("siteName"),
      template: `%s | ${t("siteName")}`,
    },
    description: t("siteDescription"),
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
    ),
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as AppLocale)) {
    notFound();
  }
  setRequestLocale(locale);
  const appLocale = locale as AppLocale;
  const [messages, services, logoSrc] = await Promise.all([
    getMessages(),
    getServices(),
    getSiteImage("brand.logo"),
  ]);

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`${manrope.variable} ${outfit.variable} ${ibmArabic.variable}`}
    >
      <body className="min-h-screen bg-white font-sans antialiased text-charcoal">
        <NextIntlClientProvider messages={messages} timeZone="Asia/Riyadh">
          <LocalePreferenceSync />
          <SiteChrome
            header={
              <Header services={services} logoSrc={logoSrc || "/logo.png"} />
            }
            footer={<Footer locale={appLocale} />}
          >
            {children}
          </SiteChrome>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
