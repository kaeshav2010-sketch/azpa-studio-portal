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

### Student Portal — Post to Students (Admin / ACO / VP / Principal + Teaching Staff)
- **Student Portal** tab in the shared administration sidebar (Admin, ACO, VP, Principal) and in **Staff Home → My Workspace** (shown **only** for Teaching Staffs; hidden and blocked with `403` for Security, Non-Teaching, Receptionist and Transport Incharge).
- **Assignments** — post homework/classwork with title, subject, due date and description to one class or **All classes**. Optionally **attach files** (up to **5 files**, **10 MB** per file, **20 MB** total per assignment; PDF, Word, PowerPoint, Excel, text/CSV/RTF/ODT, images, ZIP). Students see **Download** buttons on the assignment card and staff can download attachments back from the published list (`/api/student-portal/files/:id` proxy). Attachments are stored by Student Connect in `azpa-student-portal/data/uploads/assignment_<id>/` and removed automatically when the assignment is deleted.
- **Notices** — post **Normal** or **Important** notices to **All students** or a specific class.
- **Messages to Students** — send **one-way** messages to **One student**, a **Whole class**, or **All students** (students can only read them on Student Connect).
- **Manage Students** (only for the `admin` Administrator account) — add classes, create student accounts, move students to another class, activate/deactivate accounts, and reset student passwords.
- **Separate Student Connect app**: Students sign in at **`http://localhost:3012`** (`E:\OC\azpa-student-portal`, English-only, student-only login). Student Connect has **no staff portal**; all staff/leadership posting to students happens here inside Staff Connect.
- Posting is forwarded server-to-server from Staff Connect to Student Connect over localhost (`STUDENT_PORTAL_URL`, authenticated by `x-bridge-key` + loopback check), so **start Student Connect (`3012`) first or alongside Staff Connect (`3010`)**.

### Multilingual Interface
- A **Language selector** is added in the top-right bar (`#langSelect`) on every page (landing, login, staff workspace and administration workspace).
- Supported languages: **English** (default), **Tamil (தமிழ்)**, **Telugu (తెలుగు)**, **Kannada (ಕನ್ನಡ)** and **Malayalam (മലയാളം)** — Tamil Nadu and neighboring states.
- Implemented entirely on the client in `public/i18n.js` (loaded by `public/index.html`): translates UI labels, headings, buttons, table headers and placeholders, remembers the choice in `localStorage` (`azpa_ui_lang`), and translates dynamically loaded lists/tabs via a MutationObserver.
- Switching back to **English** restores the exact original text. Element IDs, classes, `onclick` handlers, `<select>` option values, form submissions, API calls and user-written message bodies are never modified.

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
- `STUDENT_PORTAL_URL` — internal URL of Student Connect bridge (default `http://127.0.0.1:3012`)
- `STUDENT_PORTAL_PUBLIC_URL` — URL opened by "Open Student Login Page" (default `http://localhost:3012`)
- `STUDENT_BRIDGE_KEY` — shared local bridge secret (must match Student Connect's `STUDENT_BRIDGE_KEY`)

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

## Live deployment on Render
- **Staff Connect live URL**: <https://azpa-studio-portal.onrender.com>
- **GitHub repo**: <https://github.com/kaeshav2010-sketch/azpa-studio-portal> (`main` branch, auto-deploy enabled)
- **Plan / region**: Render Free web service in Singapore, health check `/api/health`.
- Remember: on the Free plan the service sleeps after ~15 minutes idle (first visit takes ~30–60s to wake up) and runtime database/file changes reset to seeded demo data after sleep/restart/redeploy unless a persistent disk is attached.

## Deploy on Render (2 separate websites — Staff Connect + Student Connect)

Deploy **two Render Web Services** with separate public URLs. This repo includes `render.yaml` and `.node-version` (`24.20.0`, required for built-in `node:sqlite`).

### Service A — Student Connect (`E:\OC\azpa-student-portal`)
1. Put `azpa-student-portal` in its own GitHub repo (or a Render Blueprint root) and create a **Web Service**.
2. Settings: Runtime **Node**, Region **Singapore**, Build `npm install`, Start `node server.js`, Health check `/api/health`.
3. Env vars:
   - `NODE_VERSION=24.20.0`
   - `STUDENT_BRIDGE_KEY=<same-long-random-secret-as-staff-service>`
   - *(recommended, persistent disk mounted at `/var/data`)* `PORTAL_DB=/var/data/student-portal.db`
4. Deploy and copy its public URL, e.g. `https://azpa-student-portal.onrender.com`.

### Service B — Staff Connect (`E:\OC\azpa-studio-portal`, this folder)
1. Create a **Web Service** for this repo (existing service is fine).
2. Settings: Runtime **Node**, Region **Singapore**, Build `npm install`, Start `node server.js`, Health check `/api/health`.
3. Env vars:
   - `NODE_VERSION=24.20.0`
   - `STUDENT_PORTAL_URL=https://<your-student-connect-service>.onrender.com`
   - `STUDENT_PORTAL_PUBLIC_URL=https://<your-student-connect-service>.onrender.com`
   - `STUDENT_BRIDGE_KEY=<exact-same-secret-as-student-service>`
   - *(recommended, persistent disk mounted at `/var/data`)* `PORTAL_DB=/var/data/portal.db`
4. Redeploy Staff Connect after setting env vars.

### How the two sites connect
- Staff Connect posts to Student Connect server-to-server over **HTTPS** via `/api/bridge/*` using the shared `STUDENT_BRIDGE_KEY`. No localhost-only restriction (required for Render). Keep the key private and identical on both services.
- Students open the **Student Connect** URL; staff/leadership open the **Staff Connect** URL and use the **Student Portal** tab to post.

### Faster / production notes
- **Region:** use **Singapore** for both (closest to India users) — this is the biggest real latency win.
- **Cold starts (biggest “slow” on Free):** Render free services sleep when idle; the first request after idle can take ~30–60s. For a fast, always-on experience use a paid instance type (and keep both services on the same region). You can also keep them warm with an uptime ping to `/api/health`, but a paid always-on instance is the reliable fix.
- **Persistence:** without a persistent disk, SQLite data and uploaded assignment files are lost on redeploy/restart/sleep. Add a disk and set `PORTAL_DB` for both services before real use.
- **Security:** demo credentials are public by default — change Admin/ACO/VP/Principal and staff passwords after deploy.

## Documentation & Demo video note
- **v2.0 documentation & run kit**: `E:\OC\AZPA-StaffConnect-v2-Complete-Guide.pdf` (complete guide with screenshots and credentials) and `E:\OC\AZPA-StaffConnect-v2-Run-Kit` (essential run files + `README.md` with User ID/password tables, also zipped as `AZPA-StaffConnect-v2-Run-Kit.zip`).
- `E:\OC\AZPA-Studio-Project-Documentation.pdf` and `E:\OC\AZPA-Studio-Demo.mp4` (and `E:\OC\AZPA-Studio-Portable`) are the older **v1.1** deliverables, kept unchanged for reference.

## Notes
- This is a local/internal portal. No AI features are exposed to users.
- Passwords are stored as salted hashes.
- For real deployment, run behind HTTPS and change default credentials.
