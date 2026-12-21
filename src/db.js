// Tiny JSON-file database. Good for learning and small sites.
// Data lives in data/db.json. Writes are atomic (write temp file, then rename).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const FILE = process.env.DB_FILE || path.join(__dirname, '..', 'data', 'db.json');
const EMPTY = { users: [], submissions: [], ledger: [], withdrawals: [], notifications: [] };

let data;
function load() {
  try {
    const parsed = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Database root must be an object.');
    data = { ...EMPTY, ...parsed };
  } catch (err) {
    if (err.code !== 'ENOENT') throw new Error(`Could not load database at ${FILE}: ${err.message}`);
    data = JSON.parse(JSON.stringify(EMPTY));
    save();
  }
}
function save() {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, FILE);
}
const newId = () => crypto.randomUUID();
const now = () => new Date().toISOString();

load();
module.exports = { get data() { return data; }, save, newId, now };
