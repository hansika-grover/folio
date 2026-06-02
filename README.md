# Folio — Personal Blog Platform

A modern, minimal, and typographically refined personal blog platform. Built with Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL, and Prisma.

## Design Philosophy

**Modernist Editorial** — clean, calm, and sophisticated. Strong typography and generous whitespace carry the design. No gradients, no glassmorphism, no gimmicks.

- Dark mode by default (auto/light/dark supported, persisted across sessions)
- Optimised for reading — 65ch measure, 1.75 leading, 17px body text
- Single accent colour (blue `#3B82F6`) — everything else is ink on paper

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS + CSS custom properties |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | NextAuth v5 (Auth.js) |
| Editor | TipTap (rich text + markdown) |
| Fonts | Inter + JetBrains Mono |

---

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/you/folio-blog
cd folio-blog
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/folio_blog"
AUTH_SECRET="generate-with: openssl rand -base64 32"
AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

### 3. Set up the database

```bash
# Apply the schema
npm run db:push

# Seed with sample data + admin account
npm run db:seed
```

This creates:
- **Admin account**: `admin@folio.blog` / `admin123!`
- 4 published posts + 1 draft
- 3 categories, 7 tags

> ⚠️ Change your password immediately in `/admin/settings`

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Structure

```
src/
├── app/
│   ├── (public)/          # Visitor-facing routes
│   │   ├── page.tsx       # Home — featured + recent posts
│   │   ├── blog/          # Post listing + individual posts
│   │   ├── about/         # Author page
│   │   └── search/        # Search results
│   ├── (admin)/           # Admin routes (auth-guarded)
│   │   └── admin/
│   │       ├── page.tsx   # Dashboard
│   │       ├── posts/     # Post CRUD
│   │       ├── categories/
│   │       ├── tags/
│   │       ├── comments/  # Comment moderation
│   │       ├── settings/  # Author profile
│   │       └── login/
│   ├── api/               # Route handlers
│   ├── sitemap.ts         # Auto-generated sitemap
│   └── robots.ts
├── components/
│   ├── layout/            # Navbar, Footer
│   ├── blog/              # PostCard, TableOfContents, Comments
│   ├── admin/             # Editor, Sidebar, forms
│   ├── search/            # SearchInput
│   └── ui/                # ThemeToggle
├── lib/
│   ├── auth.ts            # NextAuth config
│   ├── prisma.ts          # Prisma singleton
│   └── utils.ts           # Helpers
prisma/
├── schema.prisma          # DB schema
└── seed.ts                # Sample data
```

---

## Features

### For visitors
- Home feed with featured post + sidebar recents
- Blog listing with category/tag filtering + pagination
- Individual post pages with:
  - Cover image
  - Reading time
  - Table of contents (auto-generated, scroll-tracked)
  - Syntax-highlighted code blocks
  - Previous/next navigation
  - Comments (requires account)
- Search (full-text across title, content, tags)
- RSS feed at `/rss.xml`
- Sitemap at `/sitemap.xml`

### For the admin
- Secure login with credential auth
- Dashboard with stats (posts, views, comments)
- Post editor with TipTap rich text:
  - All heading levels, bold/italic/underline/strike
  - Code blocks with syntax highlighting (50+ languages)
  - Blockquotes, lists, tables, images, links, dividers
  - Inline formatting toolbar
- Draft / publish / archive workflow
- Category and tag management
- Comment moderation (approve/reject/delete)
- Author profile settings

---

## Deployment

### Vercel (recommended)

```bash
npm install -g vercel
vercel
```

Set environment variables in the Vercel dashboard. Use [Neon](https://neon.tech) or [Supabase](https://supabase.com) for a hosted Postgres.

### Docker

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY . .
RUN npm ci && npm run build
ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "start"]
```

---

## Customisation

### Site name + metadata
Edit `src/app/layout.tsx` — the `metadata` object at the top.

### Colours
Defined as CSS custom properties in `src/app/globals.css` under `:root` (light) and `.dark`. No Tailwind config changes needed.

### Typography
Font weights and sizes are in `tailwind.config.ts` under `typography`. Body prose size is `1.0625rem` with `1.78` line-height.

### Author profile
Run `npm run db:seed` once, then edit your name/bio/links in `/admin/settings`.

---

## Database commands

```bash
npm run db:push      # Push schema to DB (no migration files)
npm run db:migrate   # Create a migration file + apply
npm run db:seed      # Seed sample data
npm run db:studio    # Open Prisma Studio GUI
npm run db:reset     # Reset DB and re-seed
```
