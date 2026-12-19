-- BOX BUILD CONSTRUCTION — Database Schema
-- Run this in the Supabase SQL Editor

-- Extensions
create extension if not exists "uuid-ossp";

-- Profiles (admin users linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  -- New sign-ups get no privileges; promote explicitly (see README)
  role text not null default 'viewer' check (role in ('admin', 'editor', 'viewer')),
  created_at timestamptz not null default now()
);

-- Site settings / company info
create table if not exists public.site_settings (
  id text primary key default 'main',
  company_name_en text not null default 'BOX BUILD CONSTRUCTION',
  company_name_ar text not null default 'شركة إعمار الصندوق للمقاولات',
  phone text,
  email text,
  address_en text,
  address_ar text,
  website text,
  social_instagram text,
  social_twitter text,
  social_linkedin text,
  social_facebook text,
  updated_at timestamptz not null default now()
);

-- Flexible social links (dashboard-managed)
create table if not exists public.social_links (
  id uuid primary key default uuid_generate_v4(),
  label text not null,
  url text not null,
  icon text not null default 'link',
  sort_order int not null default 0,
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Site chrome / banner image slots (dashboard-managed)
create table if not exists public.site_images (
  key text primary key,
  page_key text not null,
  section_key text not null,
  label_en text not null,
  label_ar text not null,
  image_url text,
  fallback_url text,
  alt_en text,
  alt_ar text,
  updated_at timestamptz not null default now()
);

-- Page content (CMS key/value bilingual)
create table if not exists public.page_content (
  id uuid primary key default uuid_generate_v4(),
  page_key text not null,
  section_key text not null,
  content_en text,
  content_ar text,
  meta jsonb default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique (page_key, section_key)
);

-- Services
create table if not exists public.services (
  id uuid primary key default uuid_generate_v4(),
  slug text not null unique,
  title_en text not null,
  title_ar text not null,
  short_description_en text,
  short_description_ar text,
  description_en text,
  description_ar text,
  scope_en text,
  scope_ar text,
  image_url text,
  icon text,
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Project categories
create table if not exists public.project_categories (
  id uuid primary key default uuid_generate_v4(),
  slug text not null unique,
  name_en text not null,
  name_ar text not null,
  sort_order int not null default 0
);

-- Projects
create table if not exists public.projects (
  id uuid primary key default uuid_generate_v4(),
  slug text not null unique,
  title_en text not null,
  title_ar text not null,
  description_en text,
  description_ar text,
  scope_en text,
  scope_ar text,
  location_en text,
  location_ar text,
  completion_year int,
  category_id uuid references public.project_categories(id) on delete set null,
  cover_image_url text,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Project images
create table if not exists public.project_images (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid not null references public.projects(id) on delete cascade,
  image_url text not null,
  alt_en text,
  alt_ar text,
  sort_order int not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);

-- Clients
create table if not exists public.clients (
  id uuid primary key default uuid_generate_v4(),
  name_en text not null,
  name_ar text,
  logo_url text,
  website text,
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Media library
create table if not exists public.media (
  id uuid primary key default uuid_generate_v4(),
  file_name text not null,
  file_url text not null,
  file_path text,
  mime_type text,
  size_bytes bigint,
  alt_en text,
  alt_ar text,
  folder text default 'general',
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

-- Contact messages
create table if not exists public.contact_messages (
  id uuid primary key default uuid_generate_v4(),
  full_name text not null,
  email text not null,
  phone text,
  service_required text,
  project_details text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Activity log
create table if not exists public.activity_log (
  id uuid primary key default uuid_generate_v4(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text,
  entity_id text,
  details jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_projects_published on public.projects(is_published, sort_order);
create index if not exists idx_projects_featured on public.projects(is_featured) where is_featured = true;
create index if not exists idx_services_published on public.services(is_published, sort_order);
create index if not exists idx_clients_published on public.clients(is_published, sort_order);
create index if not exists idx_messages_unread on public.contact_messages(is_read, created_at desc);
create index if not exists idx_project_images_project on public.project_images(project_id, sort_order);
create index if not exists idx_page_content_keys on public.page_content(page_key, section_key);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'viewer'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Updated_at helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_updated_at on public.projects;
create trigger projects_updated_at before update on public.projects
  for each row execute procedure public.set_updated_at();

drop trigger if exists services_updated_at on public.services;
create trigger services_updated_at before update on public.services
  for each row execute procedure public.set_updated_at();

drop trigger if exists clients_updated_at on public.clients;
create trigger clients_updated_at before update on public.clients
  for each row execute procedure public.set_updated_at();

-- =========================
-- Row Level Security (RLS)
-- =========================

alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.social_links enable row level security;
alter table public.site_images enable row level security;
alter table public.page_content enable row level security;
alter table public.services enable row level security;
alter table public.project_categories enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.clients enable row level security;
alter table public.media enable row level security;
alter table public.contact_messages enable row level security;
alter table public.activity_log enable row level security;

-- Helper: is authenticated admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin', 'editor')
  );
$$;

-- Public read policies (published content)
create policy "Public read published projects"
  on public.projects for select
  using (is_published = true or public.is_admin());

create policy "Public read project images"
  on public.project_images for select
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and (p.is_published = true or public.is_admin())
    )
  );

create policy "Public read categories"
  on public.project_categories for select
  using (true);

create policy "Public read published services"
  on public.services for select
  using (is_published = true or public.is_admin());

create policy "Public read published clients"
  on public.clients for select
  using (is_published = true or public.is_admin());

create policy "Public read page content"
  on public.page_content for select
  using (true);

create policy "Public read site settings"
  on public.site_settings for select
  using (true);

create policy "Public read social links"
  on public.social_links for select
  using (is_published = true or public.is_admin());

create policy "Public read site images"
  on public.site_images for select
  using (true);

create policy "Public read media"
  on public.media for select
  using (true);

-- Public insert contact messages
create policy "Anyone can submit contact messages"
  on public.contact_messages for insert
  with check (true);

-- Admin full access
-- Only full admins may change roles (editors cannot self-promote)
create or replace function public.is_full_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

create policy "Admins manage profiles" on public.profiles
  for all using (public.is_full_admin()) with check (public.is_full_admin());

create policy "Admins manage settings" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage social links" on public.social_links
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage site images" on public.site_images
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage page content" on public.page_content
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage services" on public.services
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage categories" on public.project_categories
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage projects" on public.projects
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage project images" on public.project_images
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage clients" on public.clients
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage media" on public.media
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage messages" on public.contact_messages
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage activity" on public.activity_log
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Users read own profile" on public.profiles
  for select using (auth.uid() = id);

-- Storage buckets (run in SQL or create via dashboard)
-- insert into storage.buckets (id, name, public) values ('media', 'media', true)
-- on conflict (id) do nothing;

-- Storage policies example (adjust after creating bucket):
-- create policy "Public read media bucket" on storage.objects for select using (bucket_id = 'media');
-- create policy "Admins upload media" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
-- create policy "Admins update media" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
-- create policy "Admins delete media" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());
