const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');
const { URL } = require('url');

const PORT = process.env.PORT || 3010;
const DB_PATH = process.env.PORTAL_DB || path.join(__dirname, 'data', 'portal.db');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const PUBLIC_DIR = path.join(__dirname, 'public');

fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
fs.mkdirSync(PUBLIC_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
CREATE TABLE IF NOT EXISTS profiles (
  key TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);
CREATE TABLE IF NOT EXISTS staff_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  user_id TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  profile_key TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  FOREIGN KEY(profile_key) REFERENCES profiles(key)
);
CREATE TABLE IF NOT EXISTS duties (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  FOREIGN KEY(profile_key) REFERENCES profiles(key)
);
CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  profile_key TEXT DEFAULT '', -- '' means all profiles
  priority TEXT NOT NULL DEFAULT 'normal',
  active INTEGER NOT NULL DEFAULT 1,
  created_by TEXT DEFAULT 'Admin',
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);
CREATE TABLE IF NOT EXISTS duty_checks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  staff_user_id INTEGER NOT NULL,
  duty_id INTEGER NOT NULL,
  check_date TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  UNIQUE(staff_user_id, duty_id, check_date),
  FOREIGN KEY(staff_user_id) REFERENCES staff_users(id),
  FOREIGN KEY(duty_id) REFERENCES duties(id)
);
CREATE TABLE IF NOT EXISTS staff_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  staff_user_id INTEGER NOT NULL,
  profile_key TEXT NOT NULL,
  note TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  resolved_at TEXT,
  FOREIGN KEY(staff_user_id) REFERENCES staff_users(id),
  FOREIGN KEY(profile_key) REFERENCES profiles(key)
);
CREATE TABLE IF NOT EXISTS portal_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  from_kind TEXT NOT NULL,
  from_id INTEGER NOT NULL,
  from_name TEXT NOT NULL,
  from_dept TEXT NOT NULL DEFAULT '',
  to_kind TEXT NOT NULL,
  to_id INTEGER NOT NULL,
  to_name TEXT NOT NULL,
  to_dept TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  task_id INTEGER,
  read_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);
CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  details TEXT DEFAULT '',
  due_date TEXT DEFAULT '',
  priority TEXT NOT NULL DEFAULT 'normal',
  status TEXT NOT NULL DEFAULT 'open',
  created_by_kind TEXT NOT NULL,
  created_by_id INTEGER NOT NULL,
  created_by_name TEXT NOT NULL,
  assigned_to_kind TEXT NOT NULL,
  assigned_to_id INTEGER NOT NULL,
  assigned_to_name TEXT NOT NULL DEFAULT '',
  assigned_to_dept TEXT NOT NULL DEFAULT '',
  message_id INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  completed_at TEXT
);
CREATE TABLE IF NOT EXISTS timetable_periods (
  period_no INTEGER PRIMARY KEY,
  label TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS timetable_slots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  teacher_id INTEGER NOT NULL,
  day TEXT NOT NULL,
  period_no INTEGER NOT NULL,
  class_name TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  room TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  UNIQUE(teacher_id, day, period_no),
  FOREIGN KEY(teacher_id) REFERENCES staff_users(id)
);
CREATE TABLE IF NOT EXISTS teacher_absences (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  absence_date TEXT NOT NULL,
  teacher_id INTEGER NOT NULL,
  note TEXT DEFAULT '',
  marked_by TEXT DEFAULT 'Admin',
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  UNIQUE(absence_date, teacher_id),
  FOREIGN KEY(teacher_id) REFERENCES staff_users(id)
);
CREATE TABLE IF NOT EXISTS substitutions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sub_date TEXT NOT NULL,
  period_no INTEGER NOT NULL,
  absent_teacher_id INTEGER NOT NULL,
  substitute_teacher_id INTEGER NOT NULL,
  class_name TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  room TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'assigned',
  assigned_by TEXT NOT NULL DEFAULT 'Admin',
  note TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  completed_at TEXT,
  UNIQUE(sub_date, period_no, absent_teacher_id)
);
`);
// Dispatch / requests removed: drop legacy tables cleanly on boot
db.exec('DROP TABLE IF EXISTS request_events; DROP TABLE IF EXISTS requests;');

function ensureColumn(table, col, defSql) {
  try { db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${defSql}`); } catch (e) { /* already exists */ }
}
ensureColumn('admins', 'role', "TEXT NOT NULL DEFAULT 'admin'");
ensureColumn('admins', 'active', "INTEGER NOT NULL DEFAULT 1");
ensureColumn('announcements', 'office', "TEXT DEFAULT ''");

const PROFILES = [
  ['security', 'Security', 1],
  ['teaching', 'Teaching Staffs', 2],
  ['non_teaching', 'Non-Teaching Staffs', 3],
  ['receptionist', 'Receptionists', 4],
  ['transport', 'Transport Incharge', 5]
];

const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DEFAULT_PERIODS = [
  [1, 'Period 1', '08:30', '09:15'],
  [2, 'Period 2', '09:15', '10:00'],
  [3, 'Period 3', '10:15', '11:00'],
  [4, 'Period 4', '11:00', '11:45'],
  [5, 'Period 5', '11:45', '12:30'],
  [6, 'Period 6', '13:15', '14:00'],
  [7, 'Period 7', '14:00', '14:45'],
  [8, 'Period 8', '14:45', '15:30']
];

const DEFAULT_DUTIES = {
  security: [
    ['Gate entry/exit register', 'Record every entry and exit of students, staff, visitors, and vehicles with time and purpose.'],
    ['Visitor ID verification', 'Verify identity, issue visitor pass, and inform the concerned staff before allowing entry.'],
    ['Campus patrol & safety rounds', 'Conduct regular patrols across blocks, gates, parking, and sensitive areas.'],
    ['Incident & CCTV reporting', 'Report unusual activity, safety risks, or incidents immediately to administration with a log.'],
    ['Emergency and drill support', 'Assist during fire drills, medical emergencies, and evacuation by guiding people safely.']
  ],
  teaching: [
    ['Lesson planning & class delivery', 'Prepare lessons and deliver classes as per timetable and curriculum plan.'],
    ['Attendance & student records', 'Mark attendance and maintain accurate academic/student records.'],
    ['Assignments, tests & evaluation', 'Assign work, conduct assessments, and evaluate student progress on time.'],
    ['Student mentoring & support', 'Guide students on academics, behavior, and classroom discipline.'],
    ['Parent and staff coordination', 'Communicate student progress and coordinate with coordinators/administration.']
  ],
  non_teaching: [
    ['Office and file support', 'Maintain files, records, and documents needed for daily school administration.'],
    ['Supplies and inventory handling', 'Track stock, issue supplies, and report low inventory to admin.'],
    ['Facility and maintenance coordination', 'Report and coordinate repairs, cleanliness, and classroom readiness.'],
    ['Staff and student assistance', 'Support teachers/front desk with routine operational tasks as assigned.'],
    ['Daily log updates', 'Keep clear records of completed tasks and pending work handovers.']
  ],
  receptionist: [
    ['Front desk greeting and calls', 'Handle walk-ins and phone calls politely and route them to the right person.'],
    ['Visitor entry and appointments', 'Register visitors, manage appointments, and coordinate meeting schedules.'],
    ['Inquiry and message handling', 'Record parent/staff inquiries and pass messages accurately and promptly.'],
    ['Office coordination', 'Coordinate with office/support staff for quick follow-ups.'],
    ['Front office records', 'Maintain daily front-desk logs, courier/notice records, and basic reports.']
  ],
  transport: [
    ['Bus route & trip scheduling', 'Plan and verify morning pickup and afternoon drop-off routes and bus timings.'],
    ['Driver & conductor coordination', 'Coordinate with drivers, conductors and route helpers; share daily route instructions.'],
    ['Vehicle safety & maintenance checks', 'Ensure daily vehicle inspection, cleanliness, fitness certificates and maintenance follow-up.'],
    ['Student transport records', 'Maintain bus lists, student transport passes, route changes and attendance of bus users.'],
    ['Transport incident & parent updates', 'Report delays, breakdowns or route changes promptly and message concerned staff/admin.']
  ]
};

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  if (!stored || !stored.startsWith('scrypt:')) return false;
  const [, salt, hash] = stored.split(':');
  const test = crypto.scryptSync(String(password), salt, 64).toString('hex');
  try { return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(test, 'hex')); } catch { return false; }
}

