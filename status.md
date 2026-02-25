# GymFlow — Project Status

**Last Updated:** 2026-02-18
**Current Phase:** Phase 1 — MVP Complete + UX Redesign
**Build Status:** Passing (140 tests, type-check clean, production build OK)

---

## Completed

### Scaffolding
- [x] Next.js 16 project with TypeScript, Tailwind CSS v4, App Router, Turbopack dev / Webpack prod
- [x] All core deps: dexie, zustand, next-auth v5, googleapis, recharts, serwist
- [x] shadcn/ui: button, card, input, dialog, sheet, tabs, badge, separator, progress, switch
- [x] Full directory structure: app pages, API routes, lib modules, stores, types
- [x] PWA: manifest.json, Serwist service worker, offline caching, app icons (192/512/apple-touch/favicon)
- [x] App shell: root layout, bottom nav (Home/Workout/History/Settings), placeholder pages, login page
- [x] `.env.local` with NEXTAUTH_SECRET + Google OAuth credentials

### Auth Flow
- [x] Google Cloud project with Sheets API + Drive API enabled, OAuth credentials configured
- [x] NextAuth v5 config with Google OAuth provider, `pages: { signIn: "/login" }`, `authorized` callback
- [x] Route protection via `proxy.ts` (Next.js 16 convention) — unauthenticated users redirected to `/login`
- [x] Sign-in: server action `googleSignIn` -> `LoginCard` client component -> server component login page
- [x] Sign-out + session display in settings (avatar, name, email)

### Google Sheets Connection
- [x] Sheet picker: bottom-drawer UI to browse/select a Google Spreadsheet from user's Drive
- [x] Settings store: `connectedSheetId` + `connectedSheetName` in Zustand (persisted to localStorage)
- [x] Dexie persistence: sheet selection persisted to IndexedDB via `userSettings` table
- [x] Settings page: "Google Sheets" card with Connect / Change / Disconnect actions
- [x] Home page: "Connected to [Sheet Name]" status or link to connect

### Sheet Structure Parsing (Program Import)
- [x] Parser types: `ParsedExerciseBlock`, `ParsedTrainingDay`, `ParsedProgram`
- [x] Sheet parser (`src/lib/sheets/parser.ts`) — pure function, parses column A for DAY markers + exercise blocks (muscle group, variants, set count)
- [x] `listSheetTabs` helper + `GET /api/sheets?action=tabs` API route
- [x] Settings store: `connectedTabName`, `programImported`, `setConnectedTab`, `setProgramImported`
- [x] Tab persistence: `persistTabSelection` + `clearSheetSelection` updated
- [x] Dexie import function (`src/lib/sheets/import.ts`) — transactional write of program, training days, exercises, program exercises
- [x] Program import UI (`src/components/settings/program-import.tsx`) — multi-step bottom drawer: tab selection -> preview -> import -> done
- [x] Import trigger in sheets-connection card: "Import Program" / "Re-import Program" button

### Workout Session Flow (Redesigned — Hub-and-Spoke)
- [x] Dexie query helpers (`src/lib/db/queries.ts`) — getActiveProgram, getTrainingDaysForProgram, getExercisesForDay, suggestNextDay, getActiveSession, createWorkoutSession, searchExercises (name + muscle group), createCustomExercise, updateWorkoutSet, getSessionExercisesForEdit
- [x] Workout store: persist middleware with partialize, expandedExerciseIndex (accordion), isEditMode, editingSessionId, addExerciseToSession, updateSetInExercise, setEditMode actions
- [x] Day selector component with "Suggested" highlight + "Other Days" section
- [x] Exercise selector: grouped by muscle group, no selection limit, custom exercise search/create, selection counter
- [x] No-program prompt + resume prompt components
- [x] Home page: date-centric hero, suggested day "Start [DAY NAME]" button, conditional resume/no-program
- [x] Workout page (`/workout`) — auto-picks suggested day, skips day selector, "Change" button opens Sheet dialog, auto-expands first exercise
- [x] Session page (`/workout/session`) — **hub-and-spoke accordion**: all exercises visible as collapsible cards, free navigation between exercises, "Add Exercise" mid-session via bottom sheet, "Finish Workout" shows summary when any set logged
- [x] ExerciseAccordionCard component — collapsible card with exercise name, muscle group, set progress badge, inline SetLogTable
- [x] AddExerciseSheet component — bottom sheet wrapping ExerciseSelector for mid-session exercise adding
- [x] SessionSummary — tappable exercise cards to jump back to hub with that exercise expanded
- [x] History editing — Edit button in session detail, loads session into edit mode, navigates to session page
- [x] SetLogTable edit mode — tappable logged sets to edit weight/reps in-place

