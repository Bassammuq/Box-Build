"use server";

import { revalidatePath } from "next/cache";
import slugify from "slugify";
import { createClient as createServerSupabase } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  appendStoreActivity,
  getStoreClients,
  getStoreMedia,
  getStoreMessages,
  getStorePageContent,
  getStoreProjectsRaw,
  getStoreServices,
  getStoreSiteSettings,
  newTimestamp,
  setStoreClients,
  setStoreMedia,
  setStoreMessages,
  setStorePageContent,
  setStoreProjects,
  setStoreServices,
  setStoreSiteSettings,
  getStoreProjectImages,
  setStoreProjectImages,
  getStoreSiteImages,
  setStoreSiteImages,
  getStoreSocialLinks,
  setStoreSocialLinks,
} from "@/lib/data/store";
import {
  clearDemoAdminCookie,
  getAdminSession,
  setDemoAdminCookie,
} from "@/lib/admin/auth";
import { getAdminEmail, getAdminPassword } from "@/lib/admin/demo-token";
import type {
  Client,
  ContactMessage,
  MediaItem,
  PageContent,
  Project,
  ProjectImage,
  Service,
  SiteImage,
  SiteSettings,
  SocialIconKey,
  SocialLink,
} from "@/types/database";

export type ActionResult<T = void> =
  | { success: true; data?: T }
  | { success: false; error: string };

function revalidateAdmin(): void {
  // Invalidate the public site shell (footer/header contact + socials)
  // and admin dashboard for every locale after dashboard writes.
  revalidatePath("/", "layout");
  const pages = [
    "",
    "/about",
    "/services",
    "/projects",
    "/contact",
    "/admin",
    "/admin/media",
    "/admin/settings",
  ] as const;
  for (const locale of ["ar", "en"] as const) {
    revalidatePath(`/${locale}`, "layout");
    for (const page of pages) {
      revalidatePath(`/${locale}${page}`);
    }
  }
  revalidatePath("/[locale]", "layout");
  revalidatePath("/[locale]/admin", "layout");
  revalidatePath("/[locale]/contact");
}

async function logActivity(
  action: string,
  entityType: string,
  entityId: string | null,
  details: Record<string, unknown> = {}
): Promise<void> {
  const session = await getAdminSession();
  if (isSupabaseConfigured()) {
    const admin = createAdminClient();
    if (admin) {
      await admin.from("activity_log").insert({
        actor_id: session?.userId ?? null,
        action,
        entity_type: entityType,
        entity_id: entityId,
        details,
      });
      return;
    }
  }
  await appendStoreActivity({
    actor_id: session?.userId ?? null,
    action,
    entity_type: entityType,
    entity_id: entityId,
    details,
  });
}

export async function loginAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { success: false, error: "invalid" };
  }

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabase();
    if (!supabase) {
      return { success: false, error: "config" };
    }
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      return { success: false, error: "invalid" };
    }
    if (!(await getAdminSession())) {
      // Valid account but no admin/editor role
      await supabase.auth.signOut();
      return { success: false, error: "forbidden" };
    }
    revalidateAdmin();
    return { success: true };
  }

  const adminPassword = getAdminPassword();
  if (!adminPassword) {
    return { success: false, error: "config" };
  }
  const adminEmail = getAdminEmail();
  if (adminEmail && email.toLowerCase() !== adminEmail.toLowerCase()) {
    return { success: false, error: "invalid" };
  }
  if (password !== adminPassword) {
    return { success: false, error: "invalid" };
  }

  await setDemoAdminCookie();
  revalidateAdmin();
  return { success: true };
}

export async function logoutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabase();
    if (supabase) {
      await supabase.auth.signOut();
    }
  }
  await clearDemoAdminCookie();
  revalidateAdmin();
}

function makeSlug(value: string, fallback: string): string {
  const slug = slugify(value, { lower: true, strict: true });
  return slug || fallback;
}

export type ProjectFormInput = {
  id?: string;
  slug?: string;
  title_en: string;
  title_ar: string;
  description_en?: string;
  description_ar?: string;
  scope_en?: string;
  scope_ar?: string;
  location_en?: string;
  location_ar?: string;
  completion_year?: number | null;
  category_id?: string | null;
  cover_image_url?: string | null;
  is_featured?: boolean;
  is_published?: boolean;
  sort_order?: number;
};

