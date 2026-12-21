// Sets the admin account's username and password from .env
// (ADMIN_USERNAME and ADMIN_PASSWORD).
// Stop the server first, then run:  node reset-admin.js
// Then start the server again.
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./src/db');

(async () => {
  const username = String(process.env.ADMIN_USERNAME || '').trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) {
    console.error('Set ADMIN_USERNAME and ADMIN_PASSWORD in .env first.');
    process.exit(1);
  }

  const users = db.data.users;
  const admin = users.find((u) => u.isAdmin);
  if (!admin) {
    console.log('No admin account yet. Start the server and it will create one from .env.');
    return;
  }

  const taken = users.find((u) => u !== admin && u.username.toLowerCase() === username.toLowerCase());
  if (taken) {
    console.error(`Username "${username}" is already used by another account. Pick a different ADMIN_USERNAME.`);
    process.exit(1);
  }

  const oldName = admin.username;
  admin.username = username;
  admin.passHash = await bcrypt.hash(password, 10);
  db.save();
  console.log(`Admin updated: username "${oldName}" -> "${username}", password set from .env.`);
})();