function seed() {
  const pIns = db.prepare('INSERT OR IGNORE INTO profiles (key, display_name, sort_order) VALUES (?,?,?)');
  for (const p of PROFILES) pIns.run(...p);

  const adminCount = db.prepare('SELECT COUNT(*) as c FROM admins').get().c;
  if (adminCount === 0) {
    db.prepare('INSERT INTO admins (username,name,password_hash,role,active) VALUES (?,?,?,?,1)')
      .run('admin', 'Administrator', hashPassword('admin123'), 'admin');
  }
  db.prepare("UPDATE admins SET role='admin' WHERE role IS NULL OR role=''").run();
  const seedLeader = db.prepare('INSERT OR IGNORE INTO admins (username,name,password_hash,role,active) VALUES (?,?,?,?,1)');
  seedLeader.run('aco', 'Academic Coordinator (ACO)', hashPassword('aco123'), 'aco');
  seedLeader.run('vp', 'Vice Principal', hashPassword('vp123'), 'vp');
  seedLeader.run('principal', 'Principal', hashPassword('principal123'), 'principal');

  const dutyCount = db.prepare('SELECT COUNT(*) as c FROM duties').get().c;
  if (dutyCount === 0) {
    const ins = db.prepare('INSERT INTO duties (profile_key,title,description,sort_order,active) VALUES (?,?,?,?,1)');
    for (const [profileKey, items] of Object.entries(DEFAULT_DUTIES)) {
      items.forEach((d, i) => ins.run(profileKey, d[0], d[1], (i + 1) * 10));
    }
  }

  const staffCount = db.prepare('SELECT COUNT(*) as c FROM staff_users').get().c;
  if (staffCount === 0) {
    const ins = db.prepare('INSERT INTO staff_users (name,user_id,password_hash,profile_key,active) VALUES (?,?,?,?,1)');
    const demo = [
      ['Ramesh Kumar', 'SEC001', 'sec123', 'security'],
      ['Anita Sharma', 'TCH001', 'teach123', 'teaching'],
      ['Vikram Singh', 'NTS001', 'nts123', 'non_teaching'],
      ['Priya Das', 'REC001', 'rec123', 'receptionist']
    ];
    for (const s of demo) ins.run(s[0], s[1], hashPassword(s[2]), s[3]);
  }

  const annCount = db.prepare('SELECT COUNT(*) as c FROM announcements').get().c;
  if (annCount === 0) {
    db.prepare(`INSERT INTO announcements (title,message,profile_key,priority,created_by) VALUES (?,?,?,?,?)`)
      .run('Welcome to AZPA Studio', 'Check your primary duties daily and follow the updated instructions from administration.', '', 'normal', 'Administrator');
  }

  // Transport Incharge profile setup (runs on existing and fresh databases)
  const trDutyCount = db.prepare("SELECT COUNT(*) as c FROM duties WHERE profile_key='transport'").get().c;
  if (trDutyCount === 0) {
    const insT = db.prepare('INSERT INTO duties (profile_key,title,description,sort_order,active) VALUES (?,?,?,?,1)');
    DEFAULT_DUTIES.transport.forEach((d, i) => insT.run('transport', d[0], d[1], (i + 1) * 10));
  }
  const trStaffCount = db.prepare("SELECT COUNT(*) as c FROM staff_users WHERE profile_key='transport'").get().c;
  if (trStaffCount === 0) {
    db.prepare('INSERT INTO staff_users (name,user_id,password_hash,profile_key,active) VALUES (?,?,?,?,1)')
      .run('Imran Khan', 'TRN001', hashPassword('trans123'), 'transport');
  }

  // Default periods
  const pCount = db.prepare('SELECT COUNT(*) as c FROM timetable_periods').get().c;
  if (pCount === 0) {
    const pIns2 = db.prepare('INSERT INTO timetable_periods (period_no,label,start_time,end_time) VALUES (?,?,?,?)');
    for (const p of DEFAULT_PERIODS) pIns2.run(...p);
  }

  // One-time initial primary timetables + demo teacher for substitution demo (tracked in portal_meta)
  const mig = db.prepare("SELECT value FROM portal_meta WHERE key='timetable_seed_v1'").get();
  if (!mig) {
    db.prepare("INSERT OR IGNORE INTO portal_meta (key,value) VALUES ('timetable_seed_v1','1')").run();
    const teachStaff = db.prepare("SELECT id, name FROM staff_users WHERE profile_key='teaching' AND active=1 ORDER BY id").all();
    if (teachStaff.length < 2) {
      const exists = db.prepare("SELECT id FROM staff_users WHERE user_id='TCH002'").get();
      if (!exists) {
        db.prepare('INSERT INTO staff_users (name,user_id,password_hash,profile_key,active) VALUES (?,?,?,?,1)')
          .run('Meera Nair', 'TCH002', hashPassword('teach123'), 'teaching');
        teachStaff.push({ id: Number(db.prepare("SELECT id FROM staff_users WHERE user_id='TCH002'").get().id), name: 'Meera Nair' });
      }
    }
    const allTeach = db.prepare("SELECT id, name FROM staff_users WHERE profile_key='teaching' AND active=1 ORDER BY id").all();
    const slotIns = db.prepare('INSERT OR IGNORE INTO timetable_slots (teacher_id,day,period_no,class_name,subject,room) VALUES (?,?,?,?,?,?)');
    const templates = [
      { 1:['Class 7A','Maths','7A'], 2:['Class 6A','Maths','6A'], 4:['Class 8A','Maths','8A'], 6:['Class 7B','Maths','7B'] },
      { 2:['Class 6B','English','6B'], 3:['Class 8B','English','8B'], 4:['Class 9A','English','9A'], 5:['Class 6A','English','6A'], 7:['Class 9B','English','9B'] }
    ];
    allTeach.forEach((t, idx) => {
      const tpl = templates[idx % 2];
      for (const day of WEEK_DAYS) {
        for (const [pNo, val] of Object.entries(tpl)) {
          slotIns.run(t.id, day, Number(pNo), val[0], val[1], val[2]);
        }
      }
    });
  }
}
seed();

const sessions = new Map(); // token -> {kind, id}
const COOKIE = 'azpa_session';

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  header.split(';').forEach(p => {
    const i = p.indexOf('=');
    if (i > -1) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}

function getSession(req) {
  const token = parseCookies(req)[COOKIE];
  if (!token) return null;
  const s = sessions.get(token);
  if (!s) return null;
  if (s.kind === 'admin') {
    const a = db.prepare('SELECT id,username,name,role,active FROM admins WHERE id=?').get(s.id);
    if (!a || a.active === 0) return null;
    return { token, kind: 'admin', admin: a };
  }
  if (s.kind === 'staff') {
    const u = db.prepare(`SELECT u.id,u.name,u.user_id,u.profile_key,u.active,p.display_name as profile_name
      FROM staff_users u JOIN profiles p ON p.key=u.profile_key WHERE u.id=?`).get(s.id);
    if (!u || !u.active) return null;
    return { token, kind: 'staff', user: u };
  }
  return null;
}

function send(res, status, data, headers = {}) {
  const body = typeof data === 'string' ? data : JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': typeof data === 'string' ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8', ...headers });
  res.end(body);
}
function notFound(res) { send(res, 404, { error: 'Not found' }); }
function bad(res, msg) { send(res, 400, { error: msg }); }
function unauthorized(res) { send(res, 401, { error: 'Unauthorized' }); }

