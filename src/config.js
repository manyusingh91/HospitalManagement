const path = require('path');

const ROOT_DIR = path.join(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads');
const DB_PATH = path.join(ROOT_DIR, 'Hospital Manegment.accdb');
const CONNECTION_STRING = `Driver={Microsoft Access Driver (*.mdb, *.accdb)};DBQ=${DB_PATH};Uid=Admin;Pwd=;`;
const PORT = process.env.PORT || 3000;

module.exports = { ROOT_DIR, PUBLIC_DIR, UPLOADS_DIR, DB_PATH, CONNECTION_STRING, PORT };


