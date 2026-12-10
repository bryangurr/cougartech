# Cougar Tech Repair — Work Order Mobile App

Status: ready-for-agent

## Problem Statement

The BYU Cougar Tech repair desk currently runs on handwritten paper intake forms pinned to a physical four-lane board (`Ready`, `In Progress`, `Contact Owner`, `Complete`). Because everything lives on paper at the front desk, intake information is frequently illegible or missing contact details, staff must walk to the board to answer "where is my laptop?", shift handoffs rely on deciphering another technician's handwriting, Apple repairs bottleneck invisibly behind the shop's single Apple-certified technician (`Morgan`), warranty status is checked manually, and devices routinely sit for more than three days without customer contact—breaking the shop's 48-hour follow-up rule.

## Solution

A mobile work order application built with React Native and Expo for iOS Simulator (and Expo Go), backed by local restart-safe JSON persistence (`AsyncStorage`). Technicians can log new **Work Orders** at intake, inspect all four **Lanes** on a single phone-friendly board, switch active **Technician** identity in one tap, record immutable shift-handoff **Log Entries**, track color-coded **Follow-up Timers** (`Green` < 24h, `Amber` 24–48h, `Red` > 48h) with one-tap **Customer Contact** resets, and optionally use high-value queues for **Shift Handoff**, **Assigned Technician**, **Overdue** follow-ups, and **Apple Escalation**, all accompanied by a collapsible top **Demo Caption Banner** with seed-reset support for an 8-step silent walkthrough.

## User Stories