function parseProjectForm(formData: FormData): ProjectFormInput {
  const yearRaw = String(formData.get("completion_year") ?? "").trim();
  const input: ProjectFormInput = {
    id: String(formData.get("id") ?? "") || undefined,
    slug: String(formData.get("slug") ?? "").trim() || undefined,
    title_en: String(formData.get("title_en") ?? "").trim(),
    title_ar: String(formData.get("title_ar") ?? "").trim(),
    description_en: String(formData.get("description_en") ?? ""),
    description_ar: String(formData.get("description_ar") ?? ""),
    scope_en: String(formData.get("scope_en") ?? ""),
    scope_ar: String(formData.get("scope_ar") ?? ""),
    location_en: String(formData.get("location_en") ?? ""),
    location_ar: String(formData.get("location_ar") ?? ""),
    completion_year: yearRaw ? Number(yearRaw) : null,
    category_id: String(formData.get("category_id") ?? "") || null,
    is_featured: formData.get("is_featured") === "on",
    is_published: formData.get("is_published") === "on",
    sort_order: Number(formData.get("sort_order") ?? 0) || 0,
  };
  // The cover is managed by the gallery; only touch it when explicitly submitted
  if (formData.has("cover_image_url")) {
    input.cover_image_url = String(formData.get("cover_image_url") ?? "") || null;
  }
  return input;
}

export async function saveProjectAction(
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  if (!(await requireSession())) {
    return { success: false, error: "unauthorized" };
  }
  const input = parseProjectForm(formData);
  if (!input.title_en || !input.title_ar) {
    return { success: false, error: "required" };
  }

  const slug =
    input.slug ?? makeSlug(input.title_en, crypto.randomUUID().slice(0, 8));
  const now = newTimestamp();

  if (isSupabaseConfigured()) {
    const admin = createAdminClient();
    const supabase = admin ?? (await createServerSupabase());
    if (!supabase) {
      return { success: false, error: "config" };
    }

    const payload = {
      slug,
      title_en: input.title_en,
      title_ar: input.title_ar,
      description_en: input.description_en || null,
      description_ar: input.description_ar || null,
      scope_en: input.scope_en || null,
      scope_ar: input.scope_ar || null,
      location_en: input.location_en || null,
      location_ar: input.location_ar || null,
      completion_year: input.completion_year,
      category_id: input.category_id,
      cover_image_url: input.cover_image_url,
      is_featured: input.is_featured ?? false,
      is_published: input.is_published ?? false,
      sort_order: input.sort_order ?? 0,
      updated_at: now,
    };

    if (input.id) {
      const { error } = await supabase
        .from("projects")
        .update(payload)
        .eq("id", input.id);
      if (error) {
        return { success: false, error: error.message };
      }
      await logActivity("project_updated", "project", input.id, { slug });
      revalidateAdmin();
      return { success: true, data: { id: input.id } };
    }

    const { data, error } = await supabase
      .from("projects")
      .insert({ ...payload, created_at: now })
      .select("id")
      .single();
    if (error || !data) {
      return { success: false, error: error?.message ?? "insert failed" };
    }
    await logActivity("project_created", "project", data.id, { slug });
    revalidateAdmin();
    return { success: true, data: { id: data.id } };
  }

  const projects = await getStoreProjectsRaw();
  if (input.id) {
    const index = projects.findIndex((p) => p.id === input.id);
    if (index === -1) {
      return { success: false, error: "not found" };
    }
    projects[index] = {
      ...projects[index],
      ...input,
      slug,
      updated_at: now,
    } as Project;
    await setStoreProjects(projects);
    await logActivity("project_updated", "project", input.id, { slug });
    revalidateAdmin();
    return { success: true, data: { id: input.id } };
  }

  const id = crypto.randomUUID();
  const project: Project = {
    id,
    slug,
    title_en: input.title_en,
    title_ar: input.title_ar,
    description_en: input.description_en || null,
    description_ar: input.description_ar || null,
    scope_en: input.scope_en || null,
    scope_ar: input.scope_ar || null,
    location_en: input.location_en || null,
    location_ar: input.location_ar || null,
    completion_year: input.completion_year ?? null,
    category_id: input.category_id ?? null,
    cover_image_url: input.cover_image_url ?? null,
    is_featured: input.is_featured ?? false,
    is_published: input.is_published ?? false,
    sort_order: input.sort_order ?? 0,
    created_at: now,
    updated_at: now,
  };
  projects.push(project);
  await setStoreProjects(projects);
  await logActivity("project_created", "project", id, { slug });
  revalidateAdmin();
  return { success: true, data: { id } };
}

async function requireSession(): Promise<boolean> {
  return Boolean(await getAdminSession());
}

function dbClient() {
  return createAdminClient() ?? createServerSupabase();
}

