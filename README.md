# BOX BUILD CONSTRUCTION — Official Website

Premium bilingual (English / Arabic) corporate website with a full Admin Dashboard, Supabase backend integration, and local demo mode.

**Brand color:** `#01A6B0`  
**Stack:** Next.js 15 · TypeScript · Tailwind CSS · Framer Motion · Supabase · next-intl

---

## Features

- Public site: Home, About, Services (+ detail pages), Projects (+ detail + filters), Clients, Contact
- Full Admin Dashboard (login-protected): Overview, Projects, Services, Clients, Media, Messages, Content CMS, Settings
- Arabic (RTL) and English (LTR) for public site and admin
- Contact form saves messages to the database / local store
- Image uploads via Supabase Storage (or local `public/uploads` in demo mode)
- SEO: metadata, sitemap, robots.txt
- Content sourced from the official BOX BUILD company profile (no invented projects/clients)

---

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) → redirects to `/en`.

| Area | URL |
|------|-----|
| English site | `/en` |
| Arabic site | `/ar` |
| Admin login | `/en/admin/login` or `/ar/admin/login` |

### Demo admin (no Supabase required)

1. Go to `/en/admin/login`
2. Email: any value (e.g. `admin@boxbuild.info`)
3. Password: `admin123`

Demo mode persists CRUD changes in the local `.data/` folder so the public site updates without Supabase.

---

## Environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | For production | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | For production | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server uploads / admin | Service role key (never expose to the browser) |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical site URL (sitemap / metadata) |

Without Supabase keys, the app runs fully in **local demo mode** using seed data + `.data/` JSON store.

---

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run in order:
   - `supabase/schema.sql` — tables, RLS, triggers
   - `supabase/seed.sql` — company content from the official profile
   - `supabase/seed-project-images.sql` — project photo galleries (extracted from the profile)
   - `supabase/storage.sql` — `media` storage bucket + policies
3. **Authentication → Providers → Email**: disable public sign-ups (only invited users should exist).
4. **Authentication → Users**: create (or invite) the admin user (email/password).
5. Grant the admin role — new users get `viewer` by default and cannot access the dashboard:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@company.com';
   ```
   Use `editor` for staff who manage content but must not manage other users.
6. Put the project URL and keys into `.env.local`.
7. Restart `npm run dev`.

After Supabase is configured, admin login uses Supabase Auth, the demo password is disabled, and only `admin` / `editor` profiles can sign in. Row Level Security restricts all writes to those roles; the public can only read published content and submit contact messages.

### Storage

- Bucket name: `media` (public read)
- Max file size: 5MB
- Allowed types: JPEG, PNG, WebP, GIF

---

## Project structure

```
src/
  app/[locale]/          # Public pages + admin (bilingual routes)
  app/api/               # Contact + upload APIs
  components/            # UI, home, layout, admin
  lib/data/              # Seed, queries, local store
  lib/supabase/          # Browser / server / admin clients
  lib/admin/             # Auth helpers + server actions
  messages/              # en.json + ar.json
  i18n/                  # next-intl routing
supabase/                # schema, seed, storage SQL
public/                  # Logo, images, uploads
```

---

## Admin capabilities

| Section | Capabilities |
|---------|--------------|
| Overview | Live counts for projects, services, clients, messages |
| Projects | CRUD, bilingual fields, multi-image gallery upload, choose main image, category, year, featured, publish |
| Services | CRUD, bilingual content, images, visibility |
| Clients | CRUD, logos, sort order |
| Media | Upload, preview, delete |
| Messages | Inbox, mark read, delete |
| Content | Edit Home / About CMS sections (EN + AR) |
| Settings | Company contact & social links |

Public pages read from the same data layer — dashboard changes appear on the live site without code edits.

---

## Scripts

```bash
npm run dev          # Development server
npm run build        # Production build
npm run start        # Serve production build
npm run lint         # ESLint
npm run extract-pdf  # Re-extract project photos from public/Box_Build_profile.pdf
npm run build-images # Rebuild hero / section images from the extracted photos
```

The photos embedded in the company profile are low resolution. Replace them with original high-resolution photos from Admin → Projects → Edit → Project gallery when available.

---

## Deploy

### Vercel (recommended)

1. Push the repo and import in Vercel.
2. Add the environment variables from `.env.example`.
3. Deploy.

### Other Node hosts

```bash
npm run build
npm run start
```

Set `NEXT_PUBLIC_SITE_URL` to your production domain.

---

## Brand & content notes

- Official logo: `public/logo.png` (do not recolor or redraw)
- Primary color: `#01A6B0`
- Charcoal: `#2D2F33`
- Company profile PDF: `public/Box_Build_profile.pdf`
- Projects, services, contact details, and company copy are taken from the official profile
- Project cover images can be replaced anytime from Admin → Projects / Media

---

## Contact (from company profile)

- **Phone:** +966 560359975  
- **Email:** admin@BoxBuild.info  
- **Address:** Riyadh, Kingdom of Saudi Arabia  
- **Web:** https://www.BoxBuild.info  
- **Instagram:** BoxBuild_company  

---

## License

Proprietary — BOX BUILD CONSTRUCTION. All rights reserved.
