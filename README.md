# POLION — Portfolio Website Builder

POLION is a SaaS platform for building, managing, and publishing portfolio
websites. It is built with the Next.js App Router, TypeScript (strict),
Tailwind CSS, shadcn/ui-style components, Lucide icons, Framer Motion,
Zustand, dnd-kit, Prisma (PostgreSQL), Zod, and Auth.js (next-auth).

## Tech Stack

- **Framework:** Next.js (App Router, Turbopack dev)
- **Language:** TypeScript (`strict`)
- **Styling:** Tailwind CSS v4 (CSS variables, dark mode via `dark` class)
- **UI:** shadcn/ui-style components (`src/components/ui`)
- **Animation:** Framer Motion
- **Icons:** Lucide
- **State:** Zustand
- **Drag & drop:** dnd-kit (@dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities)
- **Database:** PostgreSQL via Prisma ORM
- **Validation:** Zod
- **Auth:** Auth.js (next-auth) — credentials provider + API route
- **Linting:** ESLint (flat config) with typescript-eslint

## Features

- Marketing landing page, login, and registration pages
- User dashboard with sidebar + top navigation, welcome, stats, My Websites
  (search, status filters, grid/list toggle), featured templates, notifications,
  help menu, and profile dropdown
- Template gallery
- Website editor with drag-and-drop page reordering (dnd-kit)
- Website preview with per-page navigation
- Dark mode support (toggle persisted in `localStorage`)
- Loading (`loading.tsx`) and error (`error.tsx`) boundaries
- Zod validation on auth forms
- Lazy PrismaClient singleton — the dev server starts without a database

## Getting Started

### Prerequisites

- Node.js (v18 or newer recommended)
- npm
- A PostgreSQL database (only needed for data operations)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and fill in real values:

```bash
cp .env.example .env
```

Required variables:

| Variable         | Description                                        |
| ---------------- | -------------------------------------------------- |
| `DATABASE_URL`   | PostgreSQL connection string                       |
| `NEXTAUTH_SECRET`| Secret for Auth.js session encryption             |
| `NEXTAUTH_URL`   | Base URL, e.g. `http://localhost:3000`           |
| `AUTH_GOOGLE_ID` | (Optional) Google OAuth client id                  |
| `AUTH_GOOGLE_SECRET` | (Optional) Google OAuth client secret          |

### 3. Generate the Prisma client

```bash
npm run db:generate
```

### 4. Set up the database (optional)

```bash
npm run db:migrate   # or: npm run db:push
```

Without a database, the app still boots and all data-fetching services
degrade gracefully (they return empty results) because the PrismaClient
is created lazily.

### 5. Start the dev server

```bash
npm run dev
```

Open <http://localhost:3000>.

## Available Scripts

| Command              | Description                              |
| -------------------- | ---------------------------------------- |
| `npm run dev`        | Start the Next.js dev server           |
| `npm run build`      | Create a production build             |
| `npm run start`      | Start the production server          |
| `npm run lint`       | Run ESLint                             |
| `npm run typecheck`  | Run TypeScript type checking          |
| `npm run db:generate`| Generate the Prisma client             |
| `npm run db:migrate` | Run a Prisma migration                |
| `npm run db:push`    | Push the Prisma schema to the DB      |
| `npm run db:studio`  | Open Prisma Studio                      |

## Routes

- `/` — marketing landing page
- `/login` — sign in (Auth.js credentials)
- `/register` — create an account
- `/dashboard` - user dashboard (sidebar + top navigation)
- `/templates` - template gallery
- `/assets` - assets placeholder
- `/settings` - settings placeholder
- `/editor` — editor entry; `/editor/[websiteId]` — edit a website
- `/preview` — preview entry; `/preview/[websiteId]` — preview a website
- `/api/auth/[...nextauth]` — NextAuth API route

## Project Structure

```
.
├── prisma/
│   └── schema.prisma
├── src/
│   ├── app/                    # App Router root layout, global CSS, error/loading boundaries
│   │   ├── (marketing)/       # Route group: landing page + layout
│   │   ├── (auth)/           # Route group: login, register
│   │   ├── (dashboard)/      # Route group: dashboard (sidebar + top nav)
│   │   ├── (templates)/      # Route group: template gallery
│   │   ├── (editor)/         # Route group: website editor
│   │   ├── (preview)/        # Route group: website preview
│   │   └── api/auth/         # NextAuth route handler
│   ├── components/
│   │   ├── ui/                # Reusable UI primitives (button, card, input, badge, skeleton, dropdown)
│   │   ├── dashboard/         # Sidebar, top nav, overview, website list, website cards, featured templates
│   │   ├── editor/            # Editor canvas, sortable page items
│   │   ├── templates/         # Template cards, template gallery
│   │   └── preview/           # Website preview
│   ├── data/                  # Sample/mock data for the dashboard (separated from the DB layer)
│   ├── lib/                   # Utilities, constants, db singleton, zod schemas, auth options
│   ├── services/              # Business logic (user, website, template services)
│   ├── store/                 # Zustand stores (theme, dashboard UI state)
│   ├── hooks/                 # Custom hooks (useDarkMode, useDebounce)
│   └── types/                 # Shared TypeScript types
├── package.json
├── tsconfig.json
├── next.config.ts
├── postcss.config.mjs
├── eslint.config.mjs
└── components.json
```

### Layers

- **UI components** (`src/components/ui`, `src/components/dashboard`, …)
- **Business logic** (`src/services`, `src/lib/validation.ts`)
- **Database layer** (`src/lib/db.ts`, `prisma/schema.prisma`)
- **State management** (`src/store`)
- **Custom hooks** (`src/hooks`)
- **Shared types** (`src/types`)

## Brand Palette

The POLION brand colors are defined once in `src/app/globals.css` as CSS
variables and exposed as Tailwind utilities via `@theme inline`.

| Token        | Color     | Usage                                    |
| ------------ | --------- | ---------------------------------------- |
| Warm Ivory   | `#F4F0EB` | Application background                   |
| Dusty Rose   | `#D5B0B0` | Accents, highlights, badges              |
| Muted Indigo | `#3B3B5E` | Secondary actions, active states         |
| Deep Midnight| `#1A1D46` | Navigation, primary text and actions     |

Semantic tokens (`--background`, `--foreground`, `--primary`, `--secondary`,
`--accent`, `--card`, `--border`, `--muted`) map onto this palette and are
used throughout the app, so the brand stays consistent across every page and
in both light and dark mode. The raw colors are also available as utilities
such as `bg-1a1d46`, `text-d5b0b0`, and `border-3b3b5e`.

## Dark Mode

Dark mode is toggled from the theme button in the top navigation (marketing
and dashboard layouts). The preference is stored in `localStorage` and
applied via a small inline script in the root layout to avoid a flash. Dark
mode keeps the same brand palette: Deep Midnight backgrounds, Muted Indigo
surfaces, Warm Ivory text, and Dusty Rose focus/accent details.

## Notes

- The Prisma client is instantiated lazily via `getDb()` in
  `src/lib/db.ts`, so importing the app never opens a database connection.
- Zod schemas live in `src/lib/validation.ts` and are used to validate the
  login/register forms before calling Auth.js.
- ESLint uses the flat config in `eslint.config.mjs`; TypeScript strict
  mode is enabled in `tsconfig.json`.