1. As a front-desk Technician, I want to create a new Work Order capturing Customer name, phone, email, device make and model, problem description, and Warranty Status, so that intake details are structured and never lost.
2. As a front-desk Technician, I want newly created Work Orders to start in the `Ready` Lane with their Follow-up Timer initialized to the creation timestamp, so that the 48-hour follow-up clock begins immediately at drop-off.
3. As a front-desk Technician, I want a warning prompt if both Customer phone and email are blank when I tap Save—offering "Go Back" or "Save Anyway"—so that I am nudged to collect contact info without being blocked if the Customer has already left.
4. As a front-desk Technician, I want Warranty Status modeled as a two-state switch (`Under Warranty` or `Out of Warranty`), so that warranty coverage is unambiguous at intake and visible on every card.
5. As any Technician, I want all Work Orders and their Log Entries to persist across app refreshes and restarts in local storage, so that shop state is never lost when the app closes.
6. As any Technician, I want realistic seed Work Orders (including an Amber order last contacted 30 hours ago and a Red order last contacted 72 hours ago) loaded on first launch, so that overdue colors and queues are immediately visible.
7. As a Technician or presenter, I want a 1-tap Reset button on the Demo Caption Banner that restores the seed data, so that practice runs never pollute a clean demo walkthrough.
8. As any Technician, I want a four-lane board with segmented tabs (`Ready`, `In Progress`, `Contact Owner`, `Complete`) showing live card counts per Lane, so that I can see every repair stage cleanly on a phone screen.
9. As any Technician, I want each compact Work Order card on the board to display Customer name, device make and model, Warranty Status badge, Follow-up Timer pill, and (when present) Assigned Technician chip and Apple Escalation badge, so that I can assess a repair at a glance.
10. As any Technician, I want to switch the active Technician (`Alex`, `Sam`, or `Morgan`) via a 1-tap header pill switcher without logging out and back in, so that shift handoffs are fast and obvious.
11. As any Technician, I want to tap any Work Order card to open a Work Order Detail screen, so that I can inspect full intake details, logs, and controls.
12. As any Technician, I want to move any Work Order freely to any of the four Lanes—including reopening a `Complete` Work Order—using a Lane dropdown selector on Work Order Detail, so that unexpected rework or early cancellations are never blocked.
13. As any Technician, I want any active Technician to be able to move any Work Order across Lanes regardless of who last worked on it, so that shift changes never stall waiting on an absent colleague.
14. As a Technician, I want a warning prompt when moving an Amber (`24–48h`) or Red (`> 48h`) Work Order directly to `Complete`—offering "Mark Contacted & Complete" or "Complete Without Contact"—so that overdue customers are not accidentally closed out without a call.
15. As any Technician, I want an inline Edit toggle on Work Order Detail that lets me modify Customer name, phone, email, device make and model, problem description, and Warranty Status and save or cancel changes, so that intake typos can be corrected anytime.
16. As any Technician, I want to permanently delete a mistakenly created Work Order after confirming a native confirmation dialog, so that duplicate entries can be removed safely.
17. As a Technician starting a shift, I want to add timestamped Log Entries attributed to the currently active Technician on any Work Order, so that repair progress and handoff context are preserved.
18. As a Technician reading a Work Order's history, I want Log Entries displayed newest-first and kept append-only (no editing or deleting saved entries), so that the repair audit trail remains trustworthy across shifts.
19. As a shift lead, I want every active Work Order's Follow-up Timer color-coded Green (`< 24h`), Amber (`24–48h`), or Red (`> 48h`) based on elapsed time since last Customer Contact, so that aging repairs stand out immediately.
20. As any Technician, I want a 1-tap "Record Contact" button on Work Order Detail that sets `lastContactedAt` to now and appends an automatic `"Contacted customer"` Log Entry, so that resetting the Follow-up Timer also documents the outreach.
21. As any Technician, I want internal Log Entries and Lane changes to leave the Follow-up Timer untouched, so that only an actual Customer Contact resets the 48-hour clock.
22. As any Technician, I want Work Orders in the `Complete` Lane to hide their Follow-up Timer badge (showing neutral `Done`), and to resume tracking from `lastContactedAt` if reopened to an active Lane, so that completed work causes no false alarms while reopened work remains accountable.
23. As a Technician taking over a shift (Bonus #1 — Shift Handoff View), I want a pinned "Latest Handoff" card at the top of Work Order Detail highlighting the newest Log Entry, so that I see where the last Technician left off within seconds.
24. As a Technician (Bonus #2 — Assigned Technician), I want an Assigned Technician field that auto-assigns to the active Technician when an unassigned Work Order moves into `In Progress` and supports manual reassignment via a picker, so that physical device labels match the app.
25. As a shift lead (Bonus #3 — Follow-up Queue View), I want an `Overdue` filter pill above the board that lists active (non-`Complete`) Work Orders sorted most-overdue-first, so that I can work the highest-risk customer calls in priority order.
26. As a Technician (Bonus #4 — Apple Escalation), I want an "Escalate to Apple" toggle on Work Order Detail that flags the Work Order, automatically sets Assigned Technician to `Morgan` without changing its Lane, and allows any Technician to clear the flag if set by mistake, so that Apple bottlenecks are visible.
27. As `Morgan` (Bonus #4 — Apple Queue), I want an `Apple Queue` filter pill above the board showing non-`Complete` escalated Work Orders, so that I can see all pending Apple repairs in one queue.
28. As a presenter recording a silent demo, I want a collapsible top-pinned Demo Caption Banner displaying `Step 1/8` through `Step 8/8` with `Prev`, `Next`, and `Reset` controls in readable 1080p typography, so that every walkthrough step is clearly narrated on screen.

## Implementation Decisions

- **Architecture & Persistence (ADR-0001)**: Single-device React Native + Expo application storing all **Work Orders** (with embedded **Log Entries**) under one `AsyncStorage` JSON key, avoiding SQLite migrations or backend setup within a 45-minute exam budget.
- **Core Domain Model & Static Roster**:
  - Static **Technician** roster of three entries: `Alex` (non-Apple), `Sam` (non-Apple), and `Morgan` (`isAppleCertified = true`).
  - **Work Order** record holds identity, **Customer** fields (name, phone, email), device make and model, problem description, binary **Warranty Status** (`Under Warranty` | `Out of Warranty`), **Lane** (`Ready` | `In Progress` | `Contact Owner` | `Complete`), `createdAt` timestamp, `lastContactedAt` timestamp, optional `assignedTechId`, boolean `appleEscalated`, and embedded `logs` array (`LogEntry` objects with id, technician id, technician name, timestamp, note) ordered newest-first.
- **Store / State Management Module**: Central application context/provider wraps persistence hydration, seed initialization (detecting empty storage on first launch and exposing `resetSeedData`), active **Technician** state (`Alex` default), and pure state mutations (create, update fields, move Lane with auto-assign and overdue-complete checks, delete, append **Log Entry**, record **Customer Contact**, toggle **Apple Escalation**).
- **Board & Navigation Structure**: Single-stack screen layout (no bottom tab bar boilerplate):
  - Persistent top header housing the collapsible **Demo Caption Banner** (`Step 1/8`–`8/8`, `Prev`, `Next`, `Reset`), the 1-tap active **Technician** pill switcher (`Alex` | `Sam` | `Morgan`), and the `+ New Order` trigger.
  - Board Home screen with top queue filter pills (`All` | `Overdue` | `Apple Queue`). In `All` mode, renders segmented 4-lane tabs with live counts and a vertical list of compact **Work Order** cards. In `Overdue` mode, renders all non-`Complete` **Work Orders** sorted descending by elapsed time since `lastContactedAt`. In `Apple Queue` mode, renders all non-`Complete` orders with `appleEscalated === true`.
  - Intake Modal for creating a new **Work Order**, enforcing required fields (`customerName`, `deviceMakeModel`, `problemDescription`) and triggering a two-option confirmation alert when both `customerPhone` and `customerEmail` are blank.
  - Work Order Detail screen showing the pinned `Latest Handoff` card (Bonus #1), **Lane** dropdown selector (with overdue-to-`Complete` confirmation dialog when elapsed time >= 24h), **Assigned Technician** picker (Bonus #2), `Escalate to Apple` toggle (Bonus #4), 1-tap `Record Contact` action, inline `Edit` toggle (`Save` / `Cancel`), `Delete` button with native confirmation alert, and the append-only newest-first **Work Log** composer and list.
- **Follow-up Timer Calculation**: Pure selector derives elapsed hours from `(now - lastContactedAt)`: `< 24h` = Green, `24h–48h` = Amber, `> 48h` = Red. When `lane === "Complete"`, UI suppresses the color pill and displays neutral `Done` without altering `lastContactedAt`, so reopening restores the true elapsed status.
- **Seed Data Contract**: Seed initializer anchors timestamps relative to `Date.now()` at seed time (`Priya Shah` at `-30h` in `In Progress` assigned to `Alex`; `Tom Nguyen` at `-72h` in `Contact Owner` assigned to `Sam`), guaranteeing deterministic Amber and Red cards on launch and reset.

## Testing Decisions

- **Single Highest Testing Seam**: All automated verification targets **one seam at the App Root UI boundary** (mounting the root application component with an in-memory `AsyncStorage` mock and a controllable clock for `now`). Tests drive the app exclusively through user-visible interactions (tapping buttons, filling inputs, selecting dropdown options, confirming alerts, and reading rendered text/badges) rather than testing internal hooks, reducers, or helper modules in isolation.
- **What Makes a Good Test Here**:
  - Verifies externally observable behavior across the full user journey: intake validation with the missing-contact warning override, seed state rendering (`Amber` at 30h and `Red` at 72h), free-form **Lane** transitions via the Detail dropdown, overdue-to-`Complete` confirmation branches, 1-tap `Record Contact` timer reset + automatic **Log Entry**, `Complete` badge suppression and reopen resumption, newest-first append-only **Log Entries** across `Alex` and `Sam`, **Apple Escalation** auto-assigning `Morgan` and populating `Apple Queue`, inline editing, hard delete confirmation, `Reset` restoring seed data, and state surviving full unmount/remount against the mocked `AsyncStorage`.
  - Asserts zero internal implementation details (no checking internal component state, storage key structure, or private helper signatures).
- **Prior Art**: Greenfield repository with no existing source code or test suite yet; the App Root UI integration suite establishes the project's testing pattern.

## Out of Scope

- **Swipe or drag cards between lanes** (Tier 2): Deferred to post-Bonus stretch only if spare time remains after Bonus #1–#4, due to gesture complexity with segmented tabs and lower points-per-minute return.
- **Login and role-based access control** (Tier 3): Replaced by the 1-tap header **Technician** switcher so demo transitions stay frictionless.
- **Search and filter** (Tier 3): Omitted for a 3–5 order demo board.
- **Local push notifications** (Tier 3): Omitted due to native permission boilerplate and low visibility in a short silent recording.
- **Customer SMS / email mock** (Tier 3): Replaced by 1-tap `Record Contact` + automatic **Log Entry**.
- **Camera / QR label scan** (Tier 3): Omitted due to simulator camera friction.
- **Simple metrics** (Tier 3): Omitted to keep the board uncluttered.
- **Shipped installable build (`TestFlight` / Expo share link / APK)** (+3 bonus): Omitted from the 45-minute build scope (`eas` CLI is not installed) in favor of reliable iOS Simulator recording.

## Further Notes

- **Build Budget Alignment**: Core `In` scope (`Seed/Banner` + `R1`–`R6`) fits in **34 / 35 min**; planned `Bonus` items #1–#4 add **8 min** (**42 / 45 min total**) and earn the full `+6` extra-feature bonus cap while covering every step of the 8-step demo script.
- **Glossary & ADR Discipline**: All implementation work and tests must use the canonical terms in `GLOSSARY.md` (`Work Order`, `Customer`, `Technician`, `Log Entry`, `Warranty Status`, `Lane`, `Customer Contact`, `Follow-up Timer`, `Assigned Technician`, `Apple Escalation`) and respect `docs/adr/0001-expo-asyncstorage-persistence.md`.
