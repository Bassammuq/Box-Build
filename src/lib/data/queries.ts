import { createClient as createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import type {
  Client,
  ContactMessageInput,
  DashboardStats,
  PageContent,
  Project,
  ProjectCategory,
  Service,
  SiteImage,
  SiteSettings,
  SocialLink,
  SubmitContactResult,
} from "@/types/database";
import { createAdminClient } from "@/lib/supabase/admin";
import { normalizeMediaUrl } from "@/lib/media-url";
import {
  getStoreClients,
  getStorePageContent,
  getStoreProjects,
  getStoreServices,
  getStoreSiteSettings,
  getStoreCategories as getStoreCategoriesFromFile,
  getStoreMessages,
  getStoreMedia,
  getStoreActivityLog,
  getStoreProjectImages,
  getStoreSiteImages,
  getStoreSocialLinks,
} from "@/lib/data/store";
import type {
  ActivityLog,
  ContactMessage,
  MediaItem,
  ProjectImage,
} from "@/types/database";

/** Gallery images for a project, ordered (cover first when flagged). */
export async function getProjectImages(projectId: string): Promise<ProjectImage[]> {
  const order = (images: ProjectImage[]) =>
    withNormalizedProjectImages(
      [...images].sort(
        (a, b) =>
          Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order
      )
    );

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("project_images")
        .select("*")
        .eq("project_id", projectId);
      if (!error && data) {
        return order(data as ProjectImage[]);
      }
    }
  }

  const images = await getStoreProjectImages();
  return order(images.filter((image) => image.project_id === projectId));
}

export { pickLocale } from "@/lib/locale";

function withNormalizedProjectUrls(projects: Project[]): Project[] {
  return projects.map((project) => ({
    ...project,
    cover_image_url: project.cover_image_url
      ? normalizeMediaUrl(project.cover_image_url)
      : project.cover_image_url,
  }));
}

function withNormalizedServiceUrls(services: Service[]): Service[] {
  return services.map((service) => ({
    ...service,
    image_url: service.image_url
      ? normalizeMediaUrl(service.image_url)
      : service.image_url,
  }));
}

function withNormalizedClientUrls(clients: Client[]): Client[] {
  return clients.map((client) => ({
    ...client,
    logo_url: client.logo_url
      ? normalizeMediaUrl(client.logo_url)
      : client.logo_url,
  }));
}

function withNormalizedProjectImages(images: ProjectImage[]): ProjectImage[] {
  return images.map((image) => ({
    ...image,
    image_url: normalizeMediaUrl(image.image_url),
  }));
}

function publishedProjects(projects: Project[]): Project[] {
  return projects
    .filter((project) => project.is_published)
    .sort((a, b) => a.sort_order - b.sort_order);
}

function sortServices(services: Service[]): Service[] {
  return services
    .filter((service) => service.is_published)
    .sort((a, b) => a.sort_order - b.sort_order);
}

function sortClients(clients: Client[]): Client[] {
  return clients
    .filter((client) => client.is_published)
    .sort((a, b) => a.sort_order - b.sort_order);
}

function sortCategories(categories: ProjectCategory[]): ProjectCategory[] {
  return [...categories].sort((a, b) => a.sort_order - b.sort_order);
}

export async function getProjects(options?: {
  includeUnpublished?: boolean;
  categorySlug?: string;
}): Promise<Project[]> {
  const { includeUnpublished = false, categorySlug } = options ?? {};

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      let query = supabase
        .from("projects")
        .select("*, category:project_categories(*)")
        .order("sort_order", { ascending: true });

      if (!includeUnpublished) {
        query = query.eq("is_published", true);
      }

      if (categorySlug && categorySlug !== "all") {
        const { data: category } = await supabase
          .from("project_categories")
          .select("id")
          .eq("slug", categorySlug)
          .maybeSingle();

        if (category?.id) {
          query = query.eq("category_id", category.id);
        } else {
          return [];
        }
      }

      const { data, error } = await query;
      if (!error && data) {
        return withNormalizedProjectUrls(data as Project[]);
      }
    }
  }

  const stored = await getStoreProjects();
  let projects = includeUnpublished ? stored : publishedProjects(stored);

  if (categorySlug && categorySlug !== "all") {
    projects = projects.filter(
      (project) => project.category?.slug === categorySlug
    );
  }

  return withNormalizedProjectUrls(projects);
}

