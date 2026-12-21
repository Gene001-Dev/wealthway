// Shows the admin username(s) and checks a password against them.
//   node check-admin.js              -> tests ADMIN_PASSWORD from .env
//   node check-admin.js somePassword -> tests that password
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./src/db');

const pw = process.argv[2] !== undefined ? process.argv[2] : process.env.ADMIN_PASSWORD || '';
const admins = db.data.users.filter((u) => u.isAdmin);
if (!admins.length) console.log('No admin account in the database yet.');
for (const u of admins) {
  const ok = bcrypt.compareSync(pw, u.passHash);
  console.log(`Username: ${u.username}`);
  console.log(`Password "${pw}": ${ok ? 'CORRECT' : 'wrong'}`);
}
