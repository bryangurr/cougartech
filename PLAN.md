# Cougar Tech Repair — Work Order Mobile App Plan

_Canonical domain terms are defined in [GLOSSARY.md](./GLOSSARY.md). Architectural trade-offs are recorded in [docs/adr/0001-expo-asyncstorage-persistence.md](./docs/adr/0001-expo-asyncstorage-persistence.md)._

---

## Problem

The BYU Cougar Tech repair desk tracks every device intake on handwritten paper forms pinned to a physical four-lane board (`Ready`, `In Progress`, `Contact Owner`, `Complete`). Technicians hand off repairs across shifts by deciphering handwritten notes, Apple-certified repairs wait invisibly in line for the shop's single Apple technician (`Morgan`), front-desk staff cannot answer "where is my laptop?" without walking to the board, and devices routinely sit for 3+ days without customer contact—violating the shop's 48-hour follow-up rule. We are building a single-device mobile app (plus a clean 8-step silent demo walkthrough) that digitizes intake, the four-lane board, immutable shift-handoff logs, and color-coded follow-up timers.

---

## Stack & Persistence

- **Mobile stack**: **React Native + Expo** running on the **iOS Simulator** (with Expo Go compatibility). Chosen because Node 22, Expo CLI, and Xcode/iOS Simulator are already installed locally, giving fast UI iteration and zero native build friction within a 45-minute build window.
- **Persistence**: **Local single-key JSON store via `@react-native-async-storage/async-storage`**. All **Work Orders** (with embedded **Log Entries**) serialize to one storage key (`@cougar_tech/work_orders_v1`) and survive app refreshes and restarts. Seed reset is a single overwrite of that key. See [ADR 0001](./docs/adr/0001-expo-asyncstorage-persistence.md).

---

## Data Model

Embedded document model with a static **Technician** roster (`Alex`, `Sam`, `Morgan`) and `WorkOrder` records storing `LogEntry[]` directly on each order.

```
Technician (static list)
 ├── id: "alex" | "sam" | "morgan"
 ├── name: "Alex" | "Sam" | "Morgan"
 └── isAppleCertified: boolean  (true only for Morgan)

WorkOrder (persisted array in AsyncStorage)
 ├── id: string (UUID / timestamp id)
 ├── customerName: string            [required]
 ├── customerPhone: string           [optional*; warn if both phone & email empty]
 ├── customerEmail: string           [optional*; warn if both phone & email empty]
 ├── deviceMakeModel: string         [required, e.g. 'MacBook Pro 14"']
 ├── problemDescription: string      [required]
 ├── warrantyStatus: "Under Warranty" | "Out of Warranty"   [binary switch]
 ├── lane: "Ready" | "In Progress" | "Contact Owner" | "Complete"
 ├── createdAt: ISO8601 string
 ├── lastContactedAt: ISO8601 string [initialized to createdAt at intake]
 ├── assignedTechId: string | null   [Bonus #2; auto-set on In Progress / Apple Escalation]
 ├── appleEscalated: boolean         [Bonus #4; default false]
 └── logs: LogEntry[]                [embedded, ordered newest-first]

LogEntry (embedded inside WorkOrder.logs)
 ├── id: string
 ├── technicianId: string
 ├── technicianName: string
 ├── timestamp: ISO8601 string
 └── note: string
```

### Seed Data (loaded on first launch or via `Reset Seed`)

1. **Priya Shah** — `HP Pavilion 15` (`Out of Warranty`), problem: `RAM upgrade to 16 GB`, lane: `In Progress`, `assignedTechId: "alex"`, `lastContactedAt`: **30 hours ago** (**Amber** `24–48h`), 1 seed log entry by Alex.
2. **Tom Nguyen** — `Dell XPS 13` (`Out of Warranty`), problem: `Windows won't boot`, lane: `Contact Owner`, `assignedTechId: "sam"`, `lastContactedAt`: **72 hours (3 days) ago** (**Red** `>48h`), 1 seed log entry by Sam.
3. **Demo Intake Customer (created live in Step 1)**: `Jane Doe`, `(801) 555-0142`, `jane.doe@example.com`, `MacBook Pro 14"`, `cracked screen`, `Under Warranty`.

---

## Screens & User Flows

Single-stack phone layout with a persistent top header and **Demo Caption Banner**, plus **3 focused views**:

1. **Global Header & Demo Caption Banner (always visible)**:
   - **Demo Caption Banner** (top-pinned, collapsible): Displays current step (`Step 1/8`–`8/8`), large readable caption text for 1080p recording, `Prev` / `Next` buttons, and a small `Reset` button to restore seed data cleanly before recording.
   - **Active Technician Switcher**: 1-tap pill switcher (`Alex` | `Sam` | `Morgan`) so Demo Steps 3, 4, and 5 switch active **Technician** immediately without a login screen.
   - **"+ New Order" button**: Launches the Intake Modal.