### Set Logging + Data Persistence
- [x] Dexie query helpers: getLastSessionSets, saveWorkoutSet, completeWorkoutSession, deleteWorkoutSet
- [x] Workout store: addSetToExercise, removeSetFromExercise, setLastSessionSets actions
- [x] SetLogTable component — unified table with LAST SESSION / THIS SESSION columns, inline +/- controls, log checkmark, delete button, "Add Set" row
- [x] Exercise header (exercise name, muscle group, progress badge)
- [x] Session summary component
- [x] Weight unit support: stored as kg, display converts to lbs when configured
- [x] Pre-fill logic: from last logged set in current session, then lastSessionSets[0], then 0/10

### Google Sheets Sync
- [x] Sheets client additions: `appendToSheet` (values.append), `createSheetTab` (batchUpdate addSheet)
- [x] Sync formatter (`src/lib/sync/formatter.ts`) — `formatSessionForSheet` flattens session into rows, `syncRowsToSheetValues` converts with unit support
- [x] Sync API route rewrite (`POST /api/sheets/sync`) — creates "GymFlow Log" tab if missing, writes header row, appends session data rows
- [x] Session sync function (`src/lib/sync/session-sync.ts`) — `syncSessionToSheets`, `syncAllUnsyncedSessions`, `getUnsyncedSessionCount`
- [x] Auto-sync on session completion: fire-and-forget sync when autoSync + connected + online
- [x] Sync status UI: sheets-status-card shows synced/syncing/pending/failed with icons
- [x] Manual "Sync Now" button in sheets-connection settings card

### Workout History
- [x] Query helpers: `getCompletedSessions`, `getSetsForSession`, `getExerciseById`, `getTrainingDayById`, `getSessionWithDetails`
- [x] History list component with session cards (date, day name, sync badge)
- [x] Session detail component: expandable inline view with per-exercise sets, duration, total volume
- [x] History page (`/history`) — reactive list via `useLiveQuery`, empty state

### Settings Polish
- [x] Preferences component: weight unit toggle (kg/lbs), weight increment selector (adjusts for unit), auto-sync switch
- [x] Settings page uses `<Preferences />` (replaces hardcoded display)
- [x] Unit change resets increment to unit-appropriate default

### Infrastructure
- [x] Dexie DB schema: programs, trainingDays, exercises, programExercises, workoutSessions, sets, syncQueue, userSettings
- [x] TypeScript types: Program, TrainingDay, Exercise, ProgramExercise, WorkoutSession, WorkoutSet, SyncQueueItem, SessionExercise (with `targetSets`, optional `programExercise`), SyncStatus
- [x] Workout Zustand store: persist middleware, activeSession, selectedDay, sessionExercises, syncStatus
- [x] Settings Zustand store: weightUnit, weightIncrement, autoSync, sheet connection, programImported
- [x] Sheets API helpers: listSpreadsheets, readSheetData, batchUpdateSheet, appendToSheet, createSheetTab, listSheetTabs
- [x] Sync queue: addToSyncQueue, getPendingItems, markProcessed, markFailed, processSyncQueue

---

## Awaiting User Action
- [ ] **Deploy to Vercel** — connect repo via `npx vercel` or Vercel dashboard (set root dir to `web`)
- [ ] **Add production URLs to Google Cloud** — add Vercel URL to OAuth authorized origins + redirect URIs

---

## Post-MVP Backlog

- [ ] **Centralised exercise library** — exercises stored in a shared source (e.g. Sheets tab or remote DB) so any user can access the full catalogue
- [ ] **Exercise normalisation** — identify main/canonical exercises (which may be called different names) and their variants, to deduplicate and improve search/tracking
- [ ] Offline support — service worker caches API responses, queue processes when back online
- [ ] Progress charts (Recharts) — volume over time, weight progression per exercise
- [ ] Program management — create/edit programs directly in-app
- [ ] Bidirectional Sheets sync — pull data changes from Sheets back into app
- [ ] Rest timer between sets
- [ ] Exercise notes and RPE tracking
- [ ] Export workout data (CSV/JSON)

---

## Tech Stack Summary

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 + shadcn/ui |
| State | Zustand |
| Local DB | Dexie.js (IndexedDB) |
| Auth | NextAuth.js v5 + Google OAuth |
| Sheets API | googleapis (server-side) |
| PWA | Serwist |
| Testing | Vitest + @testing-library/react |
| Hosting | Vercel |

---

## File Structure