export async function getProjectById(
  id: string,
  options?: { includeUnpublished?: boolean }
): Promise<Project | null> {
  const { includeUnpublished = true } = options ?? {};
  const projects = await getProjects({ includeUnpublished });
  return projects.find((p) => p.id === id) ?? null;
}

export async function getProjectBySlug(
  slug: string,
  options?: { includeUnpublished?: boolean }
): Promise<Project | null> {
  const { includeUnpublished = false } = options ?? {};

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      let query = supabase
        .from("projects")
        .select("*, category:project_categories(*)")
        .eq("slug", slug);

      if (!includeUnpublished) {
        query = query.eq("is_published", true);
      }

      const { data, error } = await query.maybeSingle();
      if (!error && data) {
        return data as Project;
      }
    }
  }

  const stored = await getStoreProjects();
  const project = stored.find((item) => item.slug === slug);
  if (!project) {
    return null;
  }

  if (!includeUnpublished && !project.is_published) {
    return null;
  }

  return withNormalizedProjectUrls([project])[0] ?? null;
}

export async function getFeaturedProjects(limit = 6): Promise<Project[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("projects")
        .select("*, category:project_categories(*)")
        .eq("is_published", true)
        .eq("is_featured", true)
        .order("sort_order", { ascending: true })
        .limit(limit);

      if (!error && data) {
        return withNormalizedProjectUrls(data as Project[]);
      }
    }
  }

  const stored = await getStoreProjects();
  return withNormalizedProjectUrls(
    publishedProjects(stored)
      .filter((project) => project.is_featured)
      .slice(0, limit)
  );
}

export async function getServices(options?: {
  includeUnpublished?: boolean;
}): Promise<Service[]> {
  const { includeUnpublished = false } = options ?? {};

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      let query = supabase
        .from("services")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!includeUnpublished) {
        query = query.eq("is_published", true);
      }

      const { data, error } = await query;
      if (!error && data) {
        return withNormalizedServiceUrls(data as Service[]);
      }
    }
  }

  const stored = await getStoreServices();
  return withNormalizedServiceUrls(
    includeUnpublished
      ? [...stored].sort((a, b) => a.sort_order - b.sort_order)
      : sortServices(stored)
  );
}

export async function getServiceBySlug(
  slug: string,
  options?: { includeUnpublished?: boolean }
): Promise<Service | null> {
  const { includeUnpublished = false } = options ?? {};

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      let query = supabase.from("services").select("*").eq("slug", slug);

      if (!includeUnpublished) {
        query = query.eq("is_published", true);
      }

      const { data, error } = await query.maybeSingle();
      if (!error && data) {
        return withNormalizedServiceUrls([data as Service])[0] ?? null;
      }
    }
  }

  const stored = await getStoreServices();
  const service = stored.find((item) => item.slug === slug);
  if (!service) {
    return null;
  }

  if (!includeUnpublished && !service.is_published) {
    return null;
  }

  return withNormalizedServiceUrls([service])[0] ?? null;
}

export async function getServiceById(
  id: string,
  options?: { includeUnpublished?: boolean }
): Promise<Service | null> {
  const { includeUnpublished = true } = options ?? {};
  const services = await getServices({ includeUnpublished });
  return services.find((s) => s.id === id) ?? null;
}

export async function getClients(options?: {
  includeUnpublished?: boolean;
}): Promise<Client[]> {
  const { includeUnpublished = false } = options ?? {};

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      let query = supabase
        .from("clients")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!includeUnpublished) {
        query = query.eq("is_published", true);
      }

      const { data, error } = await query;
      if (!error && data) {
        return withNormalizedClientUrls(data as Client[]);
      }
    }
  }

  const stored = await getStoreClients();
  return withNormalizedClientUrls(
    includeUnpublished
      ? [...stored].sort((a, b) => a.sort_order - b.sort_order)
      : sortClients(stored)
  );
}