2. **Board Home (Main Screen — R2 + Bonus Queues)**:
   - **Queue Filter Pills**: `All` (default 4-lane board) · `Overdue` (Bonus #3: Follow-up Queue sorted most-overdue-first across active lanes) · `Apple Queue` (Bonus #4: `appleEscalated === true` and `lane !== "Complete"`).
   - **Segmented 4-Lane Tabs** (shown in `All` mode): `Ready (n)` · `In Progress (n)` · `Contact Owner (n)` · `Complete (n)` showing a clean vertical list of compact cards.
   - **Compact Card**: Displays `customerName`, `deviceMakeModel`, `Warranty Status` badge, `Follow-up Timer` pill (e.g. `72h · RED`, hidden in `Complete`), plus `Assigned Technician` chip and `Apple` badge when set.
3. **Create Work Order Modal (R1)**:
   - Inputs: Customer Name, Phone, Email, Device Make & Model, Problem Description, Binary `Under Warranty` switch.
   - Saves to `Ready` lane with `createdAt = now`, `lastContactedAt = now` (Green), empty `logs`, and persists to `AsyncStorage`.
4. **Work Order Detail Screen (R3, R4, R5, R6 + Bonuses #1, #2, #4)**:
   - **Top Banner (Bonus #1 — Shift Handoff View)**: Pinned `"Latest Handoff"` card highlighting the newest **Log Entry** (`technicianName`, relative/formatted timestamp, `note`) so the incoming technician immediately sees where the last person left off.
   - **Controls**:
     - **Lane Dropdown Selector** (R3): Change lane to any of the 4 lanes.
     - **Assigned Technician Picker** (Bonus #2): Shows current owner; editable manually.
     - **Escalate to Apple Toggle** (Bonus #4): Toggles `appleEscalated`; enabling auto-assigns `Morgan`.
     - **1-Tap "Record Contact" Button** (R6): Resets `lastContactedAt = now` and appends `"Contacted customer"` **Log Entry**.
     - **Inline "Edit" Toggle** (R3): Switches Customer/Device/Problem/Warranty fields into editable inputs with `Save` / `Cancel`.
     - **Delete Button** (R4): Native confirmation dialog for permanent hard delete.
   - **Work Log Section** (R5): Quick text input + `Add Note` button (attributed to active Technician) above the **newest-first, append-only** list of `LogEntry` items.

### End-to-End Demo Journey (Steps 1–8)

1. Tap `+ New Order` → enter Jane Doe (`MacBook Pro 14"`, `cracked screen`, `Under Warranty`) → Save.
2. View Jane's card in the `Ready` tab (Green timer `<24h`).
3. Switch header pill to `Alex` → open Jane's card → change Lane dropdown to `In Progress` (auto-assigns `Alex`) → add diagnostic **Log Entry**.
4. Switch header pill to `Sam` → open Jane's card → read `"Latest Handoff"` card → add shift-handoff **Log Entry**.
5. Toggle `Escalate to Apple` (auto-assigns `Morgan`, stays in `In Progress`) → switch to `Morgan` and show `Apple Queue` pill.
6. Tap `Overdue` filter pill (and/or `Contact Owner` lane) → show Tom Nguyen (`72h · RED`) and Priya Shah (`30h · AMBER`).
7. Open Jane's order → change Lane to `Contact Owner` → tap `Record Contact` (resets timer to `0m · GREEN`, logs `"Contacted customer"`) → change Lane to `Complete` (timer badge hides).
8. Tap `Edit` on an order, update a field and save → tap `Delete` on a test/duplicate order and confirm removal.

---

## Lane & Timer Rules

### Lane Rules

- **Free-form transitions**: Any **Work Order** may be moved to any of the four **Lanes** (`Ready`, `In Progress`, `Contact Owner`, `Complete`), including reopening a `Complete` order back to an active lane.
- **Universal technician permission**: Any active **Technician** (`Alex`, `Sam`, `Morgan`) can move any **Work Order** freely across lanes without ownership locks.
- **Auto-assignment side effect (Bonus #2)**: Moving an unassigned **Work Order** (`assignedTechId === null`) into `In Progress` automatically assigns the currently active **Technician**; if already assigned, ownership remains until manually reassigned (or escalated to Apple).
- **Overdue-completion safeguard**: Moving an order with an Amber (`24–48h`) or Red (`>48h`) timer directly to `Complete` triggers a confirmation prompt offering **`Mark Contacted & Complete`** (records contact + completes) or **`Complete Without Contact`** (skips contact).

### Follow-up Timer Rules

- **What starts the timer**: Starts immediately at intake (`lastContactedAt = createdAt`), assuming front-desk drop-off is the initial customer contact (`< 24h`, **Green**).
- **Color thresholds**:
  - **Green**: `< 24 hours` since `lastContactedAt`
  - **Amber**: `24 – 48 hours` since `lastContactedAt`
  - **Red**: `> 48 hours` since `lastContactedAt`
- **What resets the timer**: **ONLY** the explicit 1-tap **`Record Contact`** action resets `lastContactedAt = now` (which also appends an automatic `"Contacted customer"` **Log Entry**). Adding diagnostic notes or changing lanes does **not** reset the timer.
- **Behavior in `Complete`**: Moving to `Complete` hides/clears the timer badge (displays neutral `Done`). If reopened from `Complete` back to an active lane, tracking resumes from `lastContactedAt` (so stale orders immediately display Amber/Red as appropriate).

---

## Decisions & Edge Cases

Hidden requirements surfaced during grilling and resolved explicitly:

1. **Missing contact info at intake (`phone and/or email`)**: If neither phone nor email is entered when tapping Save, show a warning (`"No phone or email entered. Continue only if customer has already left."`) with `Go Back` and `Save Anyway` so walk-in emergencies never get blocked while desk staff are nudged to capture contact info.
2. **Warranty ambiguity**: Modeled as a strict two-state binary switch (`Under Warranty` / `Out of Warranty`) rather than a 3-state picker, keeping intake fast and matching the brief's warranty-billing check.
3. **Delete vs. Archive (R4)**: Implemented as permanent hard delete guarded by a native confirmation dialog (`"Delete this work order?"`) to avoid accidental taps without adding Archive screen clutter.
4. **Free-form vs. Sequential Lanes**: Allowed free-form movement between all 4 lanes (including reopening `Complete`) so pickup failures or early cancellations don't hit dead ends.
5. **Overdue order moved straight to `Complete`**: Prompts with `Mark Contacted & Complete` vs `Complete Without Contact` instead of silently ignoring an overdue >48h timer or hard-blocking completion.
6. **Timer start, reset, and `Complete` lifecycle**: Timer starts at intake (`createdAt`), resets *only* on explicit `Record Contact` (never on internal log notes or lane moves), hides while in `Complete`, and resumes from `lastContactedAt` if reopened.
7. **Work Log ordering & immutability**: **Log Entries** render newest-first and are append-only (no editing or deleting saved entries) to preserve a clean shift-handoff audit trail.
8. **Apple Escalation side effects & clearing**: Escalating sets `appleEscalated = true` and auto-assigns `Morgan` while leaving the current `Lane` unchanged; any technician may toggle it off if flagged by mistake, and `Apple Queue` hides `Complete` orders.
9. **Demo Caption Banner & clean reset**: Top-pinned collapsible banner with `Step 1/8`–`8/8`, `Next`/`Prev`, and a 1-tap `Reset` button so practice runs never pollute the recorded 8-step video.

---

## Scope

### In (Required — 34 / 35 min cap)

Every item here is Required (`R1`–`R6`) or mandatory demo scaffolding, shrunk to fit under 35 minutes of the 45-minute build:

| Item | Tier & Reason | Est. Min |
| :--- | :--- | :---: |
| Expo project setup + `AsyncStorage` JSON persistence | Core infrastructure | 5 min |
| Seed data (Priya 30h amber, Tom 72h red) + Top Demo Caption Banner w/ Reset | Required first step | 4 min |
| Data model + **R2** 4-lane segmented Board + Compact cards + Header Tech switcher | **R2** (10 pts) | 7 min |
| **R1** Create Work Order modal (missing-contact warning override, binary warranty) | **R1** (8 pts) | 5 min |
| **R3 / R4** Work Order Detail (Lane dropdown, Inline Edit, Overdue-Complete prompt, Delete confirm) | **R3** (8 pts) + **R4** (4 pts) | 6 min |
| **R5** Technician Work Log (newest-first, append-only entries w/ tech + timestamp) | **R5** (8 pts) | 3 min |
| **R6** Follow-up Timer (Green/Amber/Red pills, Complete hide/resume, 1-tap `Record Contact` + auto log) | **R6** (7 pts) | 4 min |
| **Total In** | | **34 min** |

### Bonus (Ordered by Points per Minute — 8 min planned for #1–#4 = 42 / 45 min total)

Rubric caps extra features at **+6 pts (3 features)**; building #1–#4 hits the full +6 cap and covers Demo Step 5:

| Priority | Feature | Tier | Pts / Min | Est. Min |
| :---: | :--- | :--- | :---: | :---: |
| 1 | **Shift handoff view** (pinned `"Latest Handoff"` card at top of Detail) | Tier 2 (+2) | 2.00 | 1 min |
| 2 | **Assigned technician** (card chip, auto-assign on `In Progress`, manual reassign) | Tier 2 (+2) | 1.00 | 2 min |
| 3 | **Follow-up queue view** (`Overdue` filter pill sorting active orders most-overdue-first) | Tier 2 (+2) | 1.00 | 2 min |
| 4 | **Apple escalation** (`Escalate to Apple` toggle → `Morgan` + `Apple Queue` pill; Step 5) | Tier 2 (+2) | 0.67 | 3 min |
| 5 (Stretch) | **Swipe or drag card between lanes** (only if spare time remains before 8:45) | Tier 2 (+2) | 0.33 | 6 min |

### Explicitly Out

- **Login & roles** (Tier 3): Replaced by 1-tap Header Tech Switcher; login flows slow down a 3–5 min demo.
- **Search & filter** (Tier 3): Unnecessary with ~3–5 work orders in the demo board.
- **Local push notifications** (Tier 3): Adds native permission boilerplate with weak visibility in a short screen recording.
- **Customer SMS / email mock** (Tier 3): Replaced by 1-tap `Record Contact` + automatic log entry.
- **Camera / QR label scan** (Tier 3): High native permission/simulator friction in a 45-min build.
- **Simple metrics** (Tier 3): Extra UI clutter not covered by the 8-step demo script.
- **Shipped build (`TestFlight` / Expo link / APK)** (+3 bonus): `eas` CLI is not installed; prioritizing local iOS Simulator recording and reliable demo completion first.

---

## Build Order

Do not start any **Bonus** item until **Steps 1–7 (all In items)** work end-to-end in the iOS Simulator:

1. **Expo + `AsyncStorage` setup** (`5 min`) — Scaffold Expo TypeScript app, install `@react-native-async-storage/async-storage`, create storage load/save helpers.
2. **Seed data + Demo Caption Banner** (`4 min`) — Seed Priya (30h amber) and Tom (72h red), add collapsible top-pinned caption banner with Steps 1–8, `Prev`/`Next`, and `Reset` button.
3. **Data model + R2 4-lane Board + Header Tech Switcher** (`7 min`) — React state/context backed by AsyncStorage, `Alex`/`Sam`/`Morgan` header pills, segmented 4-lane tabs with counts, compact cards.
4. **R1 Create Work Order modal** (`5 min`) — Intake form with required-field checks, missing-contact warning override, and binary Warranty Status switch.
5. **R3 / R4 Work Order Detail, Lane Dropdown, Inline Edit, Delete** (`6 min`) — Detail view, Lane dropdown selector, Overdue-Complete prompt, Inline Edit toggle, Delete confirmation dialog.
6. **R5 Technician Work Log** (`3 min`) — Append-only newest-first log list + `Add Note` input tagged with active Technician.
7. **R6 Follow-up Timer + 1-Tap `Record Contact`** (`4 min`) — Green/Amber/Red badge math, `Complete` hide/reopen resume behavior, and 1-tap `Record Contact` resetting timer + appending log.
8. **Bonus items in pts/min order** (`8 min` for #1–#4; stop at 8:45 to record):
   - 8a. Shift handoff `"Latest Handoff"` card (`1 min`)
   - 8b. Assigned technician field/chip/auto-assign (`2 min`)
   - 8c. Follow-up queue `Overdue` filter pill (`2 min`)
   - 8d. Apple escalation toggle + `Apple Queue` pill (`3 min`)
   - 8e. *(Stretch only if spare time)* Swipe/drag cards between lanes (`6 min`)

---

## Deviations

- **Follow-up Timer pill labels**: Removed `· GREEN` / `· AMBER` / `· RED` text suffixes from Follow-up Timer pills (displaying duration only, e.g. `30h`, `72h`, `0m`) per user preference for a cleaner visual pill relying on color coding alone.
- **4-tab bottom navigation (`Board`, `Follow-ups`, `Apple Queue`, `Technician`)**: Replaced the header technician pill switcher and top `All | Overdue | Apple Queue` filter pills with a native SwiftUI `TabView` bottom navigation bar (`@expo/ui/swift-ui`) aligned with `GLOSSARY.md` (`Board` for the 4-lane view, `Follow-ups` for the overdue queue, `Apple Queue` for active Apple escalations, and `Technician` to switch between `Alex`, `Sam`, and `Morgan`), keeping an `Active Tech` indicator in the header.
- **Work Order Detail 3 collapsible sections**: Grouped the Work Order Detail screen into 3 collapsible sections (`Description & Work Log` including device/warranty, `Status` combining Lane, Follow-up Timer, Assigned Technician, and Apple Escalation, and `Customer Info`) to declutter the card view.