function readBody(req, maxBytes = 30 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let tooBig = false;
    req.on('data', chunk => {
      if (tooBig) return;
      total += chunk.length;
      if (total > maxBytes) { tooBig = true; chunks.length = 0; return; }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (tooBig) { const e = new Error('Upload too large. Maximum total size per assignment is 20 MB.'); e.status = 413; return reject(e); }
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

function parseUrl(req) { return new URL(req.url, `http://${req.headers.host || 'localhost'}`); }
function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function dbNowStr() {
  return db.prepare("SELECT datetime('now','localtime') as now").get().now;
}
function publicStaff(u) { return { id: u.id, name: u.name, user_id: u.user_id, profile_key: u.profile_key, profile_name: u.profile_name, active: u.active, created_at: u.created_at }; }

// ---------- Live event stream (SSE) for messages, tasks and timetables ----------
const sseClients = new Set();
function broadcastUpdate(scope = 'all', extra = {}) {
  const payload = `event: update\ndata: ${JSON.stringify({ scope, at: Date.now(), ...extra })}\n\n`;
  for (const res of sseClients) {
    try { res.write(payload); } catch { sseClients.delete(res); }
  }
}

const ADMIN_ROLE_LABELS = { admin: 'Admin', aco: 'ACO', vp: 'VP', principal: 'Principal' };
const ROLE_TITLES = { admin: 'Administrator', aco: 'Academic Coordinator (ACO)', vp: 'Vice Principal', principal: 'Principal' };

function dayNameForDate(dateStr) {
  const parts = String(dateStr || '').split('-').map(Number);
  if (parts.length !== 3 || !parts[0]) return '';
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()];
}
function isValidDateStr(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); }
function hhmmNow() {
  const d = new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function getActorInfo(session) {
  if (session.kind === 'admin') {
    const role = session.admin.role || 'admin';
    return { kind: 'admin', id: session.admin.id, name: session.admin.name || ROLE_TITLES[role] || 'Admin', dept_key: 'leadership', dept_name: ROLE_TITLES[role] || 'Administration' };
  }
  return { kind: 'staff', id: session.user.id, name: session.user.name, dept_key: session.user.profile_key, dept_name: session.user.profile_name };
}

function resolvePerson(kind, id) {
  kind = kind === 'admin' ? 'admin' : 'staff';
  id = Number(id);
  if (!id) return null;
  if (kind === 'admin') {
    const a = db.prepare('SELECT id,username,name,role,active FROM admins WHERE id=? AND active=1').get(id);
    if (!a) return null;
    return { kind: 'admin', id: a.id, name: a.name, dept_key: 'leadership', dept_name: ROLE_TITLES[a.role] || 'Administration' };
  }
  const u = db.prepare(`SELECT u.id,u.name,u.user_id,u.profile_key,u.active,p.display_name as profile_name
    FROM staff_users u JOIN profiles p ON p.key=u.profile_key WHERE u.id=? AND u.active=1`).get(id);
  if (!u) return null;
  return { kind: 'staff', id: u.id, name: u.name, dept_key: u.profile_key, dept_name: u.profile_name };
}

function getDirectory(session) {
  const admins = db.prepare('SELECT id,name,username,role FROM admins WHERE active=1 ORDER BY CASE role WHEN \'principal\' THEN 1 WHEN \'vp\' THEN 2 WHEN \'aco\' THEN 3 ELSE 4 END, name').all()
    .map(a => ({ kind: 'admin', id: a.id, name: a.name, username: a.username, role: a.role, dept_key: 'leadership', dept_name: ROLE_TITLES[a.role] || 'Administration' }));
  const staff = db.prepare(`SELECT u.id,u.name,u.user_id,u.profile_key,p.display_name as profile_name
    FROM staff_users u JOIN profiles p ON p.key=u.profile_key WHERE u.active=1 ORDER BY p.sort_order,u.name`).all()
    .map(u => ({ kind: 'staff', id: u.id, name: u.name, user_id: u.user_id, dept_key: u.profile_key, dept_name: u.profile_name }));
  const myId = session.kind === 'admin' ? session.admin.id : session.user.id;
  const people = [...admins, ...staff].filter(p => !(session.kind === p.kind && myId === p.id));
  const departments = [
    { key: 'leadership', name: 'Administration (ACO / VP / Principal)' },
    ...db.prepare('SELECT key, display_name as name FROM profiles ORDER BY sort_order').all()
  ];
  return { people, departments };
}

function getTasksFor(session, box = 'all', convPerson = null) {
  const me = getActorInfo(session);
  let rows = db.prepare(`SELECT * FROM tasks ORDER BY CASE status WHEN 'done' THEN 1 ELSE 0 END, CASE priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 ELSE 2 END, COALESCE(NULLIF(due_date,''),'9999-12-31'), id DESC LIMIT 400`).all();
  if (convPerson) {
    rows = rows.filter(t =>
      ((t.created_by_kind === me.kind && t.created_by_id === me.id) && (t.assigned_to_kind === convPerson.kind && t.assigned_to_id === convPerson.id)) ||
      ((t.created_by_kind === convPerson.kind && t.created_by_id === convPerson.id) && (t.assigned_to_kind === me.kind && t.assigned_to_id === me.id)) ||
      (session.kind === 'admin' && t.assigned_to_kind === convPerson.kind && t.assigned_to_id === convPerson.id)
    );
  }
  if (box === 'mine') {
    rows = rows.filter(t => t.assigned_to_kind === me.kind && t.assigned_to_id === me.id);
  } else if (box === 'sent') {
    rows = rows.filter(t => t.created_by_kind === me.kind && t.created_by_id === me.id);
  } else if (box === 'open') {
    rows = rows.filter(t => t.status !== 'done' && (session.kind === 'admin' || (t.assigned_to_kind === me.kind && t.assigned_to_id === me.id) || (t.created_by_kind === me.kind && t.created_by_id === me.id)));
  } else if (box === 'done') {
    rows = rows.filter(t => t.status === 'done' && (session.kind === 'admin' || (t.assigned_to_kind === me.kind && t.assigned_to_id === me.id) || (t.created_by_kind === me.kind && t.created_by_id === me.id)));
  } else if (session.kind === 'staff' && box === 'all') {
    rows = rows.filter(t => (t.assigned_to_kind === me.kind && t.assigned_to_id === me.id) || (t.created_by_kind === me.kind && t.created_by_id === me.id));
  }
  return rows;
}

function taskSummaryFor(session) {
  const me = getActorInfo(session);
  const unread = db.prepare('SELECT COUNT(*) as c FROM messages WHERE to_kind=? AND to_id=? AND read_at IS NULL').get(me.kind, me.id).c;
  const myOpen = db.prepare("SELECT COUNT(*) as c FROM tasks WHERE assigned_to_kind=? AND assigned_to_id=? AND status!='done'").get(me.kind, me.id).c;
  const sentOpen = db.prepare("SELECT COUNT(*) as c FROM tasks WHERE created_by_kind=? AND created_by_id=? AND status!='done'").get(me.kind, me.id).c;
  const myUrgent = db.prepare("SELECT COUNT(*) as c FROM tasks WHERE assigned_to_kind=? AND assigned_to_id=? AND status!='done' AND priority IN ('urgent','high')").get(me.kind, me.id).c;
  const today = todayLocal();
  const doneToday = db.prepare("SELECT COUNT(*) as c FROM tasks WHERE assigned_to_kind=? AND assigned_to_id=? AND status='done' AND substr(COALESCE(completed_at, updated_at),1,10)=?").get(me.kind, me.id, today).c;
  return { unread, myOpen, sentOpen, doneToday, myUrgent };
}

function createTaskRecord(creator, target, data) {
  const title = String(data.title || '').trim();
  if (!title) throw new Error('Task title is required.');
  const priority = (data.priority === 'urgent' || data.urgent === true) ? 'urgent' : (data.priority === 'high' ? 'high' : 'normal');
  const dueDate = String(data.due_date || '').trim();
  const details = String(data.details || '').trim().slice(0, 2000);
  const info = db.prepare(`INSERT INTO tasks (title,details,due_date,priority,status,created_by_kind,created_by_id,created_by_name,assigned_to_kind,assigned_to_id,assigned_to_name,assigned_to_dept)
    VALUES (?,?,?,?, 'open', ?,?,?, ?,?,?,?)`)
    .run(title, details, dueDate, priority, creator.kind, creator.id, creator.name, target.kind, target.id, target.name, target.dept_name);
  return db.prepare('SELECT * FROM tasks WHERE id=?').get(info.lastInsertRowid);
}

function canActOnTask(t, session) {
  const me = getActorInfo(session);
  if (session.kind === 'admin') return true;
  return (t.assigned_to_kind === me.kind && t.assigned_to_id === me.id) ||
         (t.created_by_kind === me.kind && t.created_by_id === me.id);
}

function getPeriods() {
  return db.prepare('SELECT * FROM timetable_periods ORDER BY period_no').all();
}

// Returns merged timetable for a teacher on a given date (primary + substitution in/out + absence)
function buildTeacherDayTimetable(teacherId, dateStr) {
  const periods = getPeriods();
  const day = dayNameForDate(dateStr);
  const teacher = db.prepare('SELECT id,name,profile_key FROM staff_users WHERE id=?').get(teacherId);
  const regular = db.prepare('SELECT * FROM timetable_slots WHERE teacher_id=? AND day=? ORDER BY period_no').all(teacherId, day);
  const regByPeriod = Object.fromEntries(regular.map(r => [r.period_no, r]));
  const subsIn = db.prepare(`SELECT s.*, u.name as absent_teacher_name FROM substitutions s
    JOIN staff_users u ON u.id=s.absent_teacher_id
    WHERE s.sub_date=? AND s.substitute_teacher_id=? AND s.status!='cancelled' ORDER BY s.period_no`).all(dateStr, teacherId);
  const subsOut = db.prepare(`SELECT s.*, u.name as substitute_name FROM substitutions s
    JOIN staff_users u ON u.id=s.substitute_teacher_id
    WHERE s.sub_date=? AND s.absent_teacher_id=? AND s.status!='cancelled' ORDER BY s.period_no`).all(dateStr, teacherId);
  const subsInByP = Object.fromEntries(subsIn.map(s => [s.period_no, s]));
  const subsOutByP = Object.fromEntries(subsOut.map(s => [s.period_no, s]));
  const absence = db.prepare('SELECT * FROM teacher_absences WHERE absence_date=? AND teacher_id=?').get(dateStr, teacherId) || null;

  const slots = periods.map(p => {
    const reg = regByPeriod[p.period_no] || null;
    const si = subsInByP[p.period_no] || null;
    const so = subsOutByP[p.period_no] || null;
    return {
      period_no: p.period_no, label: p.label, start_time: p.start_time, end_time: p.end_time,
      regular: reg, sub_in: si, sub_out: so
    };
  });
  return {
    date: dateStr, day_name: day, is_working_day: WEEK_DAYS.includes(day),
    teacher: teacher ? { id: teacher.id, name: teacher.name } : null,
    absent_today: !!absence, absence_note: absence ? absence.note : '',
    slots, regular_count: regular.length, sub_in_count: subsIn.length, sub_out_count: subsOut.length
  };
}

// Compute free substitute candidates for a period on a date (excludes absent teacher & teachers busy in that period)
function getFreeCandidates(dateStr, periodNo, excludeTeacherIds = []) {
  const day = dayNameForDate(dateStr);
  const exclude = new Set(excludeTeacherIds.map(Number));
  const absentIds = new Set(db.prepare('SELECT teacher_id FROM teacher_absences WHERE absence_date=?').all(dateStr).map(r => r.teacher_id));
  const teachers = db.prepare("SELECT id, name FROM staff_users WHERE profile_key='teaching' AND active=1 ORDER BY name").all();
  const busyMap = {};
  for (const s of db.prepare(`SELECT teacher_id, class_name, subject FROM timetable_slots WHERE day=? AND period_no=?`).all(day, periodNo)) {
    busyMap[s.teacher_id] = `Regular class: ${s.class_name} ${s.subject}`.trim();
  }
  for (const s of db.prepare(`SELECT s.substitute_teacher_id as tid, s.class_name, u.name as aname FROM substitutions s
      JOIN staff_users u ON u.id=s.absent_teacher_id
      WHERE s.sub_date=? AND s.period_no=? AND s.status!='cancelled'`).all(dateStr, periodNo)) {
    busyMap[s.tid] = `Substitution for ${s.aname} (${s.class_name})`;
  }
  const all = [];
  const free = [];
  for (const t of teachers) {
    if (exclude.has(t.id)) continue;
    if (absentIds.has(t.id)) {
      all.push({ id: t.id, name: t.name, free: false, busy_reason: 'Marked absent on this date' });
      continue;
    }
    if (busyMap[t.id]) {
      all.push({ id: t.id, name: t.name, free: false, busy_reason: busyMap[t.id] });
    } else {
      const item = { id: t.id, name: t.name, free: true, busy_reason: '' };
      all.push(item);
      free.push(item);
    }
  }
  return { free, all };
}

function serveStatic(req, res, pathname) {
  let filePath = pathname === '/' ? path.join(PUBLIC_DIR, 'index.html') : path.join(PUBLIC_DIR, pathname);
  if (!filePath.startsWith(PUBLIC_DIR)) return notFound(res);
  fs.readFile(filePath, (err, data) => {
    if (err) return notFound(res);
    const ext = path.extname(filePath).toLowerCase();
    const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
    res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream', 'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=300' });
    res.end(data);
  });
}

// ---------- Student Connect bridge (Student app runs separately on port 3012) ----------
const STUDENT_PORTAL_URL = process.env.STUDENT_PORTAL_URL || 'http://127.0.0.1:3012';
const STUDENT_PORTAL_PUBLIC_URL = process.env.STUDENT_PORTAL_PUBLIC_URL || 'http://localhost:3012';
const STUDENT_BRIDGE_KEY = process.env.STUDENT_BRIDGE_KEY || 'azpa-local-student-bridge-2027';

function callStudentBridge(bridgePath, method = 'GET', payload) {
  return new Promise((resolve, reject) => {
    let target;
    try { target = new URL(STUDENT_PORTAL_URL); } catch { return reject(new Error('Invalid Student Portal URL configuration.')); }
    const bodyStr = payload !== undefined ? JSON.stringify(payload) : null;
    const client = target.protocol === 'https:' ? require('https') : http;
    const opts = {
      hostname: target.hostname,
      port: Number(target.port || (target.protocol === 'https:' ? 443 : 80)),
      path: bridgePath,
      method,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'x-bridge-key': STUDENT_BRIDGE_KEY,
        ...(bodyStr ? { 'Content-Length': Buffer.byteLength(bodyStr) } : {})
      }
    };
    const r = client.request(opts, resp => {
      let data = '';
      resp.on('data', c => { data += c; if (data.length > 5e6) resp.destroy(); });
      resp.on('end', () => {
        let parsed = {};
        try { parsed = data ? JSON.parse(data) : {}; } catch {}
        if (resp.statusCode >= 200 && resp.statusCode < 300) return resolve(parsed);
        const err = new Error(parsed.error || ('Student Portal request failed (' + resp.statusCode + ')'));
        err.status = resp.statusCode;
        reject(err);
      });
    });
    r.on('timeout', () => { r.destroy(new Error('timeout')); });
    r.on('error', (e) => {
      const configured = STUDENT_PORTAL_URL || 'the configured Student Portal URL';
      const err = new Error(e.message && /timeout/i.test(e.message)
        ? `Student Portal connection timed out (${configured}). Please make sure Student Connect is running and STUDENT_PORTAL_URL is correct.`
        : `Student Portal is not reachable (${configured}). Please make sure Student Connect is deployed/running and STUDENT_PORTAL_URL is correct.`);
      err.status = 502;
      reject(err);
    });
    if (bodyStr) r.write(bodyStr);
    r.end();
  });
}

// Stream an assignment attachment from Student Connect to authorized staff on port 3010
function proxyStudentFile(res, fileId) {
  return new Promise((resolve, reject) => {
    let target;
    try { target = new URL(STUDENT_PORTAL_URL); } catch { return reject(new Error('Invalid Student Portal URL configuration.')); }
    const client = target.protocol === 'https:' ? require('https') : http;
    const r = client.request({
      hostname: target.hostname,
      port: Number(target.port || (target.protocol === 'https:' ? 443 : 80)),
      path: '/api/bridge/files/' + encodeURIComponent(String(fileId)),
      method: 'GET',
      timeout: 30000,
      headers: { 'x-bridge-key': STUDENT_BRIDGE_KEY }
    }, resp => {
      if (resp.statusCode !== 200) {
        let d = '';
        resp.on('data', c => { d += c; });
        resp.on('end', () => {
          let parsed = {}; try { parsed = JSON.parse(d); } catch {}
          if (!res.headersSent) res.writeHead(resp.statusCode || 404, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: parsed.error || 'File not found.' }));
          resolve();
        });
        return;
      }
      const headers = { 'X-Content-Type-Options': 'nosniff' };
      ['content-type', 'content-length', 'content-disposition'].forEach(h => { if (resp.headers[h]) headers[h] = resp.headers[h]; });
      res.writeHead(200, headers);
      resp.pipe(res);
      resp.on('end', resolve);
    });
    r.on('timeout', () => r.destroy(new Error('timeout')));
    r.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Could not reach Student Portal to download the file.' }));
      }
      resolve();
    });
    r.end();
  });
}