export async function getClientById(
  id: string,
  options?: { includeUnpublished?: boolean }
): Promise<Client | null> {
  const { includeUnpublished = true } = options ?? {};
  const clients = await getClients({ includeUnpublished });
  return clients.find((c) => c.id === id) ?? null;
}

export async function getCategories(): Promise<ProjectCategory[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("project_categories")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!error && data) {
        return data as ProjectCategory[];
      }
    }
  }

  return sortCategories(await getStoreCategoriesFromFile());
}

export async function getSiteSettings(): Promise<SiteSettings> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .eq("id", "main")
        .maybeSingle();

      if (!error && data) {
        return data as SiteSettings;
      }
    }
  }

  return getStoreSiteSettings();
}

function withNormalizedSiteImages(images: SiteImage[]): SiteImage[] {
  return images.map((item) => ({
    ...item,
    image_url: item.image_url ? normalizeMediaUrl(item.image_url) : item.image_url,
    fallback_url: item.fallback_url
      ? normalizeMediaUrl(item.fallback_url)
      : item.fallback_url,
  }));
}

export async function getSiteImages(): Promise<SiteImage[]> {
  const seeded = await getStoreSiteImages();

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase.from("site_images").select("*");
      if (!error && data && data.length > 0) {
        const byKey = new Map(
          (data as SiteImage[]).map((item) => [item.key, item])
        );
        return withNormalizedSiteImages(
          seeded.map((seed) => {
            const row = byKey.get(seed.key);
            return row
              ? { ...seed, ...row, fallback_url: seed.fallback_url }
              : seed;
          })
        );
      }
    }
  }

  return withNormalizedSiteImages(seeded);
}

export async function getSiteImage(
  key: string
): Promise<string | null> {
  const images = await getSiteImages();
  const slot = images.find((item) => item.key === key);
  if (!slot) return null;
  const url = slot.image_url || slot.fallback_url || null;
  return url ? normalizeMediaUrl(url) : null;
}

export async function getSocialLinks(options?: {
  includeUnpublished?: boolean;
}): Promise<SocialLink[]> {
  const { includeUnpublished = false } = options ?? {};

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      let query = supabase
        .from("social_links")
        .select("*")
        .order("sort_order", { ascending: true });
      if (!includeUnpublished) {
        query = query.eq("is_published", true);
      }
      const { data, error } = await query;
      if (!error && data) {
        return data as SocialLink[];
      }
    }
  }

  const links = await getStoreSocialLinks();
  return includeUnpublished
    ? links
    : links.filter((link) => link.is_published);
}

export async function getPageContent(pageKey: string): Promise<PageContent[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("page_content")
        .select("*")
        .eq("page_key", pageKey);

      if (!error && data) {
        return data as PageContent[];
      }
    }
  }

  const all = await getStorePageContent();
  return all.filter((section) => section.page_key === pageKey);
}

export async function getPageSection(
  pageKey: string,
  sectionKey: string
): Promise<PageContent | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("page_content")
        .select("*")
        .eq("page_key", pageKey)
        .eq("section_key", sectionKey)
        .maybeSingle();

      if (!error && data) {
        return data as PageContent;
      }
    }
  }

  const all = await getStorePageContent();
  return (
    all.find(
      (section) =>
        section.page_key === pageKey && section.section_key === sectionKey
    ) ?? null
  );
}

export async function submitContactMessage(
  input: ContactMessageInput
): Promise<SubmitContactResult> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("contact_messages")
        .insert({
          full_name: input.full_name,
          email: input.email,
          phone: input.phone ?? null,
          service_required: input.service_required ?? null,
          project_details: input.project_details,
        })
        .select("id")
        .single();

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, id: data.id };
    }
  }

  const {
    getStoreMessages,
    setStoreMessages,
    appendStoreActivity,
    newTimestamp,
  } = await import("@/lib/data/store");
  const messages = await getStoreMessages();
  const id = crypto.randomUUID();
  messages.unshift({
    id,
    full_name: input.full_name,
    email: input.email,
    phone: input.phone ?? null,
    service_required: input.service_required ?? null,
    project_details: input.project_details,
    is_read: false,
    created_at: newTimestamp(),
  });
  await setStoreMessages(messages);
  await appendStoreActivity({
    actor_id: null,
    action: "contact_message_received",
    entity_type: "contact_message",
    entity_id: id,
    details: { email: input.email },
  });
  return { success: true, id, mock: true };
}