/** Add one or more uploaded images to a project's gallery. */
export async function addProjectImagesAction(
  projectId: string,
  urls: string[]
): Promise<ActionResult<ProjectImage[]>> {
  if (!(await requireSession())) return { success: false, error: "unauthorized" };
  const clean = urls.map((u) => u.trim()).filter(Boolean);
  if (!projectId || clean.length === 0) return { success: false, error: "required" };
  const now = newTimestamp();

  if (isSupabaseConfigured()) {
    const db = await dbClient();
    if (!db) return { success: false, error: "config" };
    const { data: existing } = await db
      .from("project_images")
      .select("sort_order, is_cover")
      .eq("project_id", projectId);
    const start = (existing ?? []).reduce((m, r) => Math.max(m, r.sort_order + 1), 0);
    const hasCover = (existing ?? []).some((r) => r.is_cover);
    const rows = clean.map((image_url, i) => ({
      project_id: projectId,
      image_url,
      sort_order: start + i,
      is_cover: !hasCover && i === 0,
    }));
    const { data, error } = await db.from("project_images").insert(rows).select("*");
    if (error) return { success: false, error: error.message };
    if (!hasCover) {
      await db.from("projects").update({ cover_image_url: clean[0] }).eq("id", projectId);
    }
    await logActivity("project_images_added", "project", projectId, { count: clean.length });
    revalidateAdmin();
    return { success: true, data: data as ProjectImage[] };
  }

  const images = await getStoreProjectImages();
  const mine = images.filter((img) => img.project_id === projectId);
  const start = mine.reduce((m, r) => Math.max(m, r.sort_order + 1), 0);
  const hasCover = mine.some((r) => r.is_cover);
  const created: ProjectImage[] = clean.map((image_url, i) => ({
    id: crypto.randomUUID(),
    project_id: projectId,
    image_url,
    alt_en: null,
    alt_ar: null,
    sort_order: start + i,
    is_cover: !hasCover && i === 0,
    created_at: now,
  }));
  await setStoreProjectImages([...images, ...created]);
  if (!hasCover) {
    const projects = await getStoreProjectsRaw();
    await setStoreProjects(
      projects.map((p) => (p.id === projectId ? { ...p, cover_image_url: clean[0], updated_at: now } : p))
    );
  }
  await logActivity("project_images_added", "project", projectId, { count: clean.length });
  revalidateAdmin();
  return { success: true, data: created };
}

/** Mark a gallery image as the project's main (cover) image. */
export async function setProjectCoverImageAction(
  projectId: string,
  imageId: string
): Promise<ActionResult> {
  if (!(await requireSession())) return { success: false, error: "unauthorized" };
  const now = newTimestamp();

  if (isSupabaseConfigured()) {
    const db = await dbClient();
    if (!db) return { success: false, error: "config" };
    const { data: image, error } = await db
      .from("project_images")
      .select("image_url")
      .eq("id", imageId)
      .eq("project_id", projectId)
      .maybeSingle();
    if (error || !image) return { success: false, error: error?.message ?? "not found" };
    await db.from("project_images").update({ is_cover: false }).eq("project_id", projectId);
    await db.from("project_images").update({ is_cover: true }).eq("id", imageId);
    await db.from("projects").update({ cover_image_url: image.image_url, updated_at: now }).eq("id", projectId);
    await logActivity("project_cover_changed", "project", projectId);
    revalidateAdmin();
    return { success: true };
  }

  const images = await getStoreProjectImages();
  const target = images.find((img) => img.id === imageId && img.project_id === projectId);
  if (!target) return { success: false, error: "not found" };
  await setStoreProjectImages(
    images.map((img) =>
      img.project_id === projectId ? { ...img, is_cover: img.id === imageId } : img
    )
  );
  const projects = await getStoreProjectsRaw();
  await setStoreProjects(
    projects.map((p) => (p.id === projectId ? { ...p, cover_image_url: target.image_url, updated_at: now } : p))
  );
  await logActivity("project_cover_changed", "project", projectId);
  revalidateAdmin();
  return { success: true };
}

