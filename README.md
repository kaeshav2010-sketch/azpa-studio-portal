# AZPA Studio — Staff Connect Portal

A role-based staff portal for **AZPA Studio** with fixed staff profiles, cross-department messaging with task assignment, admin-managed primary timetables, and same-day substitution planning.

## Profiles (fixed — 5 profiles)
- Security
- Teaching Staffs
- Non-Teaching Staffs
- Receptionists
- Transport Incharge

Profiles are fixed and cannot be created or renamed from the app.
The **Administration section** is shared by **Admin, ACO (Academic Coordinator), VP (Vice Principal), and Principal** — all four sign in through **Admin / ACO / VP / Principal Login** and use the same admin workspace.

## What it does

### Cross-department Messaging + Task Assignment (all users)
- **Message anyone in any department**: staff from any profile and leadership (Admin / ACO / VP / Principal) can search and message any other person directly.
- **Built into Messaging — Assign Task column** (right-hand column inside Messages):
  - Pick a person, enter task title, details, due date and priority, and click **Assign Task**.
  - Tasks are also shown as live cards inside the chat thread (optional checkbox).
  - Track tasks by **with selected person / assigned to me / assigned by me / open / done**.
  - Assignees can **Start** and **Mark done**; creators can **Reopen**.
- Live delivery via SSE (`/api/events`, `event: update`) plus gentle polling fallback and unread badges.

