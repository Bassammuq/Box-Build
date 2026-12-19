import type { SiteImage } from "@/types/database";

const TS = "2010-01-01T00:00:00.000Z";

function slot(
  key: string,
  page_key: string,
  section_key: string,
  label_en: string,
  label_ar: string,
  fallback_url: string,
  alt_en?: string
): SiteImage {
  return {
    key,
    page_key,
    section_key,
    label_en,
    label_ar,
    image_url: fallback_url,
    fallback_url,
    alt_en: alt_en ?? label_en,
    alt_ar: label_ar,
    updated_at: TS,
  };
}

/** Canonical site image slots managed from the dashboard. */
export const seedSiteImages: SiteImage[] = [
  slot(
    "brand.logo",
    "global",
    "brand",
    "Site logo",
    "شعار الموقع",
    "/logo.png"
  ),
  slot(
    "home.hero",
    "home",
    "hero",
    "Home hero background",
    "خلفية الصفحة الرئيسية",
    "/images/hero/hero-main.jpg"
  ),
  slot(
    "home.about_preview",
    "home",
    "about_preview",
    "Home — Who We Are image",
    "الرئيسية — صورة من نحن",
    "/images/hero/about-preview.jpg"
  ),
  slot(
    "home.cta",
    "home",
    "cta",
    "Home CTA background",
    "خلفية دعوة للعمل",
    "/images/cta/cta-bg.jpg"
  ),
  slot(
    "about.banner",
    "about",
    "banner",
    "About Us page banner",
    "بانر صفحة من نحن",
    "/images/banners/about-us.jpg"
  ),
  slot(
    "about.overview",
    "about",
    "overview",
    "About — company overview image",
    "من نحن — صورة النبذة",
    "/images/about/overview.jpg"
  ),
  slot(
    "services.banner",
    "services",
    "banner",
    "Services page banner",
    "بانر صفحة الخدمات",
    "/images/banners/services.jpg"
  ),
  slot(
    "projects.banner",
    "projects",
    "banner",
    "Projects page banner",
    "بانر صفحة المشاريع",
    "/images/banners/services.jpg"
  ),
  slot(
    "clients.banner",
    "clients",
    "banner",
    "Clients page banner",
    "بانر صفحة العملاء",
    "/images/banners/about-us.jpg"
  ),
  slot(
    "contact.banner",
    "contact",
    "banner",
    "Contact Us page banner",
    "بانر صفحة تواصل معنا",
    "/images/banners/contact-us.jpg"
  ),
];

export const SITE_IMAGE_KEYS = seedSiteImages.map((s) => s.key);
