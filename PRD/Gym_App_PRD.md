# Product Requirements Document (PRD)
# Micro-Session Workout Tracker

**Version:** 1.0  
**Last Updated:** February 7, 2026  
**Document Owner:** Product Team  
**Status:** Draft for Review

---

## Executive Summary

A mobile-first workout tracking application designed for users who break their training into multiple short sessions throughout the day (micro-sessions). The app integrates seamlessly with Google Sheets for data persistence, automatic timestamp capture, and provides a streamlined interface optimized for quick 2-exercise gym visits during work breaks.

**Key Differentiator:** Built specifically for the "work-from-home athlete" who trains 2-3 times daily in 20-30 minute sessions, rather than traditional 60-90 minute gym sessions.

---

## Table of Contents

1. [Problem Statement](#problem-statement)
2. [User Personas](#user-personas)
3. [Goals & Success Metrics](#goals--success-metrics)
4. [Product Overview](#product-overview)
5. [Core Features & User Stories](#core-features--user-stories)
6. [Technical Architecture](#technical-architecture)
7. [User Experience & Interface](#user-experience--interface)
8. [Data Model](#data-model)
9. [Google Sheets Integration](#google-sheets-integration)
10. [Development Phases](#development-phases)
11. [Non-Functional Requirements](#non-functional-requirements)
12. [Future Considerations](#future-considerations)

---

## 1. Problem Statement

### Current Situation
Users who work from home and train multiple times per day currently track workouts in Google Sheets manually, which requires:
- Opening laptop/desktop
- Finding the correct sheet and cell
- Manually entering date, time, exercise, weight, and reps
- Switching between work and tracking contexts
- No mobile optimization for quick gym visits

### Pain Points
1. **Friction in logging:** Opening spreadsheet on phone is cumbersome
2. **Manual timestamp entry:** User must remember and type date/time
3. **Context switching:** Disrupts workflow when returning from gym
4. **No guidance:** Sheet doesn't remind what exercise is next
5. **Difficult to track progress:** Hard to see if weight/reps are increasing over time
6. **No workout flow:** User must remember their program structure

### Desired Outcome
A mobile app that:
- Opens instantly from phone home screen
- Auto-captures date/time
- Knows what day and exercise the user is on
- Allows quick entry of weight/reps in <30 seconds
- Syncs seamlessly back to Google Sheets
- Provides at-a-glance progress indicators

---

## 2. User Personas

### Primary Persona: "The Micro-Session Lifter"

**Name:** Alex (representing our actual user)  
**Age:** 35-45  
**Occupation:** Remote software developer, consultant, or knowledge worker  
**Fitness Level:** Intermediate lifter (2-5 years experience)  
**Training Pattern:**
- Works from home
- Trains 3-4 days per week
- 2-3 gym visits per training day
- 20-30 minutes per visit
- 2 exercises per visit
- Uses gym breaks to reset mental focus

**Goals:**
- Maintain/build strength and muscle
- Track progressive overload
- Minimize time spent on admin/tracking
- Keep detailed records for long-term progress

**Technical Comfort:** High (comfortable with apps, Google Sheets, APIs)

**Frustrations:**
- Manual data entry feels archaic
- Spreadsheet hard to use on phone
- Wants automation without losing control of data

---

## 3. Goals & Success Metrics

### Product Goals

**Primary Goal:** Reduce workout logging time from 2-3 minutes to <30 seconds

**Secondary Goals:**
1. Increase workout logging compliance to >95% (currently ~80% due to friction)
2. Provide clear progressive overload visibility
3. Maintain full data ownership via Google Sheets
4. Support offline-first workflow (log first, sync later)

### Success Metrics

**Engagement Metrics:**
- Average time to log a complete workout session: <30 seconds (Target)
- % of workouts logged same-day: >95%
- Daily active users (during training days): 85%+
- Session completion rate: >90%

**User Satisfaction:**
- Net Promoter Score (NPS): >50
- App Store Rating: 4.5+ stars
- User retention (90 days): >80%

**Technical Metrics:**
- Google Sheets sync success rate: >99%
- App crash rate: <0.1%
- Offline logging success: 100%
- Average sync latency: <2 seconds

---

## 4. Product Overview

### Core Value Proposition

**"Your workout tracker that's faster than opening a spreadsheet"**

A mobile app that:
1. **Knows your program** - Understands your training split and exercise rotation
2. **Guides your session** - Shows exactly what exercise is next
3. **Logs instantly** - Weight and reps entry in 3 taps
4. **Auto-timestamps** - No manual date/time entry
5. **Syncs transparently** - Data flows back to Google Sheets automatically
6. **Works offline** - Log at gym, sync when back on WiFi

### Key Differentiators

| Feature | Our App | Traditional Trackers | Google Sheets |
|---------|---------|---------------------|---------------|
| Micro-session optimized | ✅ | ❌ | ❌ |
| <30 sec logging | ✅ | ~1-2 min | ~3-5 min |
| Auto-timestamp | ✅ | ✅ | ❌ |
| Google Sheets integration | ✅ | ❌ | Native |
| Full data ownership | ✅ | ❌ | ✅ |
| Offline-first | ✅ | Some | ❌ |
| Custom program support | ✅ | Limited | ✅ |

---

## 5. Core Features & User Stories

### 5.1 Program Setup & Configuration

**Feature:** Initial program configuration from existing Google Sheet

**User Stories:**
1. As a user, I want to connect my Google Sheet so the app can read my program structure
2. As a user, I want to define my training split (e.g., Day 1 Upper, Day 2 Lower, etc.)
3. As a user, I want to specify which exercises belong to each training day
4. As a user, I want to set the number of sets per exercise
5. As a user, I want to edit my program structure when my routine changes

**Acceptance Criteria:**
- User can authenticate with Google account
- User can select their workout tracking Google Sheet
- App parses sheet structure and identifies:
  - Training days (DAY 1, DAY 2, etc.)
  - Muscle groups (Shoulders, Triceps, Biceps, Back, Chest, Traps)
  - Exercises under each muscle group
  - Historical data (weight/reps from previous sessions)
- User can manually adjust if parsing is incorrect
- Changes saved locally and optionally sync to sheet metadata

**Technical Notes:**
- Use Google Sheets API v4
- Parse structure from column headers and row groupings
- Handle multi-line cell content (muscle groups with multiple exercises)
- Store program configuration in local database (SQLite) with cloud backup

---

### 5.2 Workout Session Flow

**Feature:** Guided workout session with intelligent exercise progression

**User Stories:**
1. As a user, I want to start a workout session with one tap
2. As a user, I want the app to suggest what day/exercises I should do based on my rotation
3. As a user, I want to select which 2 exercises I'm doing this gym visit
4. As a user, I want to see my previous performance (last weight/reps) for context
5. As a user, I want to log each set's weight and reps quickly
6. As a user, I want the app to auto-timestamp when I logged the set
7. As a user, I want to mark a workout session as complete
8. As a user, I want to add notes/variations (e.g., "rope attachment" vs "straight bar")

**Acceptance Criteria:**

**Session Start:**
- Single button: "Start Workout"
- App suggests next training day based on history
- User can override and select any training day manually
- Shows list of exercises for that day
- User selects 2 exercises for this micro-session

**Exercise Tracking:**
- For each exercise, display:
  - Exercise name
  - Muscle group
  - Last session's performance (e.g., "Last: 3 sets - 45kg x 12, 50kg x 10, 50kg x 8")
  - Number of sets to complete (from program config)
- For each set, user enters:
  - Weight (kg or lbs, configurable)
  - Reps completed
  - Optional: equipment variation (dropdown or quick-add text)
- Timestamp auto-captured when set is saved
- Visual indicator of set completion (1/4, 2/4, 3/4, 4/4)

**Session Completion:**
- "Finish Session" button appears when all selected exercises are complete
- Option to add session-level notes
- Confirmation message: "Logged 2 exercises, 8 sets. Syncing to Google Sheets..."
- Background sync initiated immediately (or queued if offline)

**Technical Notes:**
- Local-first: Save to SQLite immediately
- Background sync queue for Google Sheets updates
- Conflict resolution: last-write-wins (app data takes precedence)
- Session state persisted (can close app and resume)

---

### 5.3 Quick Set Entry Interface

**Feature:** Ultra-fast weight and reps entry optimized for one-handed use

**User Stories:**
1. As a user, I want to enter weight and reps with minimal taps
2. As a user, I want smart defaults based on my last session
3. As a user, I want to quickly copy previous set's weight
4. As a user, I want to increment/decrement weight in standard intervals (2.5kg, 5kg, 10lbs)
5. As a user, I want haptic feedback when set is logged successfully

**Acceptance Criteria:**

**Input Methods:**
- **Weight entry:**
  - Default pre-filled with last session's weight for this set
  - Number pad for manual entry
  - +/- buttons for increments (configurable: 2.5kg, 5kg, 10lbs, etc.)
  - "Same as last set" quick button
  - Supports decimals (e.g., 22.5kg)

- **Reps entry:**
  - Default pre-filled with target reps or last session's reps
  - Number pad for manual entry
  - Quick buttons: 8, 10, 12, 15 (most common ranges)
  - +/- buttons for fine adjustments

**UX Details:**
- Large touch targets (minimum 44x44pt)
- Swipe gestures: swipe right to copy last set, swipe left to skip/delete
- Keyboard opens immediately on field focus
- "Done" button saves set and advances to next
- Visual feedback: checkmark animation on save
- Haptic feedback on successful save
- Undo last set (within current session)

**Error Handling:**
- Validation: weight must be >0, reps must be >0
- Warning if entered values are significantly different from last session (e.g., 50% decrease)
- Allow user to confirm or correct

**Technical Notes:**
- Input debouncing to prevent accidental double-entry
- Auto-save draft state every 2 seconds
- Accessibility: VoiceOver support for visually impaired users

---

### 5.4 Progress Tracking & Visualization

**Feature:** At-a-glance progress indicators and historical trends

**User Stories:**
1. As a user, I want to see if I'm getting stronger over time
2. As a user, I want to compare today's performance vs last session
3. As a user, I want to see my volume (sets x reps x weight) trends
4. As a user, I want to identify when I've plateaued
5. As a user, I want to see my most recent PRs (personal records)

**Acceptance Criteria:**

**In-Session Progress:**
- **Set-by-set comparison:**
  - "Last session: 50kg x 10 reps"
  - "Today: 52.5kg x 10 reps" (displayed in green if improvement)
- **Per-exercise summary:**
  - Total volume: "Today: 1,200kg, Last session: 1,150kg (+4%)"
  - Estimated 1RM (one-rep max) calculation
  - PRs highlighted in gold/badge icon

**Historical View:**
- **Exercise History Screen:**
  - Line chart: weight progression over time (last 12 sessions)
  - Volume chart: total volume over time
  - Table view: session-by-session breakdown
  - Filterable by date range
- **Personal Records:**
  - Heaviest weight for each exercise
  - Most reps at a given weight
  - Highest volume in a single session
  - Date of each PR

**Dashboard/Home Screen:**
- **Quick Stats:**
  - Current training week/day
  - Workouts this week: 3/4 completed
  - Total volume this week
  - Upcoming workout: "Next: Day 2 Lower - Squats & RDLs"

**Technical Notes:**
- Calculations done client-side for speed
- Charts using Chart.js or React Native Charts
- 1RM estimation using Epley or Brzycki formula
- Lazy load historical data (load recent, fetch older on demand)

---

### 5.5 Google Sheets Integration

**Feature:** Bidirectional sync with user's existing Google Sheet

**User Stories:**
1. As a user, I want my app data to automatically write to my Google Sheet
2. As a user, I want to review/edit data in Google Sheets and have it reflect in the app
3. As a user, I want to see sync status (synced, syncing, pending, failed)
4. As a user, I want to manually trigger sync if needed
5. As a user, I want to export my data even if I stop using the app

**Acceptance Criteria:**

**Initial Setup:**
- OAuth 2.0 authentication with Google
- User selects spreadsheet from their Google Drive
- User selects specific sheet (tab) within spreadsheet
- App reads current structure and historical data
- Permission scopes: read/write to selected spreadsheet only

**Data Writing:**
- After each completed session, app writes to Google Sheets:
  - Date/time (auto-captured)
  - Exercise name
  - Weight (kg/lbs with units)
  - Reps
  - Equipment variation (if specified)
  - Session notes (if any)
- Data appended to next available column (following chronological order)
- Preserves sheet formatting and formulas

**Data Reading:**
- On app launch, check for updates in Google Sheets (made outside app)
- If changes detected, pull updates and merge with local data
- Conflict resolution:
  - If same set edited in both places → app data wins (show warning)
  - If new sessions added in sheet → import to app

**Sync Status:**
- Real-time sync indicator in UI:
  - ✅ Synced (all data up-to-date)
  - ↻ Syncing (upload in progress)
  - ⏸ Pending (queued for sync when online)
  - ⚠️ Failed (with retry button and error message)
- Last sync timestamp displayed
- Manual "Sync Now" button

**Offline Support:**
- App fully functional offline
- All logging saved to local SQLite database
- Queue of pending sync operations
- Auto-sync when connection restored
- Never block user from logging due to network issues

**Technical Notes:**
- Google Sheets API v4
- Batch update API for efficiency (group multiple writes)
- Exponential backoff for retries
- Rate limiting compliance (100 requests/100 seconds per user)
- Error handling for:
  - Sheet deleted/permissions revoked
  - Sheet structure changed significantly
  - Network timeout
  - API quota exceeded

---

### 5.6 Workout Program Management

**Feature:** Ability to modify program structure and exercises

**User Stories:**
1. As a user, I want to add new exercises to my program
2. As a user, I want to change the number of sets for an exercise
3. As a user, I want to reorganize which exercises are on which day
4. As a user, I want to archive old programs and start a new mesocycle
5. As a user, I want to duplicate a program and make modifications

**Acceptance Criteria:**
- CRUD operations for:
  - Training days (add, edit, delete, reorder)
  - Muscle groups (add, edit, delete)
  - Exercises (add, edit, delete, move between days)
- Exercise library:
  - Pre-populated with common exercises
  - Searchable and filterable by muscle group
  - User can add custom exercises
- Program versioning:
  - Save program as "template"
  - Start new mesocycle while preserving old data
  - Historical programs archived but still viewable
- Changes propagate to Google Sheets structure (optional, advanced feature)

**Technical Notes:**
- Exercise library stored in app database
- Seeded with 200+ common exercises from ExRx.net or similar
- User customizations stored separately
- Program changes create new version (immutable history)

---

### 5.7 Settings & Preferences

**Feature:** User customization and app configuration

**User Stories:**
1. As a user, I want to choose metric (kg) or imperial (lbs) units
2. As a user, I want to set my default weight increments
3. As a user, I want to customize rest timer defaults
4. As a user, I want to toggle auto-sync on/off
5. As a user, I want to configure notifications/reminders
6. As a user, I want to disconnect and reconnect Google Sheets
7. As a user, I want to export all my data as CSV/JSON

**Acceptance Criteria:**

**Units & Increments:**
- Unit selection: kg or lbs (global setting)
- Weight increments: 1kg, 2.5kg, 5kg, 10kg (or lbs equivalent)
- Decimal places: 0, 1, or 2 (e.g., 22.5kg vs 22kg)

**Sync Settings:**
- Auto-sync toggle (default: ON)
- Sync frequency: after each set, after each session, manual only
- WiFi-only sync toggle
- Data usage indicator

**Notifications:**
- Workout reminders (configurable days/times)
- Rest timer alerts (configurable intervals)
- Sync failure alerts
- Weekly progress summary

**Account & Data:**
- Connected Google account display
- Disconnect/reconnect Google Sheets
- Clear local cache
- Export data (CSV, JSON, or PDF summary)
- Delete account and all data

**Technical Notes:**
- Settings stored in local preferences (AsyncStorage for React Native)
- Export functionality generates files downloadable via share sheet
- Data deletion must be GDPR-compliant (irreversible, confirmed)

---

## 6. Technical Architecture

### 6.1 Technology Stack

**Mobile App:**
- **Framework:** React Native (cross-platform: iOS & Android)
- **Language:** TypeScript (type safety and developer experience)
- **State Management:** Redux Toolkit or Zustand (global app state)
- **Local Database:** SQLite (via react-native-sqlite-storage)
- **Navigation:** React Navigation v6
- **UI Components:** React Native Paper or NativeBase (Material Design)

**Backend Services:**
- **Authentication:** Google OAuth 2.0 (via react-native-google-signin)
- **Cloud Storage:** Google Sheets API v4 (primary data store)
- **Optional Backend:** Firebase (for user profiles, sync queue management)
  - Firebase Auth (Google Sign-In)
  - Firestore (sync queue, user preferences backup)
  - Firebase Cloud Functions (background jobs, notifications)

**DevOps:**
- **CI/CD:** GitHub Actions or Bitrise
- **App Distribution:** Apple App Store, Google Play Store
- **Crash Reporting:** Sentry or Firebase Crashlytics
- **Analytics:** Google Analytics for Firebase or Mixpanel

---

### 6.2 System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        Mobile App (React Native)                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   UI Layer   │  │ Business     │  │   Data       │          │
│  │ (Components) │──│ Logic        │──│   Layer      │          │
│  │              │  │ (Redux/Zustand│  │              │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                              │                    │
│                                              ▼                    │
│  ┌──────────────────────────────────────────────────────┐       │
│  │         Local Database (SQLite)                       │       │
│  │  - Workouts table                                     │       │
│  │  - Sets table                                         │       │
│  │  - Exercises table                                    │       │
│  │  - Programs table                                     │       │
│  │  - Sync queue table                                   │       │
│  └──────────────────────────────────────────────────────┘       │
│                           │                                       │
└───────────────────────────┼───────────────────────────────────────┘
                            │
                            ▼
            ┌───────────────────────────────┐
            │     Sync Service              │
            │  (Background Worker)          │
            └───────────────────────────────┘
                            │
            ┌───────────────┴───────────────┐
            │                               │
            ▼                               ▼
┌─────────────────────┐        ┌─────────────────────┐
│  Google Sheets API  │        │  Firebase (Optional)│
│  - OAuth 2.0        │        │  - Auth             │
│  - Read/Write data  │        │  - Firestore        │
│  - Batch operations │        │  - Cloud Functions  │
└─────────────────────┘        └─────────────────────┘
```

---

### 6.3 Data Flow

**Logging a Workout Set:**

1. User opens app → UI loads from SQLite
2. User selects training day → UI shows exercises
3. User selects exercise → UI shows set entry form (pre-filled with last session data)
4. User enters weight & reps → Data validated
5. User taps "Save Set" → 
   - Data written to SQLite (workouts table, sets table)
   - Auto-timestamp added
   - Sync queue updated with pending operation
   - UI updates with confirmation
6. Background sync service triggers (if online and auto-sync enabled)
7. Sync service reads sync queue
8. Batch update sent to Google Sheets API
9. Sheets updated with new data (appended to next column)
10. Sync queue cleared for this operation
11. UI sync indicator updated to ✅ Synced

**Offline Scenario:**
- Steps 1-5 same as above
- Step 6: Sync service detects no network → queues operation
- User continues logging (all saved locally)
- When network restored → sync service automatically processes queue
- All pending operations batched and sent to Sheets

---

### 6.4 Database Schema

**SQLite Schema:**

```sql
-- Programs (training split configurations)
CREATE TABLE programs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    is_active BOOLEAN DEFAULT 1,
    start_date TEXT,
    end_date TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Training Days (e.g., Day 1 Upper, Day 2 Lower)
CREATE TABLE training_days (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    program_id INTEGER NOT NULL,
    day_number INTEGER NOT NULL,
    day_name TEXT NOT NULL,
    day_order INTEGER NOT NULL,
    FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE CASCADE
);

-- Exercises (master list)
CREATE TABLE exercises (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    muscle_group TEXT NOT NULL,
    equipment TEXT,
    description TEXT,
    is_custom BOOLEAN DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Program Exercises (exercises assigned to specific training days)
CREATE TABLE program_exercises (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    training_day_id INTEGER NOT NULL,
    exercise_id INTEGER NOT NULL,
    target_sets INTEGER DEFAULT 3,
    target_reps_min INTEGER,
    target_reps_max INTEGER,
    exercise_order INTEGER NOT NULL,
    FOREIGN KEY (training_day_id) REFERENCES training_days(id) ON DELETE CASCADE,
    FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
);

-- Workout Sessions (each gym visit)
CREATE TABLE workout_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    program_id INTEGER NOT NULL,
    training_day_id INTEGER NOT NULL,
    session_date TEXT NOT NULL,
    start_time TEXT,
    end_time TEXT,
    notes TEXT,
    is_completed BOOLEAN DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    synced_to_sheets BOOLEAN DEFAULT 0,
    FOREIGN KEY (program_id) REFERENCES programs(id),
    FOREIGN KEY (training_day_id) REFERENCES training_days(id)
);

-- Sets (individual set data)
CREATE TABLE sets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workout_session_id INTEGER NOT NULL,
    exercise_id INTEGER NOT NULL,
    set_number INTEGER NOT NULL,
    weight_kg REAL NOT NULL,
    reps INTEGER NOT NULL,
    equipment_variation TEXT,
    rpe REAL,  -- Rate of Perceived Exertion (optional, future feature)
    timestamp TEXT NOT NULL,
    notes TEXT,
    synced_to_sheets BOOLEAN DEFAULT 0,
    FOREIGN KEY (workout_session_id) REFERENCES workout_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (exercise_id) REFERENCES exercises(id)
);

-- Sync Queue (pending operations)
CREATE TABLE sync_queue (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    operation_type TEXT NOT NULL,  -- 'INSERT', 'UPDATE', 'DELETE'
    entity_type TEXT NOT NULL,     -- 'workout_session', 'set'
    entity_id INTEGER NOT NULL,
    payload TEXT NOT NULL,         -- JSON payload for API call
    retry_count INTEGER DEFAULT 0,
    last_error TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    processed_at TEXT
);

-- User Settings
CREATE TABLE user_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_sets_session ON sets(workout_session_id);
CREATE INDEX idx_sets_exercise ON sets(exercise_id);
CREATE INDEX idx_sets_timestamp ON sets(timestamp);
CREATE INDEX idx_workout_sessions_date ON workout_sessions(session_date);
CREATE INDEX idx_sync_queue_unprocessed ON sync_queue(processed_at) WHERE processed_at IS NULL;
```

---

## 7. User Experience & Interface

### 7.1 App Navigation Structure

```
App Launch
│
├── Onboarding (first-time users)
│   ├── Welcome Screen
│   ├── Google Sign-In
│   ├── Connect Google Sheet
│   ├── Parse Program Structure
│   └── Tutorial (optional)
│
└── Main App (authenticated users)
    │
    ├── Home/Dashboard (default)
    │   ├── Quick Start Workout
    │   ├── Today's Training Day
    │   ├── Weekly Progress Summary
    │   ├── Upcoming Workout Preview
    │   └── Recent PRs
    │
    ├── Active Workout Screen
    │   ├── Exercise Selection
    │   ├── Set Logging Interface
    │   ├── Progress Indicators
    │   ├── Session Timer
    │   └── Complete Workout
    │
    ├── History/Progress Tab
    │   ├── Workout History (calendar view)
    │   ├── Exercise History (per-exercise trends)
    │   ├── Volume Charts
    │   ├── Personal Records
    │   └── Body Weight Tracking (optional)
    │
    ├── Program Tab
    │   ├── Current Program Overview
    │   ├── Edit Program Structure
    │   ├── Exercise Library
    │   └── Program Templates
    │
    └── Settings Tab
        ├── Account & Sync
        ├── Units & Preferences
        ├── Notifications
        ├── Export Data
        └── About/Help
```

---

### 7.2 Key Screen Wireframes

#### Screen 1: Home/Dashboard

```
┌──────────────────────────────────┐
│ ☰  Workout Tracker          👤   │  ← Header
├──────────────────────────────────┤
│                                  │
│  🔥 Ready for Workout #3?        │  ← Motivational prompt
│                                  │
│  ┌────────────────────────────┐ │
│  │   [Start Workout]          │ │  ← Primary CTA
│  │                            │ │
│  │   Next: Day 1 Upper        │ │
│  │   • Bench Press            │ │
│  │   • Rows                   │ │
│  └────────────────────────────┘ │
│                                  │
│  This Week                       │
│  ┌──────┬──────┬──────┬──────┐  │
│  │ Mon  │ Tue  │ Wed  │ Thu  │  │
│  │  ✅  │  ✅  │  -   │  -   │  │  ← Workout completion
│  └──────┴──────┴──────┴──────┘  │
│                                  │
│  📊 Weekly Volume: 12,450 kg    │
│      (+8% vs last week)          │
│                                  │
│  🏆 Recent PRs                   │
│  • Bench Press: 100kg x 5       │
│  • Squat: 140kg x 6             │
│                                  │
│  ↻ Synced 2 min ago             │  ← Sync status
│                                  │
└──────────────────────────────────┘
│  [Home] [History] [Program] [⚙️] │  ← Bottom navigation
└──────────────────────────────────┘
```

---

#### Screen 2: Start Workout - Day Selection

```
┌──────────────────────────────────┐
│ ← Start Workout                  │
├──────────────────────────────────┤
│                                  │
│  Select Training Day             │
│                                  │
│  ┌────────────────────────────┐ │
│  │ 📅 Day 1: Upper Body       │ │  ← Recommended (highlighted)
│  │                            │ │
│  │ Suggested based on your    │ │
│  │ last workout (3 days ago)  │ │
│  │                            │ │
│  │ [Select]                   │ │
│  └────────────────────────────┘ │
│                                  │
│  Other Days                      │
│  ┌────────────────────────────┐ │
│  │ Day 2: Lower Body          │ │
│  └────────────────────────────┘ │
│  ┌────────────────────────────┐ │
│  │ Day 3: Push/Pull           │ │
│  └────────────────────────────┘ │
│  ┌────────────────────────────┐ │
│  │ Day 4: Legs/Arms           │ │
│  └────────────────────────────┘ │
│                                  │
└──────────────────────────────────┘
```

---

#### Screen 3: Exercise Selection (Micro-Session)

```
┌──────────────────────────────────┐
│ ← Day 1: Upper Body              │
├──────────────────────────────────┤
│                                  │
│  Select 2 Exercises for This     │
│  Gym Visit                       │
│                                  │
│  💪 Shoulders                    │
│  ☐ Seated DB Press (4 sets)     │
│  ☐ Lateral Raise (3 sets)       │
│                                  │
│  💪 Triceps                      │
│  ☐ Rope Pushdown (4 sets)       │
│  ☐ Overhead Extension (3 sets)  │
│                                  │
│  💪 Biceps                       │
│  ☐ Barbell Curl (4 sets)        │
│  ☐ Cable Curl (3 sets)          │
│                                  │
│  💪 Back                         │
│  ☐ Lat Pulldown (4 sets)        │
│  ☐ Seated Row (3 sets)          │
│                                  │
│  💪 Chest                        │
│  ☐ Bench Press (4 sets)         │
│  ☐ Incline Press (3 sets)       │
│                                  │
│  ──────────────────────────────  │
│  Selected: 0/2                   │
│  [Continue] (disabled)           │
│                                  │
└──────────────────────────────────┘
```

---

#### Screen 4: Set Logging Interface (Primary Screen)

```
┌──────────────────────────────────┐
│ ← Bench Press              1/2   │  ← Exercise (and position in session)
├──────────────────────────────────┤
│                                  │
│  Set 1 of 4                      │  ← Set progress
│  ━━━━━━━━━━░░░░░░░░░░░░          │  ← Visual progress bar
│                                  │
│  Last Session:                   │
│  • 90kg × 12 reps                │  ← Historical context
│  • 95kg × 10 reps                │
│  • 95kg × 8 reps                 │
│  • 90kg × 8 reps                 │
│                                  │
│  ┌────────────────────────────┐ │
│  │  Weight                    │ │
│  │  ┌──────────────────────┐  │ │
│  │  │   [─]  90.0  [+]     │  │ │  ← Weight input with +/- buttons
│  │  └──────────────────────┘  │ │
│  │          kg                │ │
│  │                            │ │
│  │  Reps                      │ │
│  │  ┌──────────────────────┐  │ │
│  │  │   [─]  12  [+]       │  │ │  ← Reps input
│  │  └──────────────────────┘  │ │
│  │                            │ │
│  │  [8] [10] [12] [15]       │ │  ← Quick select buttons
│  │                            │ │
│  └────────────────────────────┘ │
│                                  │
│  Equipment Variation (optional)  │
│  [Standard Bar ▼]                │  ← Dropdown
│                                  │
│  ┌────────────────────────────┐ │
│  │      ✓ Log Set             │ │  ← Primary action button
│  └────────────────────────────┘ │
│                                  │
│  ⏱ Rest Timer: 02:30 / 03:00   │  ← Automatic rest timer
│                                  │
│  Swipe → to copy last set       │  ← Gesture hint
│                                  │
└──────────────────────────────────┘
```

---

#### Screen 5: Set Logged - Confirmation

```
┌──────────────────────────────────┐
│ ← Bench Press              1/2   │
├──────────────────────────────────┤
│                                  │
│  Set 1 of 4  ✅                  │
│  ━━━━━━━━━━━━━━━░░░░░░░░░         │
│                                  │
│  Completed Sets:                 │
│  ✓ Set 1: 90kg × 12 reps         │  ← Just logged (highlighted)
│                                  │
│  ┌────────────────────────────┐ │
│  │  [Edit] | [Delete]         │ │  ← Action buttons for last set
│  └────────────────────────────┘ │
│                                  │
│  Next Set (2/4)                  │
│  Last Session: 95kg × 10 reps    │
│                                  │
│  ┌────────────────────────────┐ │
│  │  Weight                    │ │
│  │  ┌──────────────────────┐  │ │
│  │  │   [─]  95.0  [+]     │  │ │  ← Auto-filled from last session
│  │  └──────────────────────┘  │ │
│  │          kg                │ │
│  │                            │ │
│  │  Reps                      │ │
│  │  ┌──────────────────────┐  │ │
│  │  │   [─]  10  [+]       │  │ │
│  │  └──────────────────────┘  │ │
│  │                            │ │
│  └────────────────────────────┘ │
│                                  │
│  ┌────────────────────────────┐ │
│  │      ✓ Log Set             │ │
│  └────────────────────────────┘ │
│                                  │
│  ⏱ 02:45 remaining               │  ← Countdown timer
│                                  │
└──────────────────────────────────┘
```

---

#### Screen 6: Exercise Complete

```
┌──────────────────────────────────┐
│ ← Bench Press              1/2   │
├──────────────────────────────────┤
│                                  │
│  🎉 Bench Press Complete!        │
│                                  │
│  All Sets Completed:             │
│  ✓ Set 1: 90kg × 12 reps         │
│  ✓ Set 2: 95kg × 10 reps         │
│  ✓ Set 3: 95kg × 8 reps          │
│  ✓ Set 4: 92.5kg × 9 reps        │
│                                  │
│  ──────────────────────────────  │
│  Total Volume: 1,125 kg          │
│  Last Session: 1,090 kg          │
│  ↑ +3% improvement! 💪           │
│  ──────────────────────────────  │
│                                  │
│  Add Notes (optional)            │
│  ┌────────────────────────────┐ │
│  │ Felt strong today, could   │ │
│  │ go heavier next session... │ │
│  └────────────────────────────┘ │
│                                  │
│  ┌────────────────────────────┐ │
│  │   Next Exercise: Rows      │ │  ← Proceed to next exercise
│  └────────────────────────────┘ │
│                                  │
│  or                              │
│                                  │
│  [Finish This Micro-Session]     │  ← If doing only 1 exercise this visit
│                                  │
└──────────────────────────────────┘
```

---

#### Screen 7: Session Complete

```
┌──────────────────────────────────┐
│                                  │
│         🏆 Great Work!           │
│                                  │
│  Session Summary                 │
│  ┌────────────────────────────┐ │
│  │ Bench Press                │ │
│  │ 4 sets • 1,125 kg volume   │ │
│  │                            │ │
│  │ Rows                       │ │
│  │ 4 sets • 980 kg volume     │ │
│  └────────────────────────────┘ │
│                                  │
│  Total Volume: 2,105 kg          │
│  Duration: 28 minutes            │
│                                  │
│  Personal Records:               │
│  🏅 New PR: Bench 95kg × 10!    │
│                                  │
│  ──────────────────────────────  │
│                                  │
│  ↻ Syncing to Google Sheets...  │  ← Sync status
│                                  │
│  ┌────────────────────────────┐ │
│  │     View Full History      │ │
│  └────────────────────────────┘ │
│                                  │
│  ┌────────────────────────────┐ │
│  │     Done                   │ │  ← Return to home
│  └────────────────────────────┘ │
│                                  │
└──────────────────────────────────┘
```

---

### 7.3 Design Principles

1. **Speed First:** Every screen optimized for <3 second task completion
2. **Minimal Taps:** Default to smart suggestions, require explicit action only when needed
3. **Large Touch Targets:** Buttons minimum 44×44pt for easy gym use (sweaty hands, gloves)
4. **High Contrast:** Readable in bright gym lighting
5. **Offline-First:** Never block user due to network; gracefully degrade
6. **Progressive Disclosure:** Show advanced features only when needed
7. **Haptic Feedback:** Physical confirmation for critical actions (set logged, PR achieved)
8. **Accessibility:** VoiceOver support, Dynamic Type, sufficient color contrast

---

## 8. Data Model

### 8.1 Core Entities & Relationships

```
Program (1) ──< Training Day (many)
                    │
                    ├──< Program Exercise (many) ──> Exercise (1)
                    │
                    └──< Workout Session (many)
                              │
                              └──< Set (many) ──> Exercise (1)
```

**Entity Descriptions:**

- **Program:** A training split/mesocycle (e.g., "Upper/Lower 4-Day," "PPL 6-Day")
- **Training Day:** A specific day in the program (e.g., "Day 1 Upper")
- **Exercise:** A specific movement (e.g., "Barbell Bench Press")
- **Program Exercise:** Exercise assigned to a specific training day with target sets/reps
- **Workout Session:** A single gym visit (may contain 1-6 exercises)
- **Set:** Individual set of an exercise (weight, reps, timestamp)

---

### 8.2 Google Sheets Mapping

**Current Sheet Structure (as observed):**

- **Rows:** Each row group represents an exercise with its sets
- **Columns:** Each pair/group of columns represents a workout session (date-stamped)
- **Data Format:** 
  - Exercise name in first column
  - Equipment variation in subsequent cells
  - Weight and reps in alternating cells

**App ↔ Sheet Mapping:**

| App Entity | Sheet Location | Format |
|------------|---------------|--------|
| Training Day | Row 4 header | "DAY 1" |
| Muscle Group | Column A, merged cells | "Shoulders\nSeated DB Press\nCable Press" |
| Exercise Name | Parsed from muscle group cell | "Seated DB Press" |
| Session Date | Column header | Auto-generated timestamp |
| Equipment Variation | Cell above weight/reps | "Rope" or "Straight Bar" |
| Weight | Even-numbered columns | Numeric (kg or lbs) |
| Reps | Odd-numbered columns (after weight) | Numeric |

**Write Pattern:**

When user completes a workout session, app:
1. Finds next available column group (after last date)
2. Writes date/time header
3. For each exercise in session:
   - Locates exercise row (by name match)
   - Writes equipment variation (if different from default)
   - Writes weight/reps pairs for each set
4. Batch update sent to Sheets API

**Read Pattern:**

On app launch or manual sync:
1. Read entire sheet (or last N columns for performance)
2. Parse structure:
   - Identify training days
   - Extract exercise list per day
   - Load historical data (last 20-50 sessions)
3. Store in local SQLite
4. Calculate deltas (what's new since last sync)

---

## 9. Google Sheets Integration

### 9.1 Authentication Flow

**OAuth 2.0 Implementation:**

1. **User Initiates:** Taps "Connect Google Sheets" in onboarding
2. **App Requests:** Opens Google OAuth consent screen
   - Scopes requested:
     - `https://www.googleapis.com/auth/spreadsheets` (read/write sheets)
     - `https://www.googleapis.com/auth/drive.readonly` (list sheets)
     - `https://www.googleapis.com/auth/userinfo.profile` (user info)
3. **User Grants:** Approves permissions
4. **App Receives:** Authorization code
5. **App Exchanges:** Code for access token + refresh token
6. **App Stores:** Tokens securely (encrypted in device keychain)
7. **App Uses:** Access token for API calls
8. **Token Refresh:** Automatically refresh when expired (using refresh token)

**Libraries:**
- React Native: `@react-native-google-signin/google-signin`
- API Client: `googleapis` npm package or direct REST API calls

---

### 9.2 API Operations

**Common API Calls:**

1. **List User's Spreadsheets:**
   ```
   GET https://www.googleapis.com/drive/v3/files?
       q=mimeType='application/vnd.google-apps.spreadsheet'
   ```

2. **Read Sheet Data:**
   ```
   GET https://sheets.googleapis.com/v4/spreadsheets/{spreadsheetId}/values/{range}
   ```
   Example: `'2025 2x Daily'!A1:Z1000`

3. **Write Data (Batch Update):**
   ```
   POST https://sheets.googleapis.com/v4/spreadsheets/{spreadsheetId}/values:batchUpdate
   
   {
     "valueInputOption": "USER_ENTERED",
     "data": [
       {
         "range": "'2025 2x Daily'!F5:G8",
         "values": [
           ["Rope", 50],
           [null, 15],
           [null, 12],
           [null, 10]
         ]
       }
     ]
   }
   ```

4. **Append Data (Add New Session):**
   ```
   POST https://sheets.googleapis.com/v4/spreadsheets/{spreadsheetId}/values/{range}:append
   
   {
     "range": "'2025 2x Daily'!A1",
     "values": [[...new session data...]]
   }
   ```

**Rate Limiting:**
- Quota: 100 requests per 100 seconds per user
- Strategy: Batch multiple operations into single API call
- Fallback: Queue operations if quota exceeded, retry with exponential backoff

---

### 9.3 Conflict Resolution

**Scenario 1: User Edits in Sheets While Offline**

- App detects changes on next sync (compare cell values or timestamps)
- Options:
  1. **Sheet Wins:** Overwrite app data (show warning)
  2. **App Wins:** Overwrite sheet data (default, user logged in app most recently)
  3. **Manual Resolution:** Show conflict UI, let user choose (advanced feature)
- Implemented approach: **App Wins** with notification

**Scenario 2: Multiple Devices**

- Not supported in MVP (single device assumption)
- Future: Use Firestore as coordination layer with version numbers

**Scenario 3: Sheet Structure Changed**

- User reorganizes sheet (adds/removes columns, changes exercise order)
- App detects on sync (column headers don't match expected)
- Options:
  1. Show error: "Sheet structure changed. Please re-configure."
  2. Attempt auto-repair (risky)
  3. Allow manual re-mapping
- Implemented approach: **Error + Re-configure** (safer)

---

### 9.4 Error Handling

**Common Errors & Responses:**

| Error | Cause | App Response |
|-------|-------|--------------|
| 401 Unauthorized | Token expired | Auto-refresh token, retry |
| 403 Forbidden | Permissions revoked | Prompt user to re-authenticate |
| 404 Not Found | Sheet deleted | Show error, offer to select different sheet |
| 429 Too Many Requests | Rate limit exceeded | Queue operations, retry with backoff |
| 500 Server Error | Google API issue | Retry up to 3 times, then queue |
| Network Timeout | No internet | Save locally, queue for later sync |

**User-Facing Messages:**

- ✅ Success: "Synced to Google Sheets"
- ⏸ Pending: "Changes saved. Will sync when online."
- ⚠️ Warning: "Sync delayed. 3 sessions pending."
- ❌ Error: "Couldn't sync. Check your Google Sheets permissions."

---

## 10. Development Phases

### Phase 1: MVP (Minimum Viable Product) - 8-10 weeks

**Goal:** Core workout logging with Google Sheets sync

**Features:**
- ✅ Google authentication
- ✅ Connect to existing Google Sheet
- ✅ Parse program structure (basic)
- ✅ Start workout (select training day)
- ✅ Select 2 exercises for micro-session
- ✅ Log sets (weight, reps, timestamp)
- ✅ Basic set entry UI (number input + quick buttons)
- ✅ Write data to Google Sheets (batch update)
- ✅ View workout history (simple list)
- ✅ Offline support (local SQLite, sync queue)
- ✅ Settings (units, weight increments)

**Out of Scope:**
- ❌ Advanced progress charts
- ❌ Exercise library (use sheet data only)
- ❌ Rest timer
- ❌ Program editing in app
- ❌ Body weight tracking
- ❌ Notifications

**Success Criteria:**
- User can log a complete workout in <2 minutes
- 100% of logged data appears in Google Sheets
- App works offline and syncs when online
- Zero critical bugs

**Timeline:**
- Week 1-2: Project setup, authentication, Google Sheets connection
- Week 3-4: Database schema, data models, sync service
- Week 5-6: Workout flow UI (day selection, exercise selection, set entry)
- Week 7-8: Google Sheets write integration, testing
- Week 9-10: Bug fixes, polish, beta testing

---

### Phase 2: Enhanced UX - 4-6 weeks

**Goal:** Improve usability and add quality-of-life features

**Features:**
- ✅ Smart workout suggestions (based on history)
- ✅ Rest timer (automatic + manual override)
- ✅ Previous performance comparison (last session data displayed)
- ✅ Improved set entry (swipe gestures, copy last set)
- ✅ Exercise notes/variations (equipment dropdown)
- ✅ Session summaries (total volume, duration, PRs)
- ✅ Basic charts (weight progression over time)
- ✅ Personal records tracking

**Success Criteria:**
- 90% of users complete workouts without errors
- Average logging time <1 minute
- User satisfaction score >4/5

**Timeline:**
- Week 1-2: Smart suggestions, rest timer
- Week 3-4: Set entry improvements, session summaries
- Week 5-6: Charts, PRs, testing

---

### Phase 3: Program Management - 4-6 weeks

**Goal:** Allow users to modify programs within the app

**Features:**
- ✅ Exercise library (200+ exercises)
- ✅ Add/edit/delete exercises
- ✅ Modify program structure (days, exercises per day)
- ✅ Save program templates
- ✅ Start new mesocycle (archive old program)
- ✅ Search exercises by muscle group
- ✅ Custom exercise creation

**Success Criteria:**
- Users can create a new program entirely in-app
- Program changes sync to Google Sheets structure (optional, complex)
- 80% of users utilize program editing features

**Timeline:**
- Week 1-2: Exercise library, CRUD operations
- Week 3-4: Program templates, mesocycle management
- Week 5-6: Sync program structure to Sheets, testing

---

### Phase 4: Analytics & Insights - 4-6 weeks

**Goal:** Provide actionable insights and advanced analytics

**Features:**
- ✅ Volume progression charts (weekly, monthly, yearly)
- ✅ Strength standards comparison (beginner, intermediate, advanced)
- ✅ Plateau detection (alert if no progress in 4+ weeks)
- ✅ Deload week recommendations
- ✅ Body weight tracking (with trend line)
- ✅ Estimated 1RM tracking
- ✅ Workout frequency analytics
- ✅ Export data as PDF report

**Success Criteria:**
- Users find actionable insights (e.g., "Time to deload")
- 50% of users track body weight
- Data export used by 20% of users

**Timeline:**
- Week 1-2: Advanced charts, body weight tracking
- Week 3-4: Plateau detection, deload recommendations
- Week 5-6: PDF export, analytics dashboard

---

### Phase 5: Social & Gamification - 6-8 weeks (Optional)

**Goal:** Increase engagement through social features

**Features:**
- ✅ Share workouts to social media (image cards)
- ✅ Workout streaks (days trained this month)
- ✅ Achievements/badges (PR milestones, consistency awards)
- ✅ Anonymous leaderboards (opt-in)
- ✅ Training partners (share program with friend)
- ✅ Community exercise database (user-contributed)

**Success Criteria:**
- 30% of users share workouts
- Workout frequency increases 10% with streak tracking
- 20% opt-in to leaderboards

---

## 11. Non-Functional Requirements

### 11.1 Performance

- **App Launch Time:** <2 seconds (cold start)
- **Screen Transition:** <300ms
- **Set Logging:** Data saved locally in <100ms
- **Sync Time:** Background sync completes in <5 seconds (for typical session)
- **Database Query Time:** <50ms for workout history retrieval
- **Chart Rendering:** <1 second for 100 data points

### 11.2 Reliability

- **Uptime:** 99.9% (excluding planned maintenance)
- **Data Integrity:** 100% (no data loss)
- **Sync Success Rate:** >99% (with retry logic)
- **Crash Rate:** <0.1% of sessions
- **Offline Functionality:** 100% of core features available offline

### 11.3 Security

- **Authentication:** OAuth 2.0 (Google)
- **Data Encryption:**
  - In transit: HTTPS/TLS 1.3
  - At rest: Device keychain for tokens, SQLite encryption (optional)
- **API Security:**
  - Rate limiting (respect Google quotas)
  - Token refresh (automatic)
  - Permissions: Minimal scope (only spreadsheets access)
- **Data Privacy:**
  - No user data stored on app servers (except optional Firestore backup)
  - GDPR compliance (data export, deletion)
  - Privacy policy clearly stated

### 11.4 Scalability

- **User Base:** Designed for 10,000+ users initially
- **Data Volume:** Support 1,000+ workouts per user (5+ years of data)
- **Google Sheets Size:** Handle sheets with 10,000+ rows
- **Concurrent Syncs:** Queue system handles bursts (e.g., multiple devices)

### 11.5 Compatibility

- **iOS:** Version 14.0+ (last 3 major versions)
- **Android:** Version 10+ (API level 29+)
- **Devices:** Phones and tablets (responsive layout)
- **Google Sheets:** Compatible with all Sheets features (formulas, formatting preserved)

### 11.6 Accessibility

- **VoiceOver/TalkBack:** Full screen reader support
- **Dynamic Type:** Text scales with system settings
- **Color Contrast:** WCAG 2.1 AA compliance (4.5:1 minimum)
- **Haptic Feedback:** Optional (can be disabled)
- **One-Handed Use:** Primary actions accessible within thumb zone

### 11.7 Internationalization (Future)

- **Languages:** English (MVP), expandable to Spanish, French, German, etc.
- **Units:** kg/lbs toggle (MVP), expandable to other metrics
- **Date/Time Formats:** Locale-aware (system default)
- **Number Formats:** Decimal separators respect locale

---

## 12. Future Considerations

### 12.1 Potential Features (Post-MVP)

1. **Apple Watch / Wear OS App**
   - Log sets from wrist
   - Rest timer on watch
   - Haptic feedback for rest complete

2. **AI-Powered Suggestions**
   - Auto-detect when to deload
   - Suggest accessory exercises based on weak points
   - Predict 1RM based on submaximal sets

3. **Video Exercise Demos**
   - Embed YouTube links or host videos
   - Form check AI (camera-based, advanced)

4. **Meal/Nutrition Tracking**
   - Integrate with MyFitnessPal API
   - Simple calorie/protein logging

5. **Injury Prevention Alerts**
   - Detect overtraining patterns
   - Suggest mobility work

6. **Multi-Platform Sync**
   - Web dashboard (view analytics on desktop)
   - Tablet-optimized layout

7. **Coach/Trainer Features**
   - Assign programs to clients
   - Review client progress
   - In-app messaging

8. **Integration with Other Services**
   - Export to Strong, Hevy, FitNotes (for migration)
   - Sync with Apple Health / Google Fit
   - Garmin/Fitbit integration

9. **Advanced Program Templates**
   - Pre-built programs (5/3/1, GZCL, PPL, nSuns)
   - Periodization tools (linear, undulating)
   - Auto-regulation (RPE-based programming)

10. **Community Features**
    - Public workout feeds
    - Follow other users
    - Challenges (30-day squat challenge, etc.)

---

### 12.2 Technical Debt Considerations

**Areas to Monitor:**

1. **Google Sheets Dependency**
   - Risk: Google changes API, increases pricing, or deprecates features
   - Mitigation: Abstract data layer (easy to swap backend), consider Firestore as backup

2. **Schema Migrations**
   - As app evolves, SQLite schema will change
   - Plan: Version migrations with rollback capability

3. **Performance with Large Datasets**
   - Sheets with 50,000+ rows may slow down
   - Plan: Pagination, lazy loading, caching strategies

4. **Offline Sync Conflicts**
   - Multiple devices or long offline periods → complex conflicts
   - Plan: Implement CRDT (Conflict-free Replicated Data Types) or OT (Operational Transform) in future

5. **Code Maintainability**
   - TypeScript + unit tests + documentation
   - Regular refactoring sprints

---

### 12.3 Monetization Strategy (Optional)

**Free Tier:**
- Core workout logging
- Google Sheets sync
- Basic charts
- Up to 3 programs

**Pro Tier ($4.99/month or $39.99/year):**
- Unlimited programs
- Advanced analytics (plateau detection, deload recommendations)
- PDF export
- Body weight tracking
- Priority support
- No ads (if free tier has ads)

**One-Time Purchase ($19.99):**
- Lifetime Pro access (early adopters)

**Affiliate Revenue:**
- Recommend gym equipment (Amazon affiliate links)
- Nutrition products (protein powder, etc.)

---

## 13. Appendices

### Appendix A: Glossary

- **Micro-Session:** Short gym visit (20-30 min) focusing on 2 exercises
- **Training Day:** A specific workout configuration (e.g., Day 1 Upper)
- **Mesocycle:** Training block (4-12 weeks) with specific program
- **Progressive Overload:** Gradually increasing weight, reps, or volume over time
- **1RM:** One-rep max (heaviest weight for single rep)
- **RPE:** Rate of Perceived Exertion (subjective difficulty, 1-10 scale)
- **Deload:** Planned reduction in training volume/intensity for recovery
- **PR:** Personal Record (best performance on an exercise)

---

### Appendix B: User Research Summary

**Insights from User Interviews (based on our conversation):**

1. **Pain Point:** Manual spreadsheet entry is time-consuming
2. **Workflow:** User trains 2-3 times daily, 2 exercises per session
3. **Data Ownership:** User wants to keep data in Google Sheets (not proprietary format)
4. **Flexibility:** User modifies program every few months (new mesocycle)
5. **Tracking Needs:** Weight, reps, equipment variation, notes
6. **Progress:** User wants to see if getting stronger (visual feedback)
7. **Simplicity:** User doesn't want complex features, just fast logging

---

### Appendix C: Competitive Analysis

| Competitor | Strengths | Weaknesses | Our Advantage |
|------------|-----------|------------|---------------|
| **Strong App** | Beautiful UI, large user base, great charts | No Google Sheets sync, proprietary data format, expensive Pro ($99/year) | We sync to Sheets, full data ownership, cheaper |
| **Hevy** | Free, good analytics, exercise library | No Google Sheets sync, slower logging (many taps) | We have Sheets sync, optimized for micro-sessions |
| **FitNotes** | Simple, fast, free | Android-only, dated UI, no cloud sync | We have iOS+Android, cloud sync, modern UI |
| **Google Sheets (manual)** | Full control, flexible, free | Slow, no mobile optimization, manual timestamps | We automate Sheets, optimized UX, same data store |
| **Notion Templates** | Flexible, beautiful | Slow, not designed for gym use, manual entry | We are purpose-built for workouts, 10x faster |

**Market Gap:** No app combines Google Sheets integration + micro-session optimization + fast logging

---

### Appendix D: Technical Stack Details

**Frontend (React Native):**
```
dependencies:
  - react-native: ^0.73.0
  - react-navigation: ^6.0
  - redux-toolkit: ^2.0
  - react-native-paper: ^5.0
  - react-native-chart-kit: ^6.12
  - @react-native-google-signin/google-signin: ^11.0
  - react-native-sqlite-storage: ^6.0
  - axios: ^1.6.0
```

**Backend (Optional - Firebase):**
```
dependencies:
  - @react-native-firebase/app: ^18.0
  - @react-native-firebase/auth: ^18.0
  - @react-native-firebase/firestore: ^18.0
  - @react-native-firebase/functions: ^18.0
```

**Development Tools:**
```
devDependencies:
  - typescript: ^5.0
  - jest: ^29.0
  - @testing-library/react-native: ^12.0
  - eslint: ^8.0
  - prettier: ^3.0
```

---

### Appendix E: API Endpoint Reference

**Google Sheets API v4:**

Base URL: `https://sheets.googleapis.com/v4/spreadsheets`

**Key Endpoints:**

1. **Get Spreadsheet Metadata:**
   ```
   GET /{spreadsheetId}
   ```

2. **Get Values:**
   ```
   GET /{spreadsheetId}/values/{range}
   ```

3. **Update Values:**
   ```
   PUT /{spreadsheetId}/values/{range}
   ```

4. **Batch Update:**
   ```
   POST /{spreadsheetId}/values:batchUpdate
   ```

5. **Append Values:**
   ```
   POST /{spreadsheetId}/values/{range}:append
   ```

**Authentication Header:**
```
Authorization: Bearer {access_token}
```

---

## 14. Success Criteria & Acceptance

### MVP Launch Criteria

**Must Have (Blockers):**
- ✅ User can authenticate with Google
- ✅ User can connect to their Google Sheet
- ✅ User can log a complete workout (2 exercises, multiple sets)
- ✅ Data writes to Google Sheets successfully (100% success rate)
- ✅ App works offline (all core features)
- ✅ Sync queue processes when online
- ✅ No critical bugs (crashes, data loss)
- ✅ App approved by Apple App Store and Google Play Store

**Should Have (High Priority):**
- User sees previous performance when logging sets
- User receives visual confirmation when set is logged
- User can view workout history
- Settings allow unit and increment customization

**Nice to Have (Lower Priority):**
- Onboarding tutorial
- Rest timer
- Session summaries with volume calculations

### Beta Testing Criteria

**Beta Group:** 10-20 users (friends, colleagues, Reddit fitness communities)

**Test Duration:** 4 weeks

**Success Metrics:**
- 80% of beta users log 3+ workouts per week
- 90% of logged workouts sync successfully
- 0 critical bugs reported
- Average satisfaction score: 4/5

**Feedback Channels:**
- In-app feedback form
- Google Forms survey (weekly)
- Discord/Slack beta group
- 1-on-1 interviews (5 users)

---

## 15. Open Questions & Decisions Needed

**Questions for Stakeholders:**

1. **Google Sheets Structure:**
   - Should app enforce a specific sheet structure, or be flexible to parse various formats?
   - How to handle when user significantly reorganizes sheet?

2. **Data Migration:**
   - If user wants to switch from manual sheets to app, how to import historical data?
   - Provide import wizard?

3. **Multi-User Programs:**
   - If user shares sheet with training partner, how to handle concurrent edits?
   - Out of scope for MVP?

4. **Monetization:**
   - Launch as free with Pro tier, or free-only initially?
   - What features justify premium pricing?

5. **Platform Priority:**
   - Launch iOS and Android simultaneously, or one platform first?
   - Recommendation: iOS first (faster approval, easier testing), Android 2 weeks later

6. **Branding:**
   - App name ideas: "MicroFit," "QuickSet," "SheetLift," "GymFlow," "SyncStrength"
   - Icon design (barbell + spreadsheet motif?)

7. **Legal:**
   - Privacy policy and terms of service (template or custom?)
   - GDPR compliance checklist

---

## 16. Next Steps

### Immediate Actions (Next 2 Weeks)

1. **Validate PRD:**
   - Review with user (you!)
   - Incorporate feedback
   - Finalize MVP scope

2. **Technical Proof of Concept:**
   - Set up React Native project
   - Implement Google OAuth
   - Test Google Sheets API connection
   - Read/parse your actual spreadsheet
   - Validate data model (SQLite schema)

3. **Design Mockups:**
   - Wireframes → High-fidelity designs (Figma)
   - User flow diagrams
   - Design system (colors, typography, components)

4. **Project Planning:**
   - Break MVP into 2-week sprints
   - Assign tasks (if team, or personal roadmap)
   - Set up project tracking (Jira, Linear, or GitHub Projects)

5. **Development Environment:**
   - Set up CI/CD pipeline
   - Configure app signing (iOS, Android)
   - Set up beta distribution (TestFlight, Firebase App Distribution)

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-07 | Product Team | Initial PRD based on user requirements |

---

**End of PRD**

---

## Appendix F: Quick Reference - MVP User Stories

**Epic 1: Authentication & Setup**
- US-001: As a user, I want to sign in with Google so I can access my Sheets
- US-002: As a user, I want to select my workout tracking spreadsheet
- US-003: As a user, I want the app to understand my program structure

**Epic 2: Workout Logging**
- US-004: As a user, I want to start a workout session
- US-005: As a user, I want to select which training day I'm doing
- US-006: As a user, I want to select 2 exercises for this gym visit
- US-007: As a user, I want to log each set's weight and reps
- US-008: As a user, I want the timestamp auto-captured
- US-009: As a user, I want to mark a workout as complete

**Epic 3: Data Sync**
- US-010: As a user, I want my logged data to appear in my Google Sheet
- US-011: As a user, I want to see sync status (synced, pending, failed)
- US-012: As a user, I want the app to work offline
- US-013: As a user, I want offline data to sync automatically when online

**Epic 4: History & Progress**
- US-014: As a user, I want to see my previous performance for an exercise
- US-015: As a user, I want to view my workout history

**Epic 5: Settings**
- US-016: As a user, I want to choose metric (kg) or imperial (lbs) units
- US-017: As a user, I want to set my default weight increments
- US-018: As a user, I want to disconnect/reconnect Google Sheets

---

**Total Estimated MVP Development Time: 8-10 weeks (solo developer) or 6-8 weeks (2-person team)**

**Ready for development? Let's build this! 🚀**