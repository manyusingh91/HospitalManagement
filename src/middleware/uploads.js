const multer = require('multer');
const path = require('path');
const { UPLOADS_DIR } = require('../config');

const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, UPLOADS_DIR); },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const base = path.basename(file.originalname || 'image', ext).replace(/[^a-z0-9_-]/gi, '_');
    const unique = Date.now() + '_' + Math.round(Math.random() * 1e6);
    cb(null, `${base}_${unique}${ext || '.jpg'}`);
  }
});

const upload = multer({ storage });

module.exports = { upload };