/** Remove an image from a project's gallery (promotes the next image to cover if needed). */
export async function deleteProjectImageAction(
  projectId: string,
  imageId: string
): Promise<ActionResult> {
  if (!(await requireSession())) return { success: false, error: "unauthorized" };
  const now = newTimestamp();

  if (isSupabaseConfigured()) {
    const db = await dbClient();
    if (!db) return { success: false, error: "config" };
    const { data: removed } = await db
      .from("project_images")
      .delete()
      .eq("id", imageId)
      .eq("project_id", projectId)
      .select("is_cover")
      .maybeSingle();
    if (removed?.is_cover) {
      const { data: next } = await db
        .from("project_images")
        .select("id, image_url")
        .eq("project_id", projectId)
        .order("sort_order")
        .limit(1)
        .maybeSingle();
      if (next) await db.from("project_images").update({ is_cover: true }).eq("id", next.id);
      await db
        .from("projects")
        .update({ cover_image_url: next?.image_url ?? null, updated_at: now })
        .eq("id", projectId);
    }
    await logActivity("project_image_deleted", "project", projectId);
    revalidateAdmin();
    return { success: true };
  }

  const images = await getStoreProjectImages();
  const removed = images.find((img) => img.id === imageId && img.project_id === projectId);
  let remaining = images.filter((img) => img.id !== imageId);
  if (removed?.is_cover) {
    const next = remaining
      .filter((img) => img.project_id === projectId)
      .sort((a, b) => a.sort_order - b.sort_order)[0];
    remaining = remaining.map((img) => (next && img.id === next.id ? { ...img, is_cover: true } : img));
    const projects = await getStoreProjectsRaw();
    await setStoreProjects(
      projects.map((p) =>
        p.id === projectId ? { ...p, cover_image_url: next?.image_url ?? null, updated_at: now } : p
      )
    );
  }
  await setStoreProjectImages(remaining);
  await logActivity("project_image_deleted", "project", projectId);
  revalidateAdmin();
  return { success: true };
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  if (!(await requireSession())) {
    return { success: false, error: "unauthorized" };
  }
  if (isSupabaseConfigured()) {
    const admin = createAdminClient() ?? (await createServerSupabase());
    if (!admin) {
      return { success: false, error: "config" };
    }
    const { error } = await admin.from("projects").delete().eq("id", id);
    if (error) {
      return { success: false, error: error.message };
    }
    await logActivity("project_deleted", "project", id);
    revalidateAdmin();
    return { success: true };
  }
  const projects = await getStoreProjectsRaw();
  await setStoreProjects(projects.filter((p) => p.id !== id));
  const images = await getStoreProjectImages();
  await setStoreProjectImages(images.filter((img) => img.project_id !== id));
  await logActivity("project_deleted", "project", id);
  revalidateAdmin();
  return { success: true };
}

export async function toggleProjectPublishedAction(
  id: string,
  isPublished: boolean
): Promise<ActionResult> {
  if (!(await requireSession())) {
    return { success: false, error: "unauthorized" };
  }
  if (isSupabaseConfigured()) {
    const admin = createAdminClient() ?? (await createServerSupabase());
    if (!admin) {
      return { success: false, error: "config" };
    }
    const { error } = await admin
      .from("projects")
      .update({ is_published: isPublished, updated_at: newTimestamp() })
      .eq("id", id);
    if (error) {
      return { success: false, error: error.message };
    }
    revalidateAdmin();
    return { success: true };
  }
  const projects = await getStoreProjectsRaw();
  const idx = projects.findIndex((p) => p.id === id);
  if (idx === -1) {
    return { success: false, error: "not found" };
  }
  projects[idx] = {
    ...projects[idx],
    is_published: isPublished,
    updated_at: newTimestamp(),
  };
  await setStoreProjects(projects);
  revalidateAdmin();
  return { success: true };
}

export async function toggleProjectFeaturedAction(
  id: string,
  isFeatured: boolean
): Promise<ActionResult> {
  if (!(await requireSession())) {
    return { success: false, error: "unauthorized" };
  }
  if (isSupabaseConfigured()) {
    const admin = createAdminClient() ?? (await createServerSupabase());
    if (!admin) {
      return { success: false, error: "config" };
    }
    const { error } = await admin
      .from("projects")
      .update({ is_featured: isFeatured, updated_at: newTimestamp() })
      .eq("id", id);
    if (error) {
      return { success: false, error: error.message };
    }
    revalidateAdmin();
    return { success: true };
  }
  const projects = await getStoreProjectsRaw();
  const idx = projects.findIndex((p) => p.id === id);
  if (idx === -1) {
    return { success: false, error: "not found" };
  }
  projects[idx] = {
    ...projects[idx],
    is_featured: isFeatured,
    updated_at: newTimestamp(),
  };
  await setStoreProjects(projects);
  revalidateAdmin();
  return { success: true };
}

