# Portfolio Website

A professional portfolio website with a fully functional admin panel built with React, Node.js/Express, and PostgreSQL.

## Architecture

**Frontend**: React + TypeScript + Vite + TailwindCSS + shadcn/ui
**Backend**: Node.js + Express + TypeScript
**Database**: PostgreSQL (via Drizzle ORM)
**File Uploads**: Multer (saves to `public/uploads/`)

## Routing

- `/` — Public portfolio homepage
- `/admin` — Admin panel (password protected)

## Admin Panel

Login at `/admin` with password: `admin123`

To change the admin password, set the `ADMIN_PASSWORD` environment variable via Replit Secrets.

### Admin Tabs

1. **Profile** — Name, intro, contact info (email, phone, GitHub, LinkedIn, Twitter), profile photo
2. **Hero** — Upload multiple 9:16 portrait images (auto-transition in the hero section)
3. **Experience** — Work history with company, position, location, dates, description
4. **Education** — Academic background with degree, field, institution, dates
5. **Articles** — Blog posts with landscape images, excerpt, content, read time
6. **Skills** — Technical skills grouped by category with proficiency ratings
7. **Projects** — Portfolio projects with multiple images, tech stack, live/GitHub URLs

## Key Features

- **Hero section**: Single 9:16 portrait image with fade transitions (auto-cycles every 5s)
- **Resume PDF**: Generated on-the-fly from admin data using jsPDF — includes profile photo, work experience, education, skills, and projects
- **File uploads**: Images stored in `public/uploads/` and served statically
- **Contact links**: Working `mailto:`, `tel:`, and social profile URLs
- **Dark mode**: Full dark/light mode toggle support

## Project Structure

```
client/src/
  pages/           - Home.tsx (portfolio), Admin.tsx (admin panel)
  components/      - Section components (Hero, Articles, Experience, etc.)
  lib/
    api.ts          - Admin auth token management
    queryClient.ts  - React Query setup
    resumePdf.ts    - PDF generation with jsPDF

server/
  routes.ts        - All API endpoints
  storage.ts       - Database CRUD operations (DatabaseStorage)
  upload.ts        - Multer file upload middleware
  db.ts            - Drizzle ORM + Neon connection

shared/
  schema.ts        - Database schema + Zod types
```

## API Endpoints

All write endpoints require `x-admin-token` header matching `ADMIN_PASSWORD`.

- `GET/PUT /api/profile` — Profile info + photo upload
- `GET/POST/DELETE /api/hero-images` — Hero section images
- `GET/POST/PUT/DELETE /api/skills` — Technical skills
- `GET/POST/PUT/DELETE /api/articles` — Articles with images
- `GET/POST/PUT/DELETE /api/projects` — Projects with images
- `GET/POST/PUT/DELETE /api/education` — Education entries
- `GET/POST/PUT/DELETE /api/experience` — Work experience
- `POST /api/auth/login` — Returns admin token