```
/Gym App/
├── CLAUDE.md              # Project rules for Claude Code
├── status.md              # This file
├── PRD/
│   └── Gym_App_PRD.md     # Product requirements document
└── web/                   # Next.js web application
    ├── public/
    │   ├── manifest.json
    │   ├── favicon.ico
    │   ├── apple-touch-icon.png
    │   └── icons/              # PWA icons (192, 512, apple-touch, SVG source)
    ├── src/
    │   ├── proxy.ts            # Route protection (Next.js 16)
    │   ├── app/
    │   │   ├── (app)/          # Authenticated pages with bottom nav
    │   │   │   ├── page.tsx            # Home page (date hero, start workout)
    │   │   │   ├── layout.tsx          # Bottom nav layout
    │   │   │   ├── workout/
    │   │   │   │   ├── page.tsx          # Auto-day + exercise selection
    │   │   │   │   └── session/page.tsx  # Active workout (SetLogTable)
    │   │   │   ├── history/page.tsx    # Workout history (client component)
    │   │   │   └── settings/
    │   │   │       ├── page.tsx        # Settings (server component)
    │   │   │       └── actions.ts      # Sign-out server action
    │   │   ├── api/
    │   │   │   ├── auth/[...nextauth]/ # NextAuth endpoints
    │   │   │   ├── sheets/route.ts     # GET ?action=list|read|tabs
    │   │   │   └── sheets/sync/route.ts # POST sync to Sheets (append rows)
    │   │   ├── login/
    │   │   │   ├── page.tsx            # Login (server component)
    │   │   │   └── actions.ts          # Sign-in server action
    │   │   ├── layout.tsx              # Root layout
    │   │   ├── globals.css             # Tailwind + shadcn theme
    │   │   └── sw.ts                   # Service worker
    │   ├── __tests__/                  # 140 passing tests
    │   │   ├── setup.ts
    │   │   ├── stores/settings-store.test.ts
    │   │   ├── lib/
    │   │   │   ├── db/{queries,queries-sets}.test.ts
    │   │   │   ├── sheets/{client,persist,parser,import}.test.ts
    │   │   │   └── sync/{formatter,session-sync}.test.ts
    │   │   └── components/
    │   │       ├── sheets-status-card.test.tsx
    │   │       ├── settings/{sheet-picker,sheets-connection,program-import,preferences}.test.tsx
    │   │       └── workout/{workout-flow,session-page,history}.test.tsx
    │   ├── components/
    │   │   ├── ui/                     # shadcn/ui primitives (do not edit)
    │   │   ├── settings/
    │   │   │   ├── account-section.tsx
    │   │   │   ├── sheet-picker.tsx
    │   │   │   ├── sheets-connection.tsx  # + Sync Now button
    │   │   │   ├── program-import.tsx
    │   │   │   └── preferences.tsx       # Unit/increment/auto-sync controls
    │   │   ├── workout/
    │   │   │   ├── day-selector.tsx
    │   │   │   ├── exercise-selector.tsx  # No limit, custom exercise search/create
    │   │   │   ├── exercise-header.tsx    # Name, muscle group, progress badge (legacy)
    │   │   │   ├── exercise-accordion-card.tsx  # Collapsible card for hub layout
    │   │   │   ├── add-exercise-sheet.tsx  # Bottom sheet for mid-session exercise adding
    │   │   │   ├── set-log-table.tsx      # Side-by-side last/current session table (+ edit mode)
    │   │   │   ├── session-summary.tsx    # Summary with tappable exercise cards
    │   │   │   ├── history-list.tsx      # Session cards with expand + edit navigation
    │   │   │   ├── session-detail.tsx    # Inline set detail view + edit button
    │   │   │   ├── resume-prompt.tsx
    │   │   │   └── no-program-prompt.tsx
    │   │   ├── sheets-status-card.tsx    # Sync status icons
    │   │   ├── login-card.tsx
    │   │   └── bottom-nav.tsx
    │   ├── lib/
    │   │   ├── db/
    │   │   │   ├── index.ts            # Dexie schema (8 tables)
    │   │   │   └── queries.ts          # Dexie query helpers (workout + history + search)
    │   │   ├── sheets/
    │   │   │   ├── client.ts          # Google Sheets/Drive API helpers (+ append, createTab)
    │   │   │   ├── persist.ts         # Sheet selection persistence
    │   │   │   ├── parser.ts          # Sheet data parser
    │   │   │   └── import.ts          # Dexie import
    │   │   ├── sync/
    │   │   │   ├── queue.ts           # Offline sync queue
    │   │   │   ├── formatter.ts       # Session -> sheet row formatter
    │   │   │   └── session-sync.ts    # Session-level sync orchestration
    │   │   ├── auth.ts                # NextAuth config
    │   │   └── utils.ts               # cn() helper
    │   ├── stores/
    │   │   ├── settings-store.ts      # Units, increments, sheet connection, autoSync
    │   │   └── workout-store.ts       # Active session state + syncStatus
    │   └── types/index.ts             # All TypeScript types
    ├── vitest.config.ts
    ├── .env.example
    ├── .env.local                     # Secrets (gitignored)
    ├── next.config.ts
    ├── package.json
    └── tsconfig.json
```