function parseServiceForm(formData: FormData) {
  return {
    id: String(formData.get("id") ?? "") || undefined,
    slug: String(formData.get("slug") ?? "").trim() || undefined,
    title_en: String(formData.get("title_en") ?? "").trim(),
    title_ar: String(formData.get("title_ar") ?? "").trim(),
    short_description_en: String(formData.get("short_description_en") ?? ""),
    short_description_ar: String(formData.get("short_description_ar") ?? ""),
    description_en: String(formData.get("description_en") ?? ""),
    description_ar: String(formData.get("description_ar") ?? ""),
    scope_en: String(formData.get("scope_en") ?? ""),
    scope_ar: String(formData.get("scope_ar") ?? ""),
    image_url: String(formData.get("image_url") ?? "") || null,
    sort_order: Number(formData.get("sort_order") ?? 0) || 0,
    is_published: formData.get("is_published") === "on",
  };
}

export async function saveServiceAction(
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  if (!(await requireSession())) {
    return { success: false, error: "unauthorized" };
  }
  const input = parseServiceForm(formData);
  if (!input.title_en || !input.title_ar) {
    return { success: false, error: "required" };
  }
  const slug =
    input.slug ?? makeSlug(input.title_en, crypto.randomUUID().slice(0, 8));
  const now = newTimestamp();

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient() ?? (await createServerSupabase());
    if (!supabase) {
      return { success: false, error: "config" };
    }
    const payload = {
      slug,
      title_en: input.title_en,
      title_ar: input.title_ar,
      short_description_en: input.short_description_en || null,
      short_description_ar: input.short_description_ar || null,
      description_en: input.description_en || null,
      description_ar: input.description_ar || null,
      scope_en: input.scope_en || null,
      scope_ar: input.scope_ar || null,
      image_url: input.image_url,
      sort_order: input.sort_order,
      is_published: input.is_published,
      icon: null,
      updated_at: now,
    };
    if (input.id) {
      const { error } = await supabase
        .from("services")
        .update(payload)
        .eq("id", input.id);
      if (error) {
        return { success: false, error: error.message };
      }
      await logActivity("service_updated", "service", input.id);
      revalidateAdmin();
      return { success: true, data: { id: input.id } };
    }
    const { data, error } = await supabase
      .from("services")
      .insert({ ...payload, created_at: now })
      .select("id")
      .single();
    if (error || !data) {
      return { success: false, error: error?.message ?? "insert failed" };
    }
    await logActivity("service_created", "service", data.id);
    revalidateAdmin();
    return { success: true, data: { id: data.id } };
  }

  const services = await getStoreServices();
  if (input.id) {
    const idx = services.findIndex((s) => s.id === input.id);
    if (idx === -1) {
      return { success: false, error: "not found" };
    }
    services[idx] = {
      ...services[idx],
      ...input,
      slug,
      updated_at: now,
    } as Service;
    await setStoreServices(services);
    revalidateAdmin();
    return { success: true, data: { id: input.id } };
  }
  const id = crypto.randomUUID();
  services.push({
    id,
    slug,
    title_en: input.title_en,
    title_ar: input.title_ar,
    short_description_en: input.short_description_en || null,
    short_description_ar: input.short_description_ar || null,
    description_en: input.description_en || null,
    description_ar: input.description_ar || null,
    scope_en: input.scope_en || null,
    scope_ar: input.scope_ar || null,
    image_url: input.image_url,
    icon: null,
    sort_order: input.sort_order,
    is_published: input.is_published,
    created_at: now,
    updated_at: now,
  });
  await setStoreServices(services);
  await logActivity("service_created", "service", id);
  revalidateAdmin();
  return { success: true, data: { id } };
}

export async function deleteServiceAction(id: string): Promise<ActionResult> {
  if (!(await requireSession())) {
    return { success: false, error: "unauthorized" };
  }
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient() ?? (await createServerSupabase());
    if (!supabase) {
      return { success: false, error: "config" };
    }
    const { error } = await supabase.from("services").delete().eq("id", id);
    if (error) {
      return { success: false, error: error.message };
    }
    revalidateAdmin();
    return { success: true };
  }
  const services = await getStoreServices();
  await setStoreServices(services.filter((s) => s.id !== id));
  revalidateAdmin();
  return { success: true };
}

export async function toggleServicePublishedAction(
  id: string,
  isPublished: boolean
): Promise<ActionResult> {
  if (!(await requireSession())) {
    return { success: false, error: "unauthorized" };
  }
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient() ?? (await createServerSupabase());
    if (!supabase) {
      return { success: false, error: "config" };
    }
    const { error } = await supabase
      .from("services")
      .update({ is_published: isPublished, updated_at: newTimestamp() })
      .eq("id", id);
    if (error) {
      return { success: false, error: error.message };
    }
    revalidateAdmin();
    return { success: true };
  }
  const services = await getStoreServices();
  const idx = services.findIndex((s) => s.id === id);
  if (idx === -1) {
    return { success: false, error: "not found" };
  }
  services[idx].is_published = isPublished;
  services[idx].updated_at = newTimestamp();
  await setStoreServices(services);
  revalidateAdmin();
  return { success: true };
}

