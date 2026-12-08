const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const isVercel = Boolean(process.env.VERCEL);
const bundledDbFile = path.join(__dirname, '..', 'data', 'db.json');
const dataDir = isVercel ? os.tmpdir() : path.join(__dirname, '..', 'data');
const dbFile = isVercel ? path.join(os.tmpdir(), 'smart-chess-db.json') : bundledDbFile;

// Make sure the data folder and db.json file exist
function ensureStore() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(dbFile)) {
    if (isVercel && fs.existsSync(bundledDbFile)) {
      fs.copyFileSync(bundledDbFile, dbFile);
    } else {
      const emptyData = { users: [], games: [], rooms: [] };
      fs.writeFileSync(dbFile, JSON.stringify(emptyData, null, 2));
    }
  }
}

function readData() {
  ensureStore();
  const raw = fs.readFileSync(dbFile, 'utf-8');
  return JSON.parse(raw);
}

function writeData(data) {
  ensureStore();
  fs.writeFileSync(dbFile, JSON.stringify(data, null, 2));
}

function createId() {
  return crypto.randomBytes(12).toString('hex');
}

module.exports = {
  readData,
  writeData,
  createId
};
