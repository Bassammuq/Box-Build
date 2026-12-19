export type UserRole = "admin" | "editor";

export type LocaleCode = "en" | "ar";

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  role: UserRole;
  created_at: string;
}

export interface SiteSettings {
  id: string;
  company_name_en: string;
  company_name_ar: string;
  phone: string | null;
  email: string | null;
  address_en: string | null;
  address_ar: string | null;
  website: string | null;
  /** @deprecated Prefer social_links table — kept for migration/compat. */
  social_instagram: string | null;
  /** @deprecated Prefer social_links table — kept for migration/compat. */
  social_twitter: string | null;
  /** @deprecated Prefer social_links table — kept for migration/compat. */
  social_linkedin: string | null;
  /** @deprecated Prefer social_links table — kept for migration/compat. */
  social_facebook: string | null;
  updated_at: string;
}

export type SocialIconKey =
  | "instagram"
  | "linkedin"
  | "facebook"
  | "x"
  | "youtube"
  | "website"
  | "link";

export interface SocialLink {
  id: string;
  label: string;
  url: string;
  icon: SocialIconKey;
  sort_order: number;
  is_published: boolean;
  updated_at: string;
}

export interface SiteImage {
  key: string;
  page_key: string;
  section_key: string;
  label_en: string;
  label_ar: string;
  image_url: string | null;
  fallback_url: string | null;
  alt_en: string | null;
  alt_ar: string | null;
  updated_at: string;
}

export interface PageContent {
  id: string;
  page_key: string;
  section_key: string;
  content_en: string | null;
  content_ar: string | null;
  meta: Record<string, unknown>;
  updated_at: string;
}

export interface PageContentSection {
  section_key: string;
  content_en: string | null;
  content_ar: string | null;
  meta?: Record<string, unknown>;
}

export interface Service {
  id: string;
  slug: string;
  title_en: string;
  title_ar: string;
  short_description_en: string | null;
  short_description_ar: string | null;
  description_en: string | null;
  description_ar: string | null;
  scope_en: string | null;
  scope_ar: string | null;
  image_url: string | null;
  icon: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProjectCategory {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  sort_order: number;
}

export interface Project {
  id: string;
  slug: string;
  title_en: string;
  title_ar: string;
  description_en: string | null;
  description_ar: string | null;
  scope_en: string | null;
  scope_ar: string | null;
  location_en: string | null;
  location_ar: string | null;
  completion_year: number | null;
  category_id: string | null;
  cover_image_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  category?: ProjectCategory | null;
}

export interface ProjectImage {
  id: string;
  project_id: string;
  image_url: string;
  alt_en: string | null;
  alt_ar: string | null;
  sort_order: number;
  is_cover: boolean;
  created_at: string;
}

export interface Client {
  id: string;
  name_en: string;
  name_ar: string | null;
  logo_url: string | null;
  website: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface MediaItem {
  id: string;
  file_name: string;
  file_url: string;
  file_path: string | null;
  mime_type: string | null;
  size_bytes: number | null;
  alt_en: string | null;
  alt_ar: string | null;
  folder: string;
  created_at: string;
  created_by: string | null;
}

export interface ContactMessage {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  service_required: string | null;
  project_details: string;
  is_read: boolean;
  created_at: string;
}

export interface ContactMessageInput {
  full_name: string;
  email: string;
  phone?: string | null;
  service_required?: string | null;
  project_details: string;
}

export interface ActivityLog {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

export interface DashboardStats {
  projectsCount: number;
  publishedProjectsCount: number;
  featuredProjectsCount: number;
  servicesCount: number;
  clientsCount: number;
  unreadMessagesCount: number;
  mediaCount: number;
}

export type SubmitContactResult =
  | { success: true; id: string; mock?: boolean }
  | { success: false; error: string };