function parseClientForm(formData: FormData) {
  return {
    id: String(formData.get("id") ?? "") || undefined,
    name_en: String(formData.get("name_en") ?? "").trim(),
    name_ar: String(formData.get("name_ar") ?? "").trim(),
    logo_url: String(formData.get("logo_url") ?? "") || null,
    website: String(formData.get("website") ?? "") || null,
    sort_order: Number(formData.get("sort_order") ?? 0) || 0,
    is_published: formData.get("is_published") === "on",
  };
}

export async function saveClientAction(
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  if (!(await requireSession())) {
    return { success: false, error: "unauthorized" };
  }
  const input = parseClientForm(formData);
  if (!input.name_en) {
    return { success: false, error: "required" };
  }
  const now = newTimestamp();

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient() ?? (await createServerSupabase());
    if (!supabase) {
      return { success: false, error: "config" };
    }
    const payload = {
      name_en: input.name_en,
      name_ar: input.name_ar || null,
      logo_url: input.logo_url,
      website: input.website,
      sort_order: input.sort_order,
      is_published: input.is_published,
      updated_at: now,
    };
    if (input.id) {
      const { error } = await supabase
        .from("clients")
        .update(payload)
        .eq("id", input.id);
      if (error) {
        return { success: false, error: error.message };
      }
      revalidateAdmin();
      return { success: true, data: { id: input.id } };
    }
    const { data, error } = await supabase
      .from("clients")
      .insert({ ...payload, created_at: now })
      .select("id")
      .single();
    if (error || !data) {
      return { success: false, error: error?.message ?? "insert failed" };
    }
    revalidateAdmin();
    return { success: true, data: { id: data.id } };
  }

  const clients = await getStoreClients();
  if (input.id) {
    const idx = clients.findIndex((c) => c.id === input.id);
    if (idx === -1) {
      return { success: false, error: "not found" };
    }
    clients[idx] = { ...clients[idx], ...input, updated_at: now } as Client;
    await setStoreClients(clients);
    revalidateAdmin();
    return { success: true, data: { id: input.id } };
  }
  const id = crypto.randomUUID();
  clients.push({
    id,
    name_en: input.name_en,
    name_ar: input.name_ar || null,
    logo_url: input.logo_url,
    website: input.website,
    sort_order: input.sort_order,
    is_published: input.is_published,
    created_at: now,
    updated_at: now,
  });
  await setStoreClients(clients);
  revalidateAdmin();
  return { success: true, data: { id } };
}

export async function deleteClientAction(id: string): Promise<ActionResult> {
  if (!(await requireSession())) {
    return { success: false, error: "unauthorized" };
  }
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient() ?? (await createServerSupabase());
    if (!supabase) {
      return { success: false, error: "config" };
    }
    const { error } = await supabase.from("clients").delete().eq("id", id);
    if (error) {
      return { success: false, error: error.message };
    }
    revalidateAdmin();
    return { success: true };
  }
  const clients = await getStoreClients();
  await setStoreClients(clients.filter((c) => c.id !== id));
  revalidateAdmin();
  return { success: true };
}

export async function deleteMediaAction(id: string): Promise<ActionResult> {
  if (!(await requireSession())) {
    return { success: false, error: "unauthorized" };
  }
  if (isSupabaseConfigured()) {
    const admin = createAdminClient();
    if (!admin) {
      return { success: false, error: "config" };
    }
    const { data: item } = await admin
      .from("media")
      .select("file_path")
      .eq("id", id)
      .maybeSingle();
    if (item?.file_path) {
      await admin.storage.from("media").remove([item.file_path]);
    }
    const { error } = await admin.from("media").delete().eq("id", id);
    if (error) {
      return { success: false, error: error.message };
    }
    revalidateAdmin();
    return { success: true };
  }
  const media = await getStoreMedia();
  await setStoreMedia(media.filter((m) => m.id !== id));
  revalidateAdmin();
  return { success: true };
}

