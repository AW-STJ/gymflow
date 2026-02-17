# GymFlow - Micro-Session Workout Tracker

## Project Overview
A mobile-first PWA for tracking micro-session workouts (2-3 short gym visits per day). Syncs bidirectionally with Google Sheets. Hosted on Vercel.

## Tech Stack
- **Framework:** Next.js 16 (App Router) hosted on Vercel
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 + shadcn/ui components
- **State Management:** Zustand (persisted to localStorage for settings)
- **Local Database:** Dexie.js (IndexedDB wrapper) for offline-first storage
- **Auth:** NextAuth.js v5 (Auth.js) with Google OAuth provider
- **Google Sheets:** `googleapis` package, called server-side via API routes only
- **Charts:** Recharts
- **PWA:** Serwist (service worker + offline caching)
- **Build:** Turbopack for dev, Webpack for production (required by Serwist)

## Project Structure
```
/PRD/                     # Product requirements document
/web/                     # Next.js web application
  /src/
    /app/                 # Next.js App Router
      /(app)/             # Authenticated app pages (shared bottom nav layout)
        /workout/         # Workout flow screens
        /history/         # Workout history & progress
        /program/         # Program management (future)
        /settings/        # User settings
      /api/               # API routes (server-side)
        /auth/            # NextAuth endpoints
        /sheets/          # Google Sheets proxy endpoints
      /login/             # Login page (no bottom nav)
      layout.tsx          # Root layout (metadata, viewport, fonts)
      globals.css         # Tailwind + shadcn CSS variables
      sw.ts               # Service worker (Serwist)
    /components/
      /ui/                # shadcn/ui primitives (DO NOT edit manually)
      /workout/           # Domain-specific workout components
      bottom-nav.tsx      # Bottom navigation bar
    /lib/
      /db/                # Dexie.js schema and IndexedDB setup
      /sheets/            # Google Sheets API helpers (server-side only)
      /sync/              # Sync queue logic (offline → Sheets)
      auth.ts             # NextAuth configuration
      utils.ts            # Shared utilities (cn helper)
    /stores/              # Zustand stores
    /types/               # TypeScript type definitions
```

## Architecture Rules

### Data Flow
- **Offline-first:** All writes go to IndexedDB (Dexie) immediately, then sync to Google Sheets via background queue
- **Google Sheets API calls MUST go through `/api/sheets/` routes** — never call Sheets API from client-side code (keeps tokens server-side, avoids CORS)
- **Sync queue pattern:** Write to Dexie → add to sync_queue table → process queue via `/api/sheets/sync`

### Auth
- Google OAuth tokens are stored server-side in NextAuth session
- Access token is passed to API routes via `auth()` helper from `@/lib/auth`
- Required scopes: `spreadsheets`, `drive.readonly`, `openid`, `email`, `profile`

### State Management
- **Zustand** for client-side UI state (active workout session, current exercise)
- **Zustand + persist middleware** for user preferences (units, increments)
- **Dexie.js** for all persistent data (programs, exercises, sessions, sets)
- Do NOT use React Context for state that changes frequently
- Do NOT use Redux

### UI/UX Conventions
- **Mobile-first always** — max-width `max-w-lg` (32rem) centered on larger screens
- **Touch targets:** Minimum 44x44px for all interactive elements
- **shadcn/ui** for all primitive components (Button, Card, Input, Dialog, etc.)
- Do NOT install additional UI libraries (no Material UI, no Chakra, no Ant Design)
- Use Tailwind utility classes, not custom CSS
- Pages follow pattern: header with title + subtitle, then card-based content
- Bottom nav is in `(app)/layout.tsx` — all authenticated pages get it automatically
- Login page is outside `(app)` group — no bottom nav

### Component Patterns
- Server components by default, add `"use client"` only when needed (interactivity, hooks, browser APIs)
- Domain components go in `/components/workout/`, not in `/components/ui/`
- shadcn/ui components in `/components/ui/` are managed by the `shadcn` CLI — do not manually edit them
- Import shadcn components from `@/components/ui/...`

### API Route Patterns
- All API routes use `auth()` from `@/lib/auth` for session checking
- Return `NextResponse.json()` with appropriate status codes
- Always wrap Sheets API calls in try/catch, log errors server-side

### Database (Dexie/IndexedDB)
- Schema defined in `/lib/db/index.ts`
- Use Dexie's auto-increment (`++id`) for primary keys
- When adding new tables or indexes, increment the version number in `db.version()`
- Use `dexie-react-hooks` (`useLiveQuery`) for reactive data in components

## Coding Standards
- TypeScript strict mode — no `any` types
- Use `@/` import alias for all internal imports
- Prefer named exports over default exports (except for page components which Next.js requires as default)
- Error messages should be user-friendly, not technical

## Environment Variables
Required in `.env.local` (see `.env.example`):
- `GOOGLE_CLIENT_ID` — Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` — Google OAuth client secret
- `NEXTAUTH_URL` — App URL (http://localhost:3000 for dev)
- `NEXTAUTH_SECRET` — Random secret for session encryption

## Commands
- `npm run dev` — Start dev server (Turbopack)
- `npm run build` — Production build (Webpack, required by Serwist)
- `npm run lint` — ESLint
- `npx tsc --noEmit` — Type check

## Status
- maintain a record of activities in status.md file, with latest backlog and next steps 


## What NOT to Do
- Do NOT add a separate backend database for MVP (Google Sheets is the data store, IndexedDB is local cache)
- Do NOT use `getServerSession` (v4 API) — use `auth()` from `@/lib/auth`
- Do NOT call Google APIs from client-side components
- Do NOT add features beyond what's in the current sprint/task
- Do NOT manually edit files in `/components/ui/` — use `npx shadcn add <component>`
- Do NOT use `px` units in Tailwind — use the spacing scale
- Do NOT add emojis to code or UI unless explicitly requested