### Teacher Timetable (front page for Teaching Staffs)
- Teachers land directly on **My Timetable** after login (timetable tab is hidden for non-teaching profiles).
- Shows their **admin-assigned primary timetable** (weekly Mon–Sat grid + selected day's schedule).
- **Merged day view**: shows regular classes alongside substitution cover (`Covered by ...` when absent, `SUBSTITUTION — Covering for ...` when assigned to cover for another teacher).
- Date picker to view any date; substitutes can click **Mark substitution done** for classes assigned to them.

### Admin Primary Timetable Assignment
- **Primary Timetable** tab: edit an 8-period × Mon–Sat grid (Class, Subject, optional Room) for each active teacher in *Teaching Staffs*.
- **Copy** a timetable from another teacher into the editor before saving.
- Click **Save Primary Timetable** to publish to that teacher's front page immediately.

### Absence & Same-Day Substitution
- **Absence & Substitution** tab (Admin / ACO / VP / Principal):
  - Mark a teacher **Absent** (or **Present** again) for a selected date. Marking present cancels active assigned cover for that teacher/date.
  - **Substitution Planner — Remaining Slots of the Day**:
    - Default range **Remaining slots (by time)** selects today's remaining ("left of") periods whose end time is after the current time.
    - Override with **All slots of the day** or **From Period 1..8** to include earlier slots or plan after school hours.
    - Only teachers **free** in that period (no regular class, not marked absent, no other active substitution) are offered as candidates; **Auto-pick Free Teachers** fills open slots automatically.
    - Conflicts are rejected atomically by the server (busy/absent/already-substituting teachers cannot be double-booked).
  - Track status in the summary table: **Assigned → Done**, **Cancel**, or **Reopen**.

### Leadership — Admin, ACO, VP, Principal
- **ACO / VP / Principal** tab inside the shared administration section:
  - Office cards for **Admin Office**, **ACO Office**, **VP Office**, **Principal Office** with role-focused shortcuts.
  - **Post Office Notice**: publish notices labeled with the office name (`Admin Office`, `ACO Office`, `VP Office`, `Principal Office`) to all profiles or one profile.
  - **Leadership Accounts**: create additional accounts with roles `admin`, `aco`, `vp`, `principal`, reset passwords, change roles, activate/deactivate.

### Staff Management & Existing Modules
- **Manage Staff**: create accounts (name, fixed profile, User ID, password), edit name/User ID, reset password, activate/deactivate. Registered names appear in that profile's login dropdown.
- **Primary Duties**: admin can add, edit, reorder (sort order), enable/disable, or delete primary duties per fixed profile. Staff view duties and tick **Today's Checklist** with a daily progress bar.
- **Announcements**: general admin notices plus labeled leadership office notices; show/hide/delete.
- **Notes to Admin / Staff Notes**: staff send notes/issues to admin and track open/resolved status; leadership reviews and resolves them.
- **My Profile**: staff view their assigned name, User ID and profile.

> **Removed**: The legacy Dispatch / Requests module has been completely removed (UI tabs, `/api/requests*` endpoints, and legacy `requests` / `request_events` tables dropped automatically on startup). Person-to-person coordination now happens in **Messages** with the built-in **Assign Task** column.

## Run
Requirements: Node.js v22.5+ (uses built-in `node:sqlite`; tested on Node 24).

```powershell
cd E:\OC\azpa-studio-portal
npm start
```

Open: http://localhost:3010

For auto-restart during development:
```powershell
npm run dev
```

Optional environment variables:
- `PORT` — HTTP port (default `3010`)
- `PORTAL_DB` — path to SQLite database file (default `data/portal.db`)

## Logins

### Administration section (Admin / ACO / VP / Principal)
All four accounts below share full access to the administration section:

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| ACO (Academic Coordinator) | `aco` | `aco123` |
| VP (Vice Principal) | `vp` | `vp123` |
| Principal | `principal` | `principal123` |

### Demo staff accounts (seeded on first run)
Select your name from the dropdown on your profile's login page, then enter User ID and password:

| Profile | Name | User ID | Password | Landing tab |
|---|---|---|---|---|
| Security | Ramesh Kumar | `SEC001` | `sec123` | Primary Duties |
| Teaching Staffs | Anita Sharma | `TCH001` | `teach123` | **My Timetable** (front page) |
| Teaching Staffs (added on upgrade) | Meera Nair | `TCH002` | `teach123` | **My Timetable** (front page) |
| Non-Teaching Staffs | Vikram Singh | `NTS001` | `nts123` | Primary Duties |
| Receptionists | Priya Das | `REC001` | `rec123` | Primary Duties |
| Transport Incharge (added on upgrade) | Imran Khan | `TRN001` | `trans123` | Primary Duties |

### Change admin password
```powershell
cd E:\OC\azpa-studio-portal
node tools/reset-admin-password.js "YourNewStrongPassword" admin
```
(Or use **ACO / VP / Principal → Leadership Accounts → Reset password** in the UI.)

### Back up or reset data
- Database file: `data/portal.db` (SQLite WAL mode).
- For a clean backup, stop the server first and copy `data/portal.db` (or use SQLite `VACUUM INTO`).
- Upgrading an existing v1.1 database is automatic: new tables (`messages`, `tasks`, `timetable_periods`, `timetable_slots`, `teacher_absences`, `substitutions`, `portal_meta`) and columns (`admins.role`, `admins.active`, `announcements.office`) are added on startup, leadership/transport/demo seeds are applied idempotently, initial teacher timetables are seeded once, and legacy `requests` / `request_events` tables are dropped.
- To reset to fresh demo data, stop the server, delete `data/portal.db`, and start again.

## Deploy on Render
This repo includes `render.yaml` (Render Blueprint) and `.node-version` (`24.20.0`, required for built-in `node:sqlite`). Render sets `PORT` automatically, and the server binds to `0.0.0.0`. Health check endpoint: `GET /api/health`.

- **Blueprint deploy (Free plan)**:
  1. Push this folder to GitHub (`.gitignore` excludes `data/*.db*` so local databases are never committed).
  2. In Render Dashboard, click **New + → Blueprint** and select this repository (or open `https://render.com/deploy?repo=https://github.com/<user>/<repo>`).
  3. Click **Apply**. Render runs `npm install` (there are no external npm dependencies) and starts `node server.js`.
- **Important — Free plan data persistence**: Render Free web services sleep after 15 minutes idle and use an **ephemeral filesystem**. On the Free plan, any data added at runtime (new staff accounts, messages, tasks, timetable edits, absences/substitutions) is **reset to the seeded demo data whenever the service sleeps, restarts, or redeploys**.
- **Persistent database on a paid plan**: switch the service plan to **Starter** (or higher), add a **Persistent Disk** mounted at `/var/data`, and set environment variable `PORTAL_DB=/var/data/portal.db` in Render Dashboard. `server.js` creates the directory automatically and keeps `data/portal.db` on the mounted disk permanently.
- **Public URL security note**: the portal uses demo credentials out of the box for easy testing. On a public `.onrender.com` URL, change the Admin/ACO/VP/Principal passwords (via **ACO / VP / Principal → Leadership Accounts → Reset password**) and staff passwords (**Manage Staff → Reset password**) if you do not want anyone with the link to sign in.

## Documentation & Demo video note
- `E:\OC\AZPA-Studio-Project-Documentation.pdf` and `E:\OC\AZPA-Studio-Demo.mp4` (and the v1.1 `E:\OC\AZPA-Studio-Portable` package) were produced for **v1.1** (when Dispatch/Requests was still part of the app) and have **not** been regenerated for this update. This README reflects the current portal behavior.

## Notes
- This is a local/internal portal. No AI features are exposed to users.
- Passwords are stored as salted hashes.
- For real deployment, run behind HTTPS and change default credentials.