export async function saveMediaRecordAction(
  item: Omit<MediaItem, "id" | "created_at"> & { id?: string }
): Promise<ActionResult<{ id: string }>> {
  if (!(await requireSession())) {
    return { success: false, error: "unauthorized" };
  }
  const now = newTimestamp();
  if (isSupabaseConfigured()) {
    const admin = createAdminClient();
    if (!admin) {
      return { success: false, error: "config" };
    }
    const { data, error } = await admin
      .from("media")
      .insert({ ...item, created_at: now })
      .select("id")
      .single();
    if (error || !data) {
      return { success: false, error: error?.message ?? "insert failed" };
    }
    revalidateAdmin();
    return { success: true, data: { id: data.id } };
  }
  const media = await getStoreMedia();
  const id = crypto.randomUUID();
  media.unshift({
    ...item,
    id,
    created_at: now,
  } as MediaItem);
  await setStoreMedia(media);
  revalidateAdmin();
  return { success: true, data: { id } };
}

export async function setMessageReadAction(
  id: string,
  isRead: boolean
): Promise<ActionResult> {
  if (!(await requireSession())) {
    return { success: false, error: "unauthorized" };
  }
  if (isSupabaseConfigured()) {
    const admin = createAdminClient() ?? (await createServerSupabase());
    if (!admin) {
      return { success: false, error: "config" };
    }
    const { error } = await admin
      .from("contact_messages")
      .update({ is_read: isRead })
      .eq("id", id);
    if (error) {
      return { success: false, error: error.message };
    }
    revalidateAdmin();
    return { success: true };
  }
  const messages = await getStoreMessages();
  const idx = messages.findIndex((m) => m.id === id);
  if (idx === -1) {
    return { success: false, error: "not found" };
  }
  messages[idx].is_read = isRead;
  await setStoreMessages(messages);
  revalidateAdmin();
  return { success: true };
}

export async function deleteMessageAction(id: string): Promise<ActionResult> {
  if (!(await requireSession())) {
    return { success: false, error: "unauthorized" };
  }
  if (isSupabaseConfigured()) {
    const admin = createAdminClient() ?? (await createServerSupabase());
    if (!admin) {
      return { success: false, error: "config" };
    }
    const { error } = await admin
      .from("contact_messages")
      .delete()
      .eq("id", id);
    if (error) {
      return { success: false, error: error.message };
    }
    revalidateAdmin();
    return { success: true };
  }
  const messages = await getStoreMessages();
  await setStoreMessages(messages.filter((m) => m.id !== id));
  revalidateAdmin();
  return { success: true };
}

export async function savePageContentAction(
  formData: FormData
): Promise<ActionResult> {
  if (!(await requireSession())) {
    return { success: false, error: "unauthorized" };
  }
  const pageKey = String(formData.get("page_key") ?? "");
  const sectionKey = String(formData.get("section_key") ?? "");
  const contentEn = String(formData.get("content_en") ?? "");
  const contentAr = String(formData.get("content_ar") ?? "");
  const now = newTimestamp();

  if (!pageKey || !sectionKey) {
    return { success: false, error: "required" };
  }

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient() ?? (await createServerSupabase());
    if (!supabase) {
      return { success: false, error: "config" };
    }
    const { data: existing } = await supabase
      .from("page_content")
      .select("id")
      .eq("page_key", pageKey)
      .eq("section_key", sectionKey)
      .maybeSingle();

    if (existing?.id) {
      const { error } = await supabase
        .from("page_content")
        .update({
          content_en: contentEn,
          content_ar: contentAr,
          updated_at: now,
        })
        .eq("id", existing.id);
      if (error) {
        return { success: false, error: error.message };
      }
    } else {
      const { error } = await supabase.from("page_content").insert({
        page_key: pageKey,
        section_key: sectionKey,
        content_en: contentEn,
        content_ar: contentAr,
        meta: {},
        updated_at: now,
      });
      if (error) {
        return { success: false, error: error.message };
      }
    }
    revalidateAdmin();
    return { success: true };
  }

  const sections = await getStorePageContent();
  const idx = sections.findIndex(
    (s) => s.page_key === pageKey && s.section_key === sectionKey
  );
  if (idx === -1) {
    sections.push({
      id: crypto.randomUUID(),
      page_key: pageKey,
      section_key: sectionKey,
      content_en: contentEn,
      content_ar: contentAr,
      meta: {},
      updated_at: now,
    });
  } else {
    sections[idx] = {
      ...sections[idx],
      content_en: contentEn,
      content_ar: contentAr,
      updated_at: now,
    };
  }
  await setStorePageContent(sections);
  revalidateAdmin();
  return { success: true };
}

