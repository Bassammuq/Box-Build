import type { SocialLink, SiteSettings } from "@/types/database";

const TS = "2010-01-01T00:00:00.000Z";

export const seedSocialLinks: SocialLink[] = [
  {
    id: "social-instagram",
    label: "Instagram",
    url: "https://www.instagram.com/BoxBuild_company",
    icon: "instagram",
    sort_order: 1,
    is_published: true,
    updated_at: TS,
  },
];

/** Build social_links from legacy site_settings columns when the list is empty. */
export function migrateSocialLinksFromSettings(
  settings: SiteSettings,
  existing: SocialLink[]
): SocialLink[] {
  if (existing.length > 0) return existing;

  const now = new Date().toISOString();
  const links: SocialLink[] = [];
  let order = 1;

  const candidates: Array<{
    id: string;
    label: string;
    url: string | null;
    icon: SocialLink["icon"];
  }> = [
    {
      id: "social-instagram",
      label: "Instagram",
      url: settings.social_instagram,
      icon: "instagram",
    },
    {
      id: "social-linkedin",
      label: "LinkedIn",
      url: settings.social_linkedin,
      icon: "linkedin",
    },
    {
      id: "social-twitter",
      label: "X",
      url: settings.social_twitter,
      icon: "x",
    },
    {
      id: "social-facebook",
      label: "Facebook",
      url: settings.social_facebook,
      icon: "facebook",
    },
  ];

  for (const c of candidates) {
    if (!c.url) continue;
    links.push({
      id: c.id,
      label: c.label,
      url: c.url,
      icon: c.icon,
      sort_order: order++,
      is_published: true,
      updated_at: now,
    });
  }

  return links.length > 0 ? links : seedSocialLinks;
}
