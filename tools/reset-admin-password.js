/**
 * Reset an AZPA Studio Portal admin password safely (hashed with scrypt).
 *
 * Usage:
 *   node tools/reset-admin-password.js <newPassword> [username]
 *
 * Example:
 *   node tools/reset-admin-password.js MyNewPass123 admin
 *
 * Note: Run while server is stopped or restart server afterwards so in-memory
 * sessions for that admin can be re-established cleanly by logging in again.
 */
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const newPassword = process.argv[2];
const username = (process.argv[3] || 'admin').trim();

if (!newPassword || newPassword.length < 6) {
  console.error('Usage: node tools/reset-admin-password.js <newPassword (min 6 chars)> [username]');
  process.exit(1);
}

const dbPath = process.env.PORTAL_DB || path.join(__dirname, '..', 'data', 'portal.db');
if (!fs.existsSync(dbPath)) {
  console.error('Database not found at ' + dbPath + '. Start the server once first to create it.');
  process.exit(1);
}

const salt = crypto.randomBytes(16).toString('hex');
const hash = crypto.scryptSync(String(newPassword), salt, 64).toString('hex');
const stored = `scrypt:${salt}:${hash}`;

const db = new DatabaseSync(dbPath);
const row = db.prepare('SELECT id, username FROM admins WHERE username=?').get(username);
if (!row) {
  console.error('Admin user "' + username + '" not found.');
  db.close();
  process.exit(1);
}
db.prepare('UPDATE admins SET password_hash=? WHERE id=?').run(stored, row.id);
db.close();
console.log('Password updated for admin "' + username + '". Please log in with the new password.');