export async function saveSiteSettingsAction(
  formData: FormData
): Promise<ActionResult> {
  if (!(await requireSession())) {
    return { success: false, error: "unauthorized" };
  }
  const now = newTimestamp();
  const previous = await getStoreSiteSettings();
  const settings: SiteSettings = {
    id: "main",
    company_name_en: String(formData.get("company_name_en") ?? ""),
    company_name_ar: String(formData.get("company_name_ar") ?? ""),
    phone: String(formData.get("phone") ?? "") || null,
    email: String(formData.get("email") ?? "") || null,
    address_en: String(formData.get("address_en") ?? "") || null,
    address_ar: String(formData.get("address_ar") ?? "") || null,
    website: String(formData.get("website") ?? "") || null,
    // Legacy columns preserved; public site uses social_links.
    social_instagram: previous.social_instagram,
    social_twitter: previous.social_twitter,
    social_linkedin: previous.social_linkedin,
    social_facebook: previous.social_facebook,
    updated_at: now,
  };

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient() ?? (await createServerSupabase());
    if (!supabase) {
      return { success: false, error: "config" };
    }
    const { error } = await supabase
      .from("site_settings")
      .upsert(settings, { onConflict: "id" });
    if (error) {
      return { success: false, error: error.message };
    }
    revalidateAdmin();
    return { success: true };
  }

  await setStoreSiteSettings(settings);
  revalidateAdmin();
  return { success: true };
}

const SOCIAL_ICONS: SocialIconKey[] = [
  "instagram",
  "linkedin",
  "facebook",
  "x",
  "youtube",
  "website",
  "link",
];

function parseSocialIcon(value: string): SocialIconKey {
  return SOCIAL_ICONS.includes(value as SocialIconKey)
    ? (value as SocialIconKey)
    : "link";
}

export async function saveSocialLinksAction(
  links: Array<{
    id?: string;
    label: string;
    url: string;
    icon?: string;
    is_published?: boolean;
  }>
): Promise<ActionResult> {
  if (!(await requireSession())) {
    return { success: false, error: "unauthorized" };
  }

  const now = newTimestamp();
  const cleaned: SocialLink[] = links
    .map((link, index) => {
      const label = link.label.trim();
      const url = link.url.trim();
      if (!label || !url) return null;
      return {
        id: link.id?.trim() || crypto.randomUUID(),
        label,
        url,
        icon: parseSocialIcon(link.icon ?? "link"),
        sort_order: index + 1,
        is_published: link.is_published !== false,
        updated_at: now,
      } satisfies SocialLink;
    })
    .filter((item): item is SocialLink => item !== null);

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient() ?? (await createServerSupabase());
    if (!supabase) {
      return { success: false, error: "config" };
    }
    const { error: delError } = await supabase
      .from("social_links")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000");
    if (delError) {
      return { success: false, error: delError.message };
    }
    if (cleaned.length > 0) {
      const { error } = await supabase.from("social_links").insert(cleaned);
      if (error) {
        return { success: false, error: error.message };
      }
    }
    revalidateAdmin();
    return { success: true };
  }

  await setStoreSocialLinks(cleaned);
  revalidateAdmin();
  return { success: true };
}

export async function updateSiteImageAction(
  key: string,
  imageUrl: string | null
): Promise<ActionResult> {
  if (!(await requireSession())) {
    return { success: false, error: "unauthorized" };
  }

  const now = newTimestamp();
  const images = await getStoreSiteImages();
  const next = images.map((item) =>
    item.key === key
      ? { ...item, image_url: imageUrl, updated_at: now }
      : item
  );

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient() ?? (await createServerSupabase());
    if (!supabase) {
      return { success: false, error: "config" };
    }
    const slot = next.find((item) => item.key === key);
    if (!slot) {
      return { success: false, error: "not_found" };
    }
    const { error } = await supabase.from("site_images").upsert(slot, {
      onConflict: "key",
    });
    if (error) {
      return { success: false, error: error.message };
    }
    // Also keep local mirror for demo consistency.
    await setStoreSiteImages(next);
    revalidateAdmin();
    return { success: true };
  }

  await setStoreSiteImages(next);
  revalidateAdmin();
  return { success: true };
}

export async function getSiteImagesAdmin(): Promise<SiteImage[]> {
  return getStoreSiteImages();
}

export async function getSocialLinksAdmin(): Promise<SocialLink[]> {
  return getStoreSocialLinks();
}

export async function getDemoSettings(): Promise<SiteSettings> {
  return getStoreSiteSettings();
}

export async function getAllPageContentAdmin(): Promise<PageContent[]> {
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient() ?? (await createServerSupabase());
    if (supabase) {
      const { data } = await supabase.from("page_content").select("*");
      if (data) {
        return data as PageContent[];
      }
    }
  }
  return getStorePageContent();
}

export type { ContactMessage };