export async function getContactMessages(): Promise<ContactMessage[]> {
  if (isSupabaseConfigured()) {
    const admin = createAdminClient();
    if (admin) {
      const { data, error } = await admin
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) {
        return data as ContactMessage[];
      }
    }
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) {
        return data as ContactMessage[];
      }
    }
  }
  return getStoreMessages();
}

export async function getMediaItems(): Promise<MediaItem[]> {
  const normalize = (items: MediaItem[]) =>
    items.map((item) => ({
      ...item,
      file_url: normalizeMediaUrl(item.file_url),
    }));

  if (isSupabaseConfigured()) {
    const admin = createAdminClient();
    if (admin) {
      const { data, error } = await admin
        .from("media")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) {
        return normalize(data as MediaItem[]);
      }
    }
  }
  return normalize(await getStoreMedia());
}

export async function getRecentActivity(limit = 10): Promise<ActivityLog[]> {
  if (isSupabaseConfigured()) {
    const admin = createAdminClient();
    if (admin) {
      const { data, error } = await admin
        .from("activity_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);
      if (!error && data) {
        return data as ActivityLog[];
      }
    }
  }
  const log = await getStoreActivityLog();
  return log.slice(0, limit);
}

export async function getDashboardStats(): Promise<DashboardStats> {
  if (isSupabaseConfigured()) {
    const admin = createAdminClient();
    if (admin) {
      const [
        projectsRes,
        publishedProjectsRes,
        featuredProjectsRes,
        servicesRes,
        clientsRes,
        unreadMessagesRes,
        mediaRes,
      ] = await Promise.all([
        admin.from("projects").select("id", { count: "exact", head: true }),
        admin
          .from("projects")
          .select("id", { count: "exact", head: true })
          .eq("is_published", true),
        admin
          .from("projects")
          .select("id", { count: "exact", head: true })
          .eq("is_featured", true),
        admin.from("services").select("id", { count: "exact", head: true }),
        admin.from("clients").select("id", { count: "exact", head: true }),
        admin
          .from("contact_messages")
          .select("id", { count: "exact", head: true })
          .eq("is_read", false),
        admin.from("media").select("id", { count: "exact", head: true }),
      ]);

      return {
        projectsCount: projectsRes.count ?? 0,
        publishedProjectsCount: publishedProjectsRes.count ?? 0,
        featuredProjectsCount: featuredProjectsRes.count ?? 0,
        servicesCount: servicesRes.count ?? 0,
        clientsCount: clientsRes.count ?? 0,
        unreadMessagesCount: unreadMessagesRes.count ?? 0,
        mediaCount: mediaRes.count ?? 0,
      };
    }

    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const projects = await getProjects({ includeUnpublished: true });
      const services = await getServices({ includeUnpublished: true });
      const clients = await getClients({ includeUnpublished: true });

      return {
        projectsCount: projects.length,
        publishedProjectsCount: projects.filter((p) => p.is_published).length,
        featuredProjectsCount: projects.filter((p) => p.is_featured).length,
        servicesCount: services.length,
        clientsCount: clients.length,
        unreadMessagesCount: 0,
        mediaCount: 0,
      };
    }
  }

  const [projects, services, clients, messages, media] = await Promise.all([
    getStoreProjects(),
    getStoreServices(),
    getStoreClients(),
    getStoreMessages(),
    getStoreMedia(),
  ]);
  return {
    projectsCount: projects.length,
    publishedProjectsCount: projects.filter((p) => p.is_published).length,
    featuredProjectsCount: projects.filter((p) => p.is_featured).length,
    servicesCount: services.length,
    clientsCount: clients.length,
    unreadMessagesCount: messages.filter((m) => !m.is_read).length,
    mediaCount: media.length,
  };
}