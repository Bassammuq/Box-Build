import { existsSync } from "fs";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import {
  seedCategories,
  seedClients,
  seedPageContent,
  seedProjects,
  seedServices,
  seedSiteSettings,
} from "@/lib/data/seed";
import { seedSiteImages } from "@/lib/data/site-images";
import { migrateSocialLinksFromSettings } from "@/lib/data/social-links";
import type {
  ActivityLog,
  Client,
  ContactMessage,
  MediaItem,
  PageContent,
  Project,
  ProjectCategory,
  ProjectImage,
  Service,
  SiteImage,
  SiteSettings,
  SocialLink,
} from "@/types/database";
import seedProjectImages from "@/lib/data/seed-project-images.json";

const DATA_DIR = path.join(process.cwd(), ".data");

export type StoreFile =
  | "projects"
  | "categories"
  | "services"
  | "clients"
  | "page_content"
  | "site_settings"
  | "contact_messages"
  | "media"
  | "activity_log"
  | "project_images"
  | "site_images"
  | "social_links";

const FILE_MAP: Record<StoreFile, string> = {
  projects: "projects.json",
  categories: "categories.json",
  services: "services.json",
  clients: "clients.json",
  page_content: "page_content.json",
  site_settings: "site_settings.json",
  contact_messages: "contact_messages.json",
  media: "media.json",
  activity_log: "activity_log.json",
  project_images: "project_images.json",
  site_images: "site_images.json",
  social_links: "social_links.json",
};

async function ensureDataDir(): Promise<void> {
  if (!existsSync(DATA_DIR)) {
    await mkdir(DATA_DIR, { recursive: true });
  }
}

function filePath(key: StoreFile): string {
  return path.join(DATA_DIR, FILE_MAP[key]);
}

async function readJsonFile<T>(key: StoreFile, fallback: T): Promise<T> {
  await ensureDataDir();
  const fp = filePath(key);
  if (!existsSync(fp)) {
    await writeFile(fp, JSON.stringify(fallback, null, 2), "utf-8");
    return fallback;
  }
  const raw = await readFile(fp, "utf-8");
  return JSON.parse(raw) as T;
}

async function writeJsonFile<T>(key: StoreFile, data: T): Promise<void> {
  await ensureDataDir();
  await writeFile(filePath(key), JSON.stringify(data, null, 2), "utf-8");
}

export async function getStoreCategories(): Promise<ProjectCategory[]> {
  return readJsonFile("categories", seedCategories);
}

export async function setStoreCategories(
  items: ProjectCategory[]
): Promise<void> {
  await writeJsonFile("categories", items);
}

type ProjectRecord = Omit<Project, "category">;

function stripProjectCategory(project: Project | ProjectRecord): ProjectRecord {
  const copy: ProjectRecord & { category?: Project["category"] } = { ...project };
  delete copy.category;
  return copy;
}

export async function getStoreProjectsRaw(): Promise<ProjectRecord[]> {
  const projects = await readJsonFile(
    "projects",
    seedProjects.map((p) => stripProjectCategory(p))
  );
  return projects.map((p) => stripProjectCategory(p));
}

export async function getStoreProjects(): Promise<Project[]> {
  const [projects, categories] = await Promise.all([
    getStoreProjectsRaw(),
    getStoreCategories(),
  ]);
  const byId = new Map(categories.map((c) => [c.id, c]));
  return projects.map((p) => ({
    ...p,
    category: p.category_id ? (byId.get(p.category_id) ?? null) : null,
  }));
}

export async function setStoreProjects(
  projects: Array<Project | ProjectRecord>
): Promise<void> {
  await writeJsonFile(
    "projects",
    projects.map((p) => stripProjectCategory(p))
  );
}

export async function getStoreServices(): Promise<Service[]> {
  return readJsonFile("services", seedServices);
}

export async function setStoreServices(services: Service[]): Promise<void> {
  await writeJsonFile("services", services);
}

export async function getStoreClients(): Promise<Client[]> {
  return readJsonFile("clients", seedClients);
}

export async function setStoreClients(clients: Client[]): Promise<void> {
  await writeJsonFile("clients", clients);
}

export async function getStorePageContent(): Promise<PageContent[]> {
  return readJsonFile("page_content", seedPageContent);
}

export async function setStorePageContent(items: PageContent[]): Promise<void> {
  await writeJsonFile("page_content", items);
}

export async function getStoreSiteSettings(): Promise<SiteSettings> {
  return readJsonFile("site_settings", seedSiteSettings);
}

export async function setStoreSiteSettings(
  settings: SiteSettings
): Promise<void> {
  await writeJsonFile("site_settings", settings);
}

export async function getStoreMessages(): Promise<ContactMessage[]> {
  return readJsonFile("contact_messages", []);
}

export async function setStoreMessages(
  messages: ContactMessage[]
): Promise<void> {
  await writeJsonFile("contact_messages", messages);
}

export async function getStoreMedia(): Promise<MediaItem[]> {
  return readJsonFile("media", []);
}

export async function setStoreMedia(items: MediaItem[]): Promise<void> {
  await writeJsonFile("media", items);
}

export async function getStoreActivityLog(): Promise<ActivityLog[]> {
  return readJsonFile("activity_log", []);
}

export async function appendStoreActivity(
  entry: Omit<ActivityLog, "id" | "created_at">
): Promise<ActivityLog> {
  const log = await getStoreActivityLog();
  const item: ActivityLog = {
    ...entry,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };
  log.unshift(item);
  await writeJsonFile("activity_log", log.slice(0, 100));
  return item;
}

export async function getStoreProjectImages(): Promise<ProjectImage[]> {
  return readJsonFile("project_images", seedProjectImages as ProjectImage[]);
}

export async function setStoreProjectImages(
  images: ProjectImage[]
): Promise<void> {
  await writeJsonFile("project_images", images);
}

export async function getStoreSiteImages(): Promise<SiteImage[]> {
  const stored = await readJsonFile("site_images", seedSiteImages);
  // Ensure newly added seed slots appear even if JSON was created earlier.
  const byKey = new Map(stored.map((item) => [item.key, item]));
  for (const seed of seedSiteImages) {
    if (!byKey.has(seed.key)) {
      byKey.set(seed.key, seed);
    }
  }
  return seedSiteImages.map((seed) => {
    const current = byKey.get(seed.key)!;
    return {
      ...seed,
      ...current,
      key: seed.key,
      page_key: seed.page_key,
      section_key: seed.section_key,
      label_en: seed.label_en,
      label_ar: seed.label_ar,
      fallback_url: seed.fallback_url,
    };
  });
}

export async function setStoreSiteImages(items: SiteImage[]): Promise<void> {
  await writeJsonFile("site_images", items);
}

export async function getStoreSocialLinks(): Promise<SocialLink[]> {
  const settings = await getStoreSiteSettings();
  const stored = await readJsonFile("social_links", [] as SocialLink[]);
  const migrated = migrateSocialLinksFromSettings(settings, stored);
  if (stored.length === 0 && migrated.length > 0) {
    await writeJsonFile("social_links", migrated);
  }
  return migrated.sort((a, b) => a.sort_order - b.sort_order);
}

export async function setStoreSocialLinks(items: SocialLink[]): Promise<void> {
  await writeJsonFile(
    "social_links",
    items.sort((a, b) => a.sort_order - b.sort_order)
  );
}

export function newTimestamp(): string {
  return new Date().toISOString();
}