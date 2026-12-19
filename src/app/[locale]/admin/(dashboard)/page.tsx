import {
  Briefcase,
  Building2,
  ImageIcon,
  Mail,
  Star,
  Users,
} from "lucide-react";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { StatCard } from "@/components/admin/StatCard";
import { EmptyState } from "@/components/admin/EmptyState";
import { SiteInfoCard } from "@/components/admin/SiteInfoCard";
import {
  getDashboardStats,
  getRecentActivity,
  getSiteSettings,
  getSocialLinks,
} from "@/lib/data/queries";
import type { AppLocale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin");
  const formatter = await getFormatter();
  const [stats, activity, settings, socialLinks] = await Promise.all([
    getDashboardStats(),
    getRecentActivity(8),
    getSiteSettings(),
    getSocialLinks({ includeUnpublished: true }),
  ]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-2xl font-semibold text-charcoal">{t("overview.title")}</h1>
        <p className="mt-1 text-sm text-charcoal-400">{t("overview.welcome")}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t("stats.projects")} value={stats.projectsCount} icon={Briefcase} />
        <StatCard
          label={t("stats.publishedProjects")}
          value={stats.publishedProjectsCount}
          icon={Building2}
        />
        <StatCard
          label={t("stats.featuredProjects")}
          value={stats.featuredProjectsCount}
          icon={Star}
          accent
        />
        <StatCard label={t("stats.services")} value={stats.servicesCount} icon={Briefcase} />
        <StatCard label={t("stats.clients")} value={stats.clientsCount} icon={Users} />
        <StatCard
          label={t("stats.unreadMessages")}
          value={stats.unreadMessagesCount}
          icon={Mail}
          accent={stats.unreadMessagesCount > 0}
        />
        <StatCard label={t("stats.media")} value={stats.mediaCount} icon={ImageIcon} />
      </div>

      <SiteInfoCard
        settings={settings}
        socialLinks={socialLinks}
        locale={locale as AppLocale}
      />

      <section className="admin-card">
        <h2 className="font-display text-lg font-semibold">{t("overview.recentActivity")}</h2>
        {activity.length === 0 ? (
          <EmptyState title={t("overview.noActivity")} className="mt-4 border-0 bg-transparent" />
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {activity.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span className="font-medium text-charcoal">{item.action}</span>
                <span className="text-charcoal-400">
                  {formatter.dateTime(new Date(item.created_at), {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}