function canPostToStudents(session) {
  if (!session) return false;
  if (session.kind === 'admin') return ['admin', 'aco', 'vp', 'principal'].includes(session.admin.role || 'admin');
  if (session.kind === 'staff') return session.user.profile_key === 'teaching';
  return false;
}
function studentPortalActor(session) {
  if (session.kind === 'admin') {
    const role = session.admin.role || 'admin';
    return { kind: 'admin', id: session.admin.id, name: session.admin.name || ADMIN_ROLE_LABELS[role] || 'Admin', role, role_label: ADMIN_ROLE_LABELS[role] || 'Admin' };
  }
  return { kind: 'staff', id: session.user.id, name: session.user.name, role: 'teacher', role_label: 'Teacher' };
}
function isLeadershipAdmin(session) { return !!(session && session.kind === 'admin' && (session.admin.role || 'admin') === 'admin'); }

async function handleApi(req, res, url) {
  const method = req.method;
  const pathname = url.pathname;
  const session = getSession(req);

  // Profiles (fixed, read-only)
  if (method === 'GET' && pathname === '/api/health') {
    return send(res, 200, { ok: true, service: 'azpa-studio-portal', time: new Date().toISOString() });
  }

  if (method === 'GET' && pathname === '/api/profiles') {
    const profiles = db.prepare('SELECT key, display_name, sort_order FROM profiles ORDER BY sort_order').all();
    return send(res, 200, { profiles });
  }

  // Staff names under a profile (for login dropdown) - no sensitive data
  const namesMatch = pathname.match(/^\/api\/profiles\/([a-z_]+)\/staff$/);
  if (method === 'GET' && namesMatch) {
    const key = namesMatch[1];
    const profile = db.prepare('SELECT key FROM profiles WHERE key=?').get(key);
    if (!profile) return notFound(res);
    const staff = db.prepare('SELECT id, name FROM staff_users WHERE profile_key=? AND active=1 ORDER BY name').all(key);
    return send(res, 200, { staff });
  }

  // Staff login
  if (method === 'POST' && pathname === '/api/login') {
    const b = await readBody(req);
    const profileKey = String(b.profile_key || '');
    const staffId = Number(b.staff_id || 0);
    const userId = String(b.user_id || '').trim();
    const password = String(b.password || '');
    if (!profileKey || !staffId || !userId || !password) return bad(res, 'Please select name and enter User ID and Password.');
    const row = db.prepare(`SELECT u.*, p.display_name as profile_name FROM staff_users u JOIN profiles p ON p.key=u.profile_key WHERE u.id=? AND u.profile_key=? AND u.active=1`).get(staffId, profileKey);
    if (!row) return bad(res, 'Account not found. Please contact admin.');
    if (String(row.user_id).toLowerCase() !== userId.toLowerCase()) return bad(res, 'Invalid User ID or Password.');
    if (!verifyPassword(password, row.password_hash)) return bad(res, 'Invalid User ID or Password.');
    const token = crypto.randomBytes(24).toString('hex');
    sessions.set(token, { kind: 'staff', id: row.id });
    return send(res, 200, { ok: true, user: publicStaff(row) }, { 'Set-Cookie': `${COOKIE}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=28800` });
  }

  // Admin login
  if (method === 'POST' && pathname === '/api/admin/login') {
    const b = await readBody(req);
    const username = String(b.username || '').trim();
    const password = String(b.password || '');
    const row = db.prepare('SELECT * FROM admins WHERE username=?').get(username);
    if (!row || row.active === 0 || !verifyPassword(password, row.password_hash)) return bad(res, 'Invalid admin username or password.');
    const token = crypto.randomBytes(24).toString('hex');
    sessions.set(token, { kind: 'admin', id: row.id });
    return send(res, 200, { ok: true, admin: { id: row.id, username: row.username, name: row.name, role: row.role || 'admin', role_label: ADMIN_ROLE_LABELS[row.role] || 'Admin' } }, { 'Set-Cookie': `${COOKIE}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=28800` });
  }

  if (method === 'POST' && pathname === '/api/logout') {
    const cookies = parseCookies(req);
    const token = cookies[COOKIE];
    if (token) sessions.delete(token);
    return send(res, 200, { ok: true }, { 'Set-Cookie': `${COOKIE}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax` });
  }

  if (method === 'GET' && pathname === '/api/me') {
    if (!session) return send(res, 200, { user: null });
    if (session.kind === 'admin') return send(res, 200, { kind: 'admin', admin: session.admin });
    return send(res, 200, { kind: 'staff', user: session.user });
  }

  // Staff: own duties + announcements
  if (method === 'GET' && pathname === '/api/my/duties') {
    if (!session || session.kind !== 'staff') return unauthorized(res);
    const duties = db.prepare(`SELECT id,title,description,sort_order FROM duties WHERE profile_key=? AND active=1 ORDER BY sort_order,id`).all(session.user.profile_key);
    return send(res, 200, { profile: { key: session.user.profile_key, name: session.user.profile_name }, duties });
  }
  if (method === 'GET' && pathname === '/api/my/announcements') {
    if (!session || session.kind !== 'staff') return unauthorized(res);
    const rows = db.prepare(`SELECT id,title,message,priority,office,created_at,created_by FROM announcements WHERE active=1 AND (profile_key='' OR profile_key=?) ORDER BY id DESC LIMIT 30`).all(session.user.profile_key);
    return send(res, 200, { announcements: rows });
  }
  if (method === 'GET' && pathname === '/api/my/today') {
    if (!session || session.kind !== 'staff') return unauthorized(res);
    const today = todayLocal();
    const duties = db.prepare(`SELECT d.id, d.title, d.description, d.sort_order,
      COALESCE(c.done, 0) as done, c.updated_at as checked_at
      FROM duties d
      LEFT JOIN duty_checks c ON c.duty_id = d.id AND c.staff_user_id = ? AND c.check_date = ?
      WHERE d.profile_key = ? AND d.active = 1
      ORDER BY d.sort_order, d.id`).all(session.user.id, today, session.user.profile_key);
    const doneCount = duties.filter(d => d.done).length;
    return send(res, 200, { date: today, duties, total: duties.length, done: doneCount });
  }
  if (method === 'POST' && pathname === '/api/my/duty-check') {
    if (!session || session.kind !== 'staff') return unauthorized(res);
    const b = await readBody(req);
    const dutyId = Number(b.duty_id || 0);
    const done = b.done ? 1 : 0;
    const duty = db.prepare('SELECT id FROM duties WHERE id=? AND profile_key=? AND active=1').get(dutyId, session.user.profile_key);
    if (!duty) return bad(res, 'Invalid duty for your profile.');
    const today = todayLocal();
    db.prepare(`INSERT INTO duty_checks (staff_user_id, duty_id, check_date, done, updated_at)
      VALUES (?,?,?,?, datetime('now','localtime'))
      ON CONFLICT(staff_user_id, duty_id, check_date) DO UPDATE SET done=excluded.done, updated_at=excluded.updated_at`)
      .run(session.user.id, dutyId, today, done);
    return send(res, 200, { ok: true, duty_id: dutyId, done, date: today });
  }
  if (method === 'GET' && pathname === '/api/my/notes') {
    if (!session || session.kind !== 'staff') return unauthorized(res);
    const notes = db.prepare('SELECT id, note, status, created_at, resolved_at FROM staff_notes WHERE staff_user_id=? ORDER BY id DESC LIMIT 20').all(session.user.id);
    return send(res, 200, { notes });
  }
  if (method === 'POST' && pathname === '/api/my/notes') {
    if (!session || session.kind !== 'staff') return unauthorized(res);
    const b = await readBody(req);
    const note = String(b.note || '').trim();
    if (!note) return bad(res, 'Please enter a note or issue.');
    if (note.length > 2000) return bad(res, 'Note is too long (max 2000 characters).');
    const info = db.prepare('INSERT INTO staff_notes (staff_user_id, profile_key, note) VALUES (?,?,?)').run(session.user.id, session.user.profile_key, note);
    const row = db.prepare('SELECT id, note, status, created_at, resolved_at FROM staff_notes WHERE id=?').get(info.lastInsertRowid);
    return send(res, 200, { ok: true, note: row });
  }

  // ---------- Live event stream (SSE) for messages, tasks & timetable ----------
  if (method === 'GET' && pathname === '/api/events') {
    if (!session) return unauthorized(res);
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', 'Connection': 'keep-alive' });
    res.write(`event: hello\ndata: ${JSON.stringify({ ok: true })}\n\n`);
    sseClients.add(res);
    const ping = setInterval(() => { try { res.write(': ping\n\n'); } catch {} }, 25000);
    res.on('close', () => { clearInterval(ping); sseClients.delete(res); });
    return;
  }

  // ---------- Directory (all people across all departments + leadership) ----------
  if (method === 'GET' && pathname === '/api/directory') {
    if (!session) return unauthorized(res);
    return send(res, 200, getDirectory(session));
  }

  // ---------- Messaging (cross-department + optional task assignment) ----------
  if (method === 'GET' && pathname === '/api/messages') {
    if (!session) return unauthorized(res);
    const me = getActorInfo(session);
    const withKind = url.searchParams.get('with_kind') || '';
    const withId = Number(url.searchParams.get('with_id') || 0);

    if (withKind && withId) {
      const target = resolvePerson(withKind, withId);
      if (!target) return notFound(res);
      const rows = db.prepare(`SELECT * FROM messages
        WHERE ((from_kind=? AND from_id=?) AND (to_kind=? AND to_id=?))
           OR ((from_kind=? AND from_id=?) AND (to_kind=? AND to_id=?))
        ORDER BY id ASC LIMIT 500`).all(me.kind, me.id, target.kind, target.id, target.kind, target.id, me.kind, me.id);
      db.prepare(`UPDATE messages SET read_at=datetime('now','localtime')
        WHERE to_kind=? AND to_id=? AND from_kind=? AND from_id=? AND read_at IS NULL`)
        .run(me.kind, me.id, target.kind, target.id);
      const taskIds = [...new Set(rows.map(r => r.task_id).filter(Boolean))];
      const taskMap = {};
      for (const tid of taskIds) {
        const t = db.prepare('SELECT id,title,due_date,priority,status,assigned_to_name,assigned_to_kind,assigned_to_id,created_by_kind,created_by_id FROM tasks WHERE id=?').get(tid);
        if (t) taskMap[tid] = t;
      }
      return send(res, 200, { person: target, messages: rows.map(r => ({ ...r, task: r.task_id ? (taskMap[r.task_id] || null) : null })), summary: taskSummaryFor(session) });
    }

    // Conversation overview: last message + unread count per counterpart
    const mine = db.prepare(`SELECT * FROM messages WHERE (from_kind=? AND from_id=?) OR (to_kind=? AND to_id=?) ORDER BY id DESC LIMIT 1000`)
      .all(me.kind, me.id, me.kind, me.id);
    const convMap = {};
    for (const m of mine) {
      const isIncoming = m.to_kind === me.kind && m.to_id === me.id;
      const k = isIncoming ? `${m.from_kind}:${m.from_id}` : `${m.to_kind}:${m.to_id}`;
      if (!convMap[k]) {
        convMap[k] = {
          key: k,
          person: isIncoming ? { kind: m.from_kind, id: m.from_id, name: m.from_name, dept_name: m.from_dept } : { kind: m.to_kind, id: m.to_id, name: m.to_name, dept_name: m.to_dept },
          last_message: m.body, last_at: m.created_at, last_from_me: !isIncoming,
          unread: 0
        };
      }
      if (isIncoming && !m.read_at) convMap[k].unread++;
    }
    return send(res, 200, { conversations: Object.values(convMap), summary: taskSummaryFor(session) });
  }

  if (method === 'POST' && pathname === '/api/messages') {
    if (!session) return unauthorized(res);
    const me = getActorInfo(session);
    const b = await readBody(req);
    const target = resolvePerson(b.to_kind, b.to_id);
    if (!target) return bad(res, 'Recipient not found or inactive. Please choose a valid person.');
    if (target.kind === me.kind && target.id === me.id) return bad(res, 'You cannot send a message to yourself.');
    const body = String(b.body || '').trim();
    if (!body) return bad(res, 'Message text is required.');
    if (body.length > 4000) return bad(res, 'Message is too long (max 4000 characters).');

    let task = null;
    if (b.assign_task) {
      const tTitle = String(b.task_title || '').trim() || body.slice(0, 100);
      try {
        task = createTaskRecord(me, target, { title: tTitle, details: body, due_date: b.task_due, priority: b.task_priority });
      } catch (e) { return bad(res, e.message); }
    }
    const info = db.prepare(`INSERT INTO messages (from_kind,from_id,from_name,from_dept,to_kind,to_id,to_name,to_dept,body,task_id)
      VALUES (?,?,?,?,?,?,?,?,?,?)`)
      .run(me.kind, me.id, me.name, me.dept_name, target.kind, target.id, target.name, target.dept_name, body, task ? task.id : null);
    if (task) db.prepare('UPDATE tasks SET message_id=? WHERE id=?').run(Number(info.lastInsertRowid), task.id);
    const msgRow = db.prepare('SELECT * FROM messages WHERE id=?').get(Number(info.lastInsertRowid));
    broadcastUpdate('messages', { from_name: me.name, to_name: target.name });
    if (task) broadcastUpdate('tasks');
    return send(res, 200, { ok: true, message: { ...msgRow, task }, summary: taskSummaryFor(session) });
  }

  // ---------- Tasks (assigned & tracked inside Messaging) ----------
  if (method === 'GET' && pathname === '/api/tasks') {
    if (!session) return unauthorized(res);
    const box = url.searchParams.get('box') || 'all';
    const wk = url.searchParams.get('with_kind') || '';
    const wid = Number(url.searchParams.get('with_id') || 0);
    let convPerson = null;
    if (wk && wid) convPerson = resolvePerson(wk, wid);
    return send(res, 200, { tasks: getTasksFor(session, box, convPerson), summary: taskSummaryFor(session) });
  }

  if (method === 'POST' && pathname === '/api/tasks') {
    if (!session) return unauthorized(res);
    const me = getActorInfo(session);
    const b = await readBody(req);
    const target = resolvePerson(b.assigned_to_kind, b.assigned_to_id);
    if (!target) return bad(res, 'Person to assign task to was not found.');
    try {
      const t = createTaskRecord(me, target, { title: b.title, details: b.details, due_date: b.due_date, priority: b.priority });
      // Also drop a message into the conversation thread so assignment appears in chat
      if (b.post_message !== false) {
        const mInfo = db.prepare(`INSERT INTO messages (from_kind,from_id,from_name,from_dept,to_kind,to_id,to_name,to_dept,body,task_id)
          VALUES (?,?,?,?,?,?,?,?,?,?)`)
          .run(me.kind, me.id, me.name, me.dept_name, target.kind, target.id, target.name, target.dept_name,
               `${t.priority === 'urgent' ? '⚡ URGENT / EXTRA TASK' : '[Task assigned]'}: ${t.title}${t.due_date ? ' (Due: ' + t.due_date + ')' : ''}`, t.id);
        db.prepare('UPDATE tasks SET message_id=? WHERE id=?').run(Number(mInfo.lastInsertRowid), t.id);
      }
      broadcastUpdate('messages');
      broadcastUpdate('tasks', { from_name: me.name, to_name: target.name });
      return send(res, 200, { ok: true, task: t, summary: taskSummaryFor(session) });
    } catch (e) { return bad(res, e.message); }
  }

  const taskActMatch = pathname.match(/^\/api\/tasks\/(\d+)\/action$/);
  if (method === 'POST' && taskActMatch) {
    if (!session) return unauthorized(res);
    const id = Number(taskActMatch[1]);
    const t = db.prepare('SELECT * FROM tasks WHERE id=?').get(id);
    if (!t) return notFound(res);
    const me = getActorInfo(session);
    if (!canActOnTask(t, session)) return send(res, 403, { error: 'Only the assignee, creator or admin can update this task.' });
    const b = await readBody(req);
    const action = String(b.action || '');
    const isAssignee = t.assigned_to_kind === me.kind && t.assigned_to_id === me.id;
    const isCreator = t.created_by_kind === me.kind && t.created_by_id === me.id;
    const isAdmin = session.kind === 'admin';

    if (action === 'start' || action === 'in_progress') {
      if (t.status === 'done') return bad(res, 'Task is already done.');
      if (!isAssignee && !isAdmin) return send(res, 403, { error: 'Only the person assigned this task can start it.' });
      db.prepare("UPDATE tasks SET status='in_progress', updated_at=datetime('now','localtime') WHERE id=?").run(id);
    } else if (action === 'done') {
      if (t.status === 'done') return bad(res, 'Task is already done.');
      if (!isAssignee && !isAdmin) return send(res, 403, { error: 'Only the person assigned this task can mark it done.' });
      db.prepare("UPDATE tasks SET status='done', completed_at=datetime('now','localtime'), updated_at=datetime('now','localtime') WHERE id=?").run(id);
    } else if (action === 'reopen') {
      if (!isCreator && !isAdmin) return send(res, 403, { error: 'Only the task creator or admin can reopen it.' });
      db.prepare("UPDATE tasks SET status='open', completed_at=NULL, updated_at=datetime('now','localtime') WHERE id=?").run(id);
    } else {
      return bad(res, 'Unknown action.');
    }
    broadcastUpdate('tasks');
    return send(res, 200, { ok: true, task: db.prepare('SELECT * FROM tasks WHERE id=?').get(id), summary: taskSummaryFor(session) });
  }

  // ---------- Teacher Timetable (staff view) ----------
  if (method === 'GET' && pathname === '/api/timetable/periods') {
    if (!session) return unauthorized(res);
    return send(res, 200, { periods: getPeriods(), days: WEEK_DAYS });
  }

  if (method === 'GET' && pathname === '/api/my/timetable') {
    if (!session || session.kind !== 'staff') return unauthorized(res);
    const dateStr = url.searchParams.get('date') || todayLocal();
    if (!isValidDateStr(dateStr)) return bad(res, 'Invalid date.');
    const data = buildTeacherDayTimetable(session.user.id, dateStr);
    // Weekly regular timetable for this teacher
    const weekly = db.prepare('SELECT * FROM timetable_slots WHERE teacher_id=? ORDER BY period_no').all(session.user.id);
    return send(res, 200, { is_teaching: session.user.profile_key === 'teaching', periods: getPeriods(), days: WEEK_DAYS, today: todayLocal(), ...data, weekly });
  }

  if (method === 'POST' && pathname === '/api/my/substitution/done') {
    if (!session || session.kind !== 'staff') return unauthorized(res);
    const b = await readBody(req);
    const id = Number(b.id || 0);
    const sub = db.prepare('SELECT * FROM substitutions WHERE id=?').get(id);
    if (!sub || sub.substitute_teacher_id !== session.user.id) return send(res, 403, { error: 'Not your substitution.' });
    if (sub.status === 'cancelled') return bad(res, 'Substitution is cancelled.');
    db.prepare("UPDATE substitutions SET status='done', completed_at=datetime('now','localtime'), updated_at=datetime('now','localtime') WHERE id=?").run(id);
    broadcastUpdate('timetable');
    return send(res, 200, { ok: true });
  }

  // Student Portal: post assignments, notices and messages to students (forwarded to Student Connect on port 3012)
  if (pathname.startsWith('/api/student-portal/')) {
    if (!session) return unauthorized(res);
    if (!canPostToStudents(session)) return send(res, 403, { error: 'Only Admin, ACO, VP, Principal and Teaching Staff can post to the Student Portal.' });
    const actorPayload = studentPortalActor(session);
    try {
      if (method === 'GET' && pathname === '/api/student-portal/overview') {
        const d = await callStudentBridge('/api/bridge/overview', 'GET');
        return send(res, 200, { ...d, can_manage_students: isLeadershipAdmin(session), student_url: STUDENT_PORTAL_PUBLIC_URL });
      }
      const spFileDl = pathname.match(/^\/api\/student-portal\/files\/(\d+)$/);
      if (method === 'GET' && spFileDl) {
        return await proxyStudentFile(res, spFileDl[1]);
      }
      if (method === 'POST' && pathname === '/api/student-portal/assignments') {
        const b = await readBody(req);
        return send(res, 200, await callStudentBridge('/api/bridge/assignments', 'POST', { ...b, actor: actorPayload }));
      }
      const spDelAsg = pathname.match(/^\/api\/student-portal\/assignments\/(\d+)$/);
      if (method === 'DELETE' && spDelAsg) {
        return send(res, 200, await callStudentBridge('/api/bridge/assignments/' + spDelAsg[1], 'DELETE', { actor: actorPayload }));
      }
      if (method === 'POST' && pathname === '/api/student-portal/notices') {
        const b = await readBody(req);
        return send(res, 200, await callStudentBridge('/api/bridge/notices', 'POST', { ...b, actor: actorPayload }));
      }
      const spDelNt = pathname.match(/^\/api\/student-portal\/notices\/(\d+)$/);
      if (method === 'DELETE' && spDelNt) {
        return send(res, 200, await callStudentBridge('/api/bridge/notices/' + spDelNt[1], 'DELETE', { actor: actorPayload }));
      }
      if (method === 'POST' && pathname === '/api/student-portal/messages') {
        const b = await readBody(req);
        return send(res, 200, await callStudentBridge('/api/bridge/messages', 'POST', { ...b, actor: actorPayload }));
      }
      if (pathname === '/api/student-portal/classes' || pathname.startsWith('/api/student-portal/students')) {
        if (!isLeadershipAdmin(session)) return send(res, 403, { error: 'Only the Admin account can manage student accounts and classes.' });
        if (method === 'POST' && pathname === '/api/student-portal/classes') {
          const b = await readBody(req);
          return send(res, 200, await callStudentBridge('/api/bridge/classes', 'POST', b));
        }
        if (method === 'POST' && pathname === '/api/student-portal/students') {
          const b = await readBody(req);
          return send(res, 200, await callStudentBridge('/api/bridge/students', 'POST', b));
        }
        const spPatchSt = pathname.match(/^\/api\/student-portal\/students\/(\d+)$/);
        if (method === 'PATCH' && spPatchSt) {
          const b = await readBody(req);
          return send(res, 200, await callStudentBridge('/api/bridge/students/' + spPatchSt[1], 'PATCH', b));
        }
      }
      return notFound(res);
    } catch (e) {
      return send(res, e.status || 502, { error: e.message || 'Student Portal bridge error' });
    }
  }

  // Admin-only below
  const isAdmin = session && session.kind === 'admin';
  const adminOnly = () => { if (!isAdmin) { send(res, 403, { error: 'Admin access required' }); return false; } return true; };

  if (pathname.startsWith('/api/admin/')) {
    if (!adminOnly()) return;
  }

  // Admin: staff management
  if (method === 'GET' && pathname === '/api/admin/staff') {
    const profile = url.searchParams.get('profile_key') || '';
    const q = profile ? 'WHERE u.profile_key=?' : '';
    const rows = profile
      ? db.prepare(`SELECT u.id,u.name,u.user_id,u.profile_key,u.active,u.created_at,p.display_name as profile_name FROM staff_users u JOIN profiles p ON p.key=u.profile_key ${q} ORDER BY p.sort_order,u.name`).all(profile)
      : db.prepare(`SELECT u.id,u.name,u.user_id,u.profile_key,u.active,u.created_at,p.display_name as profile_name FROM staff_users u JOIN profiles p ON p.key=u.profile_key ORDER BY p.sort_order,u.name`).all();
    return send(res, 200, { staff: rows });
  }
  if (method === 'POST' && pathname === '/api/admin/staff') {
    const b = await readBody(req);
    const name = String(b.name || '').trim();
    const userId = String(b.user_id || '').trim();
    const password = String(b.password || '');
    const profileKey = String(b.profile_key || '');
    if (!name || !userId || !password || !profileKey) return bad(res, 'Name, User ID, Password and Profile are required.');
    if (password.length < 4) return bad(res, 'Password must be at least 4 characters.');
    const profile = db.prepare('SELECT key FROM profiles WHERE key=?').get(profileKey);
    if (!profile) return bad(res, 'Invalid profile. Profiles cannot be created or modified.');
    const exists = db.prepare('SELECT id FROM staff_users WHERE lower(user_id)=lower(?)').get(userId);
    if (exists) return bad(res, 'This User ID already exists. Use a different User ID.');
    const info = db.prepare('INSERT INTO staff_users (name,user_id,password_hash,profile_key,active) VALUES (?,?,?,?,1)')
      .run(name, userId, hashPassword(password), profileKey);
    const row = db.prepare(`SELECT u.id,u.name,u.user_id,u.profile_key,u.active,u.created_at,p.display_name as profile_name FROM staff_users u JOIN profiles p ON p.key=u.profile_key WHERE u.id=?`).get(info.lastInsertRowid);
    broadcastUpdate('directory');
    return send(res, 200, { ok: true, staff: row });
  }
  const staffPatch = pathname.match(/^\/api\/admin\/staff\/(\d+)$/);
  if (method === 'PATCH' && staffPatch) {
    const id = Number(staffPatch[1]);
    const existing = db.prepare('SELECT * FROM staff_users WHERE id=?').get(id);
    if (!existing) return notFound(res);
    const b = await readBody(req);
    if (b.name !== undefined || b.user_id !== undefined || b.active !== undefined) {
      const name = b.name !== undefined ? String(b.name).trim() : existing.name;
      const userId = b.user_id !== undefined ? String(b.user_id).trim() : existing.user_id;
      const active = b.active !== undefined ? (b.active ? 1 : 0) : existing.active;
      if (!name || !userId) return bad(res, 'Name and User ID are required.');
      const dup = db.prepare('SELECT id FROM staff_users WHERE lower(user_id)=lower(?) AND id<>?').get(userId, id);
      if (dup) return bad(res, 'This User ID is already used by another staff.');
      db.prepare('UPDATE staff_users SET name=?, user_id=?, active=? WHERE id=?').run(name, userId, active, id);
    }
    if (b.password) {
      if (String(b.password).length < 4) return bad(res, 'Password must be at least 4 characters.');
      db.prepare('UPDATE staff_users SET password_hash=? WHERE id=?').run(hashPassword(String(b.password)), id);
    }
    const row = db.prepare(`SELECT u.id,u.name,u.user_id,u.profile_key,u.active,u.created_at,p.display_name as profile_name FROM staff_users u JOIN profiles p ON p.key=u.profile_key WHERE u.id=?`).get(id);
    broadcastUpdate('directory');
    return send(res, 200, { ok: true, staff: row });
  }

  // Admin: duties (per fixed profile)
  if (method === 'GET' && pathname === '/api/admin/duties') {
    const profile = String(url.searchParams.get('profile_key') || '');
    if (!profile) return bad(res, 'profile_key is required');
    const p = db.prepare('SELECT key FROM profiles WHERE key=?').get(profile);
    if (!p) return bad(res, 'Invalid profile');
    const duties = db.prepare('SELECT * FROM duties WHERE profile_key=? ORDER BY sort_order,id').all(profile);
    return send(res, 200, { duties });
  }
  if (method === 'POST' && pathname === '/api/admin/duties') {
    const b = await readBody(req);
    const profileKey = String(b.profile_key || '');
    const title = String(b.title || '').trim();
    const description = String(b.description || '').trim();
    if (!profileKey || !title) return bad(res, 'Profile and title are required.');
    const p = db.prepare('SELECT key FROM profiles WHERE key=?').get(profileKey);
    if (!p) return bad(res, 'Invalid profile');
    const max = db.prepare('SELECT COALESCE(MAX(sort_order),0) as m FROM duties WHERE profile_key=?').get(profileKey).m;
    const info = db.prepare('INSERT INTO duties (profile_key,title,description,sort_order,active) VALUES (?,?,?,?,1)').run(profileKey, title, description, max + 10);
    const row = db.prepare('SELECT * FROM duties WHERE id=?').get(info.lastInsertRowid);
    return send(res, 200, { ok: true, duty: row });
  }
  const dutyPatch = pathname.match(/^\/api\/admin\/duties\/(\d+)$/);
  if (method === 'PATCH' && dutyPatch) {
    const id = Number(dutyPatch[1]);
    const existing = db.prepare('SELECT * FROM duties WHERE id=?').get(id);
    if (!existing) return notFound(res);
    const b = await readBody(req);
    const title = b.title !== undefined ? String(b.title).trim() : existing.title;
    const description = b.description !== undefined ? String(b.description).trim() : existing.description;
    const sortOrder = b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order;
    const active = b.active !== undefined ? (b.active ? 1 : 0) : existing.active;
    if (!title) return bad(res, 'Title is required.');
    db.prepare("UPDATE duties SET title=?, description=?, sort_order=?, active=?, updated_at=datetime('now','localtime') WHERE id=?")
      .run(title, description, sortOrder, active, id);
    const row = db.prepare('SELECT * FROM duties WHERE id=?').get(id);
    return send(res, 200, { ok: true, duty: row });
  }
  if (method === 'DELETE' && dutyPatch) {
    const id = Number(dutyPatch[1]);
    db.prepare('DELETE FROM duties WHERE id=?').run(id);
    return send(res, 200, { ok: true });
  }

  // Admin: announcements
  if (method === 'GET' && pathname === '/api/admin/announcements') {
    const rows = db.prepare(`SELECT a.*, p.display_name as profile_name FROM announcements a LEFT JOIN profiles p ON p.key=a.profile_key ORDER BY a.id DESC LIMIT 150`).all();
    return send(res, 200, { announcements: rows });
  }
  if (method === 'POST' && pathname === '/api/admin/announcements') {
    const b = await readBody(req);
    const title = String(b.title || '').trim();
    const message = String(b.message || '').trim();
    const profileKey = String(b.profile_key || '');
    const priority = b.priority === 'important' ? 'important' : 'normal';
    if (!title || !message) return bad(res, 'Title and message are required.');
    if (profileKey) {
      const p = db.prepare('SELECT key FROM profiles WHERE key=?').get(profileKey);
      if (!p) return bad(res, 'Invalid profile');
    }
    const info = db.prepare('INSERT INTO announcements (title,message,profile_key,priority,created_by) VALUES (?,?,?,?,?)')
      .run(title, message, profileKey, priority, session.admin.name || 'Admin');
    const row = db.prepare('SELECT * FROM announcements WHERE id=?').get(info.lastInsertRowid);
    broadcastUpdate('announcements');
    return send(res, 200, { ok: true, announcement: row });
  }
  const annPatch = pathname.match(/^\/api\/admin\/announcements\/(\d+)$/);
  if (method === 'PATCH' && annPatch) {
    const id = Number(annPatch[1]);
    const existing = db.prepare('SELECT * FROM announcements WHERE id=?').get(id);
    if (!existing) return notFound(res);
    const b = await readBody(req);
    db.prepare('UPDATE announcements SET title=?, message=?, profile_key=?, priority=?, active=? WHERE id=?')
      .run(
        b.title !== undefined ? String(b.title).trim() : existing.title,
        b.message !== undefined ? String(b.message).trim() : existing.message,
        b.profile_key !== undefined ? String(b.profile_key) : existing.profile_key,
        b.priority === 'important' ? 'important' : (b.priority === 'normal' ? 'normal' : existing.priority),
        b.active !== undefined ? (b.active ? 1 : 0) : existing.active,
        id
      );
    return send(res, 200, { ok: true });
  }
  if (method === 'DELETE' && annPatch) {
    db.prepare('DELETE FROM announcements WHERE id=?').run(Number(annPatch[1]));
    return send(res, 200, { ok: true });
  }

  // Admin: staff notes / issue reports
  if (method === 'GET' && pathname === '/api/admin/notes') {
    const status = url.searchParams.get('status') || '';
    const rows = status
      ? db.prepare(`SELECT n.*, u.name as staff_name, u.user_id, p.display_name as profile_name FROM staff_notes n JOIN staff_users u ON u.id=n.staff_user_id JOIN profiles p ON p.key=n.profile_key WHERE n.status=? ORDER BY n.id DESC LIMIT 200`).all(status)
      : db.prepare(`SELECT n.*, u.name as staff_name, u.user_id, p.display_name as profile_name FROM staff_notes n JOIN staff_users u ON u.id=n.staff_user_id JOIN profiles p ON p.key=n.profile_key ORDER BY n.id DESC LIMIT 200`).all();
    return send(res, 200, { notes: rows });
  }
  const notePatch = pathname.match(/^\/api\/admin\/notes\/(\d+)$/);
  if (method === 'PATCH' && notePatch) {
    const id = Number(notePatch[1]);
    const b = await readBody(req);
    const status = b.status === 'resolved' ? 'resolved' : 'open';
    db.prepare(`UPDATE staff_notes SET status=?, resolved_at=CASE WHEN ?='resolved' THEN datetime('now','localtime') ELSE NULL END WHERE id=?`).run(status, status, id);
    return send(res, 200, { ok: true });
  }

  // ---------- Admin: Primary Timetable Management ----------
  if (method === 'GET' && pathname === '/api/admin/timetable') {
    const teacherId = Number(url.searchParams.get('teacher_id') || 0);
    const teachers = db.prepare(`SELECT u.id,u.name,u.user_id,p.display_name as profile_name FROM staff_users u
      JOIN profiles p ON p.key=u.profile_key WHERE u.profile_key='teaching' AND u.active=1 ORDER BY u.name`).all();
    const periods = getPeriods();
    const weekly = teacherId ? db.prepare('SELECT * FROM timetable_slots WHERE teacher_id=? ORDER BY day,period_no').all(teacherId) : [];
    return send(res, 200, { periods, days: WEEK_DAYS, teachers, teacher_id: teacherId, weekly });
  }

  if (method === 'POST' && pathname === '/api/admin/timetable') {
    const b = await readBody(req);
    const teacherId = Number(b.teacher_id || 0);
    const t = db.prepare("SELECT id,name FROM staff_users WHERE id=? AND profile_key='teaching' AND active=1").get(teacherId);
    if (!t) return bad(res, 'Please choose an active Teaching Staffs teacher.');
    const slots = Array.isArray(b.slots) ? b.slots : [];
    const clean = [];
    const seen = new Set();
    for (const s0 of slots) {
      const day = String(s0.day || '').trim();
      const pNo = Number(s0.period_no || 0);
      if (!WEEK_DAYS.includes(day)) return bad(res, 'Invalid day: ' + day);
      const p = db.prepare('SELECT period_no FROM timetable_periods WHERE period_no=?').get(pNo);
      if (!p) return bad(res, 'Invalid period number: ' + pNo);
      const className = String(s0.class_name || '').trim().slice(0, 80);
      const subject = String(s0.subject || '').trim().slice(0, 80);
      const room = String(s0.room || '').trim().slice(0, 80);
      if (!className && !subject) continue; // empty = free period
      const k = `${day}:${pNo}`;
      if (seen.has(k)) continue;
      seen.add(k);
      clean.push([teacherId, day, pNo, className, subject, room]);
    }
    db.exec('BEGIN');
    try {
      db.prepare('DELETE FROM timetable_slots WHERE teacher_id=?').run(teacherId);
      const ins = db.prepare('INSERT INTO timetable_slots (teacher_id,day,period_no,class_name,subject,room) VALUES (?,?,?,?,?,?)');
      for (const row of clean) ins.run(...row);
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      return bad(res, e.message);
    }
    broadcastUpdate('timetable', { teacher_id: teacherId });
    return send(res, 200, { ok: true, count: clean.length });
  }

  if (method === 'POST' && pathname === '/api/admin/timetable/copy') {
    const b = await readBody(req);
    const fromId = Number(b.from_teacher_id || 0);
    const toId = Number(b.to_teacher_id || 0);
    if (!fromId || !toId || fromId === toId) return bad(res, 'Choose different source and target teachers.');
    const t = db.prepare("SELECT id FROM staff_users WHERE id=? AND profile_key='teaching' AND active=1").get(toId);
    if (!t) return bad(res, 'Target teacher not found in Teaching Staffs.');
    const rows = db.prepare('SELECT * FROM timetable_slots WHERE teacher_id=?').all(fromId);
    db.exec('BEGIN');
    try {
      db.prepare('DELETE FROM timetable_slots WHERE teacher_id=?').run(toId);
      const ins = db.prepare('INSERT INTO timetable_slots (teacher_id,day,period_no,class_name,subject,room) VALUES (?,?,?,?,?,?)');
      for (const r of rows) ins.run(toId, r.day, r.period_no, r.class_name, r.subject, r.room);
      db.exec('COMMIT');
    } catch (e) { db.exec('ROLLBACK'); return bad(res, e.message); }
    broadcastUpdate('timetable', { teacher_id: toId });
    return send(res, 200, { ok: true, count: rows.length });
  }

  // ---------- Admin: Absences & Substitution ----------
  if (method === 'GET' && pathname === '/api/admin/substitutions') {
    const dateStr = url.searchParams.get('date') || todayLocal();
    if (!isValidDateStr(dateStr)) return bad(res, 'Invalid date.');
    const day = dayNameForDate(dateStr);
    const periods = getPeriods();
    const teachers = db.prepare(`SELECT u.id,u.name,u.user_id FROM staff_users u
      WHERE u.profile_key='teaching' AND u.active=1 ORDER BY u.name`).all();
    const absences = db.prepare('SELECT * FROM teacher_absences WHERE absence_date=? ORDER BY id DESC').all(dateStr);
    const absentSet = new Set(absences.map(a => a.teacher_id));
    const teachersWithStatus = teachers.map(t => ({ ...t, absent: absentSet.has(t.id) ? 1 : 0 }));
    const subs = db.prepare(`SELECT s.*,
      ua.name as absent_teacher_name, us.name as substitute_teacher_name
      FROM substitutions s
      JOIN staff_users ua ON ua.id=s.absent_teacher_id
      JOIN staff_users us ON us.id=s.substitute_teacher_id
      WHERE s.sub_date=? ORDER BY s.period_no, s.id`).all(dateStr).map(s => {
        const p = periods.find(x => x.period_no === s.period_no);
        return { ...s, period_label: p ? p.label : ('Period ' + s.period_no), start_time: p ? p.start_time : '', end_time: p ? p.end_time : '' };
      });
    const teacherIds = [Number(url.searchParams.get('teacher_id') || 0)].filter(Boolean);
    const absentIdsForView = teacherIds.length ? teacherIds : absences.map(a => a.teacher_id);
    const views = {};
    for (const tid of absentIdsForView) views[tid] = buildTeacherDayTimetable(tid, dateStr);
    return send(res, 200, {
      date: dateStr, day_name: day, now_time: hhmmNow(), is_working_day: WEEK_DAYS.includes(day),
      periods, teachers: teachersWithStatus, absences: absences.map(a => ({ ...a, teacher_name: (teachers.find(t => t.id === a.teacher_id) || {}).name || '' })),
      substitutions: subs, views
    });
  }

  if (method === 'POST' && pathname === '/api/admin/absence') {
    const b = await readBody(req);
    const teacherId = Number(b.teacher_id || 0);
    const dateStr = String(b.date || '').trim();
    const absent = b.absent ? 1 : 0;
    if (!isValidDateStr(dateStr)) return bad(res, 'Please provide a valid date (YYYY-MM-DD).');
    const t = db.prepare("SELECT id,name FROM staff_users WHERE id=? AND profile_key='teaching' AND active=1").get(teacherId);
    if (!t) return bad(res, 'Teacher not found in Teaching Staffs.');
    if (absent) {
      db.prepare(`INSERT INTO teacher_absences (absence_date,teacher_id,note,marked_by) VALUES (?,?,?,?)
        ON CONFLICT(absence_date, teacher_id) DO UPDATE SET note=excluded.note, marked_by=excluded.marked_by`)
        .run(dateStr, teacherId, String(b.note || '').trim(), session.admin.name || 'Admin');
    } else {
      db.prepare('DELETE FROM teacher_absences WHERE absence_date=? AND teacher_id=?').run(dateStr, teacherId);
      if (b.cancel_subs) {
        db.prepare("UPDATE substitutions SET status='cancelled', updated_at=datetime('now','localtime') WHERE sub_date=? AND absent_teacher_id=? AND status='assigned'").run(dateStr, teacherId);
      }
    }
    broadcastUpdate('timetable');
    return send(res, 200, { ok: true, teacher_id: teacherId, date: dateStr, absent });
  }

  // Substitution plan: all classes of absent teacher on that weekday + free candidates per period
  if (method === 'GET' && pathname === '/api/admin/substitutions/plan') {
    const teacherId = Number(url.searchParams.get('teacher_id') || 0);
    const dateStr = url.searchParams.get('date') || todayLocal();
    const fromPeriod = Number(url.searchParams.get('from_period') || 0);
    if (!isValidDateStr(dateStr)) return bad(res, 'Invalid date.');
    const t = db.prepare("SELECT id,name FROM staff_users WHERE id=? AND profile_key='teaching' AND active=1").get(teacherId);
    if (!t) return bad(res, 'Please choose a valid teacher from Teaching Staffs.');
    const day = dayNameForDate(dateStr);
    const nowStr = hhmmNow();
    const isToday = dateStr === todayLocal();
    const periods = getPeriods();
    const regSlots = db.prepare('SELECT * FROM timetable_slots WHERE teacher_id=? AND day=? ORDER BY period_no').all(teacherId, day);
    const regByP = Object.fromEntries(regSlots.map(r => [r.period_no, r]));
    const subs = db.prepare(`SELECT s.*, us.name as substitute_name FROM substitutions s
      JOIN staff_users us ON us.id=s.substitute_teacher_id
      WHERE s.sub_date=? AND s.absent_teacher_id=? AND s.status!='cancelled'`).all(dateStr, teacherId);
    const subByP = Object.fromEntries(subs.map(s => [s.period_no, s]));
    const absence = db.prepare('SELECT * FROM teacher_absences WHERE absence_date=? AND teacher_id=?').get(dateStr, teacherId) || null;

    // "Left of slot" / remaining periods: by clock time for today, or from chosen from_period
    let autoFrom = 1;
    for (const p of periods) { if (!isToday || p.end_time > nowStr) { autoFrom = p.period_no; break; } autoFrom = p.period_no + 1; }
    const effectiveFrom = fromPeriod > 0 ? fromPeriod : autoFrom;

    const rows = periods.map(p => {
      const reg = regByP[p.period_no] || null;
      const sub = subByP[p.period_no] || null;
      const timePassed = isToday ? p.end_time <= nowStr : false;
      const remaining = fromPeriod > 0 ? p.period_no >= effectiveFrom : (!timePassed && p.period_no >= effectiveFrom);
      const { free, all } = getFreeCandidates(dateStr, p.period_no, [teacherId, ...(sub ? [sub.substitute_teacher_id] : [])]);
      return {
        period_no: p.period_no, label: p.label, start_time: p.start_time, end_time: p.end_time,
        time_passed: timePassed ? 1 : 0, remaining: remaining ? 1 : 0,
        class_name: reg ? reg.class_name : '', subject: reg ? reg.subject : '', room: reg ? reg.room : '',
        has_class: reg ? 1 : 0,
        substitution: sub ? { id: sub.id, substitute_teacher_id: sub.substitute_teacher_id, substitute_name: sub.substitute_name, status: sub.status } : null,
        free_teachers: free, all_teachers: all
      };
    });
    return send(res, 200, { date: dateStr, day_name: day, teacher: t, now_time: nowStr, is_today: isToday, auto_from_period: autoFrom, from_period: effectiveFrom, absent: !!absence, rows });
  }

  if (method === 'POST' && pathname === '/api/admin/substitution') {
    const b = await readBody(req);
    const dateStr = String(b.date || '').trim();
    const absentTeacherId = Number(b.absent_teacher_id || 0);
    const items = Array.isArray(b.items) ? b.items : [];
    if (!isValidDateStr(dateStr)) return bad(res, 'Invalid date.');
    if (!items.length) return bad(res, 'Select at least one slot and substitute teacher to assign.');
    const absentT = db.prepare("SELECT id,name FROM staff_users WHERE id=? AND profile_key='teaching' AND active=1").get(absentTeacherId);
    if (!absentT) return bad(res, 'Absent teacher not found in Teaching Staffs.');
    const day = dayNameForDate(dateStr);
    const assignedBy = session.admin.name || 'Admin';

    db.exec('BEGIN');
    try {
      const saved = [];
      for (const it of items) {
        const periodNo = Number(it.period_no || 0);
        const subTeacherId = Number(it.substitute_teacher_id || 0);
        if (!subTeacherId) continue; // skip unselected slots
        const p = db.prepare('SELECT * FROM timetable_periods WHERE period_no=?').get(periodNo);
        if (!p) throw new Error('Invalid period number: ' + periodNo);
        if (subTeacherId === absentTeacherId) throw new Error(`${absentT.name} cannot substitute their own class.`);
        const subT = db.prepare("SELECT id,name FROM staff_users WHERE id=? AND profile_key='teaching' AND active=1").get(subTeacherId);
        if (!subT) throw new Error('Substitute teacher must be an active member of Teaching Staffs.');

        // Verify not absent on this date
        const subAbsent = db.prepare('SELECT id FROM teacher_absences WHERE absence_date=? AND teacher_id=?').get(dateStr, subTeacherId);
        if (subAbsent) throw new Error(`${subT.name} is also marked absent on ${dateStr}.`);

        // Verify no regular class in that period on that weekday
        const regConflict = db.prepare('SELECT class_name, subject FROM timetable_slots WHERE teacher_id=? AND day=? AND period_no=?').get(subTeacherId, day, periodNo);
        if (regConflict) throw new Error(`${subT.name} already has a regular class (${regConflict.class_name} ${regConflict.subject}) in ${p.label} on ${day}s.`);

        // Verify no other active substitution in that period
        const subConflict = db.prepare(`SELECT id FROM substitutions WHERE sub_date=? AND period_no=? AND substitute_teacher_id=? AND absent_teacher_id<>? AND status!='cancelled'`)
          .get(dateStr, periodNo, subTeacherId, absentTeacherId);
        if (subConflict) throw new Error(`${subT.name} is already assigned another substitution in ${p.label} on ${dateStr}.`);

        const reg = db.prepare('SELECT class_name,subject,room FROM timetable_slots WHERE teacher_id=? AND day=? AND period_no=?').get(absentTeacherId, day, periodNo);
        const className = reg ? reg.class_name : String(it.class_name || '');
        const subject = reg ? reg.subject : String(it.subject || '');
        const room = reg ? reg.room : '';
        db.prepare(`INSERT INTO substitutions (sub_date,period_no,absent_teacher_id,substitute_teacher_id,class_name,subject,room,status,assigned_by,note)
          VALUES (?,?,?,?,?,?,?, 'assigned', ?, ?)
          ON CONFLICT(sub_date, period_no, absent_teacher_id) DO UPDATE SET
            substitute_teacher_id=excluded.substitute_teacher_id, class_name=excluded.class_name, subject=excluded.subject,
            room=excluded.room, status='assigned', assigned_by=excluded.assigned_by, updated_at=datetime('now','localtime'), completed_at=NULL`)
          .run(dateStr, periodNo, absentTeacherId, subTeacherId, className, subject, room, assignedBy, String(b.note || '').trim());
        saved.push({ period_no: periodNo, teacher: subT.name });
      }
      db.exec('COMMIT');
      if (!saved.length) return bad(res, 'No substitute teacher selected. Choose at least one substitute.');
      broadcastUpdate('timetable');
      return send(res, 200, { ok: true, assigned: saved.length, saved });
    } catch (e) {
      db.exec('ROLLBACK');
      return bad(res, e.message);
    }
  }

  if (method === 'POST' && pathname === '/api/admin/substitution/action') {
    const b = await readBody(req);
    const id = Number(b.id || 0);
    const action = String(b.action || '');
    const sub = db.prepare('SELECT * FROM substitutions WHERE id=?').get(id);
    if (!sub) return notFound(res);
    if (action === 'cancel') {
      db.prepare("UPDATE substitutions SET status='cancelled', updated_at=datetime('now','localtime') WHERE id=?").run(id);
    } else if (action === 'reopen') {
      db.prepare("UPDATE substitutions SET status='assigned', completed_at=NULL, updated_at=datetime('now','localtime') WHERE id=?").run(id);
    } else if (action === 'done') {
      db.prepare("UPDATE substitutions SET status='done', completed_at=datetime('now','localtime'), updated_at=datetime('now','localtime') WHERE id=?").run(id);
    } else {
      return bad(res, 'Unknown substitution action.');
    }
    broadcastUpdate('timetable');
    return send(res, 200, { ok: true });
  }

  // ---------- Admin / ACO / VP / Principal section ----------
  if (method === 'GET' && pathname === '/api/admin/leadership') {
    const accounts = db.prepare('SELECT id,username,name,role,active,created_at FROM admins ORDER BY id').all()
      .map(a => ({ ...a, role_label: ADMIN_ROLE_LABELS[a.role] || 'Admin' }));
    const periods = getPeriods();
    const today = todayLocal();
    const stats = {
      teachers: db.prepare("SELECT COUNT(*) as c FROM staff_users WHERE profile_key='teaching' AND active=1").get().c,
      absencesToday: db.prepare('SELECT COUNT(*) as c FROM teacher_absences WHERE absence_date=?').get(today).c,
      subsToday: db.prepare("SELECT COUNT(*) as c FROM substitutions WHERE sub_date=? AND status='assigned'").get(today).c,
      openTasks: db.prepare("SELECT COUNT(*) as c FROM tasks WHERE status!='done'").get().c,
      openNotes: db.prepare("SELECT COUNT(*) as c FROM staff_notes WHERE status='open'").get().c,
      activeStaff: db.prepare('SELECT COUNT(*) as c FROM staff_users WHERE active=1').get().c,
      activeAnnouncements: db.prepare('SELECT COUNT(*) as c FROM announcements WHERE active=1').get().c
    };
    const officeNotices = db.prepare("SELECT * FROM announcements WHERE office<>'' AND active=1 ORDER BY id DESC LIMIT 30").all();
    const me = session.admin;
    return send(res, 200, { accounts, stats, officeNotices, periods, today, myRole: me.role || 'admin', myName: me.name });
  }

  if (method === 'POST' && pathname === '/api/admin/leadership/accounts') {
    const b = await readBody(req);
    const username = String(b.username || '').trim();
    const name = String(b.name || '').trim();
    const password = String(b.password || '');
    const role = ['admin', 'aco', 'vp', 'principal'].includes(b.role) ? b.role : 'admin';
    if (!username || !name || !password) return bad(res, 'Name, username and password are required.');
    if (password.length < 4) return bad(res, 'Password must be at least 4 characters.');
    const exists = db.prepare('SELECT id FROM admins WHERE lower(username)=lower(?)').get(username);
    if (exists) return bad(res, 'This username already exists.');
    const info = db.prepare('INSERT INTO admins (username,name,password_hash,role,active) VALUES (?,?,?,?,1)')
      .run(username, name, hashPassword(password), role);
    const row = db.prepare('SELECT id,username,name,role,active,created_at FROM admins WHERE id=?').get(Number(info.lastInsertRowid));
    broadcastUpdate('directory');
    return send(res, 200, { ok: true, account: { ...row, role_label: ADMIN_ROLE_LABELS[row.role] || 'Admin' } });
  }

  const leadPatch = pathname.match(/^\/api\/admin\/leadership\/accounts\/(\d+)$/);
  if (leadPatch && method === 'PATCH') {
    const id = Number(leadPatch[1]);
    const existing = db.prepare('SELECT * FROM admins WHERE id=?').get(id);
    if (!existing) return notFound(res);
    const b = await readBody(req);
    if (b.password) {
      if (String(b.password).length < 4) return bad(res, 'Password must be at least 4 characters.');
      db.prepare('UPDATE admins SET password_hash=? WHERE id=?').run(hashPassword(String(b.password)), id);
    }
    if (b.active !== undefined) {
      if (id === session.admin.id && !b.active) return bad(res, 'You cannot deactivate your own logged-in account.');
      db.prepare('UPDATE admins SET active=? WHERE id=?').run(b.active ? 1 : 0, id);
    }
    if (b.role && ['admin', 'aco', 'vp', 'principal'].includes(b.role)) {
      db.prepare('UPDATE admins SET role=? WHERE id=?').run(b.role, id);
    }
    if (b.name) db.prepare('UPDATE admins SET name=? WHERE id=?').run(String(b.name).trim(), id);
    broadcastUpdate('directory');
    return send(res, 200, { ok: true });
  }

  if (method === 'POST' && pathname === '/api/admin/office-notice') {
    const b = await readBody(req);
    const office = String(b.office || '').trim();
    const allowedOffices = ['Admin Office', 'ACO Office', 'VP Office', 'Principal Office'];
    if (!allowedOffices.includes(office)) return bad(res, 'Invalid office.');
    const title = String(b.title || '').trim();
    const message = String(b.message || '').trim();
    const profileKey = String(b.profile_key || '');
    const priority = b.priority === 'important' ? 'important' : 'normal';
    if (!title || !message) return bad(res, 'Title and message are required.');
    if (profileKey && !db.prepare('SELECT key FROM profiles WHERE key=?').get(profileKey)) return bad(res, 'Invalid profile');
    const info = db.prepare('INSERT INTO announcements (title,message,profile_key,priority,created_by,office) VALUES (?,?,?,?,?,?)')
      .run(title, message, profileKey, priority, office, office);
    const row = db.prepare('SELECT * FROM announcements WHERE id=?').get(Number(info.lastInsertRowid));
    broadcastUpdate('announcements');
    return send(res, 200, { ok: true, announcement: row });
  }

  // Admin dashboard
  if (method === 'GET' && pathname === '/api/admin/summary') {
    const today = todayLocal();
    const staff = db.prepare(`SELECT p.key, p.display_name, SUM(CASE WHEN s.active=1 THEN 1 ELSE 0 END) as active_staff, COUNT(s.id) as total_staff FROM profiles p LEFT JOIN staff_users s ON s.profile_key=p.key GROUP BY p.key ORDER BY p.sort_order`).all();
    const duties = db.prepare(`SELECT p.key, p.display_name, SUM(CASE WHEN d.active=1 THEN 1 ELSE 0 END) as active_duties FROM profiles p LEFT JOIN duties d ON d.profile_key=p.key GROUP BY p.key ORDER BY p.sort_order`).all();
    const totals = {
      staff: db.prepare('SELECT COUNT(*) as c FROM staff_users WHERE active=1').get().c,
      duties: db.prepare('SELECT COUNT(*) as c FROM duties WHERE active=1').get().c,
      announcements: db.prepare('SELECT COUNT(*) as c FROM announcements WHERE active=1').get().c,
      openNotes: db.prepare("SELECT COUNT(*) as c FROM staff_notes WHERE status='open'").get().c,
      checksDoneToday: db.prepare('SELECT COUNT(*) as c FROM duty_checks WHERE check_date=? AND done=1').get(today).c,
      openTasks: db.prepare("SELECT COUNT(*) as c FROM tasks WHERE status!='done'").get().c,
      absencesToday: db.prepare('SELECT COUNT(*) as c FROM teacher_absences WHERE absence_date=?').get(today).c,
      subsToday: db.prepare("SELECT COUNT(*) as c FROM substitutions WHERE sub_date=? AND status='assigned'").get(today).c
    };
    return send(res, 200, { staff, duties, totals, date: today });
  }

  return notFound(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = parseUrl(req);
    if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
    return serveStatic(req, res, url.pathname);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) send(res, e.status || 500, { error: e.message || 'Server error' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`AZPA Studio portal running on port ${PORT}`);